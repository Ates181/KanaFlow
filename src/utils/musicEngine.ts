import { BUILTIN_PLAYLISTS, CUSTOM_CACHE_PLAYLIST, MY_MUSICS_PLAYLIST, parseTimestampsToChapters } from '../data/playlists';
import { getLocalPlaylistAudio, type StoredAudioTrack } from './audioStorage';
import type { BackgroundAudioMode, PlaylistChapter, PlaylistDefinition } from '../types';

export type PlaybackMode = 'smart' | 'shuffle' | 'sequential' | 'repeat_one';

export interface BoundedChapter extends PlaylistChapter {
  endSec: number;
  playable: boolean;
  trackUrl?: string;
}

export interface ServerPlaylistEntry {
  mode: 'empty' | 'single' | 'multi';
  tracks: { title: string; fileName: string; url: string }[];
}

export interface ServerLofiLibrary {
  cacheFound: boolean;
  anyFilesFound: boolean;
  foundScope?: 'lofi_cache' | 'none';
  playlists: Record<string, ServerPlaylistEntry>;
}

export interface MusicSnapshot {
  isPlaying: boolean;
  isLoading: boolean;
  sourceKind: 'none' | 'local_file' | 'local_multi' | 'server_single' | 'server_multi';
  localFileName: string | null;
  playlist: PlaylistDefinition;
  chapterIndex: number;
  chapters: BoundedChapter[];
  playbackMode: PlaybackMode;
  currentTimeSec: number;
  durationSec: number;
  effectiveVolume: number;
  isBackgroundPaused: boolean;
  isBackgroundDucked: boolean;
  serverLibrary: ServerLofiLibrary | null;
  myMusicsCount: number;
  errorMessage: string | null;
}

type Listener = (snap: MusicSnapshot) => void;

const CHAPTER_PALETTE = [
  '#89b4fa',
  '#74c7ec',
  '#94e2d5',
  '#a6e3a1',
  '#f9e2af',
  '#fab387',
  '#f38ba8',
  '#cba6f7',
  '#b4befe',
];

/**
 * Clamps all playlist chapters strictly against the real decoded audio duration.
 * Prevents seek/range overflow errors on tracks 18+ near the end of 1-hour audio files.
 */
export function computeBoundedChapters(
  playlist: PlaylistDefinition,
  chaptersSource: PlaylistChapter[],
  actualDurationSec: number
): BoundedChapter[] {
  const safeDur = Math.max(actualDurationSec, 1);

  if (chaptersSource.length === 0) {
    return [
      {
        index: 0,
        startSec: 0,
        endSec: safeDur,
        title: `${playlist.name} · Ambient Mix`,
        color: playlist.accentColor || '#89b4fa',
        playable: true,
      },
    ];
  }

  const endClamp = Math.max(0.25, safeDur - 0.15);
  return chaptersSource.map((ch, idx) => {
    const next = chaptersSource[idx + 1];
    const rawStart = ch.startSec;
    const rawEnd = next ? next.startSec : safeDur;

    const playable = rawStart < endClamp;
    const startSec = playable ? Math.max(0, rawStart) : endClamp;
    const endSec = playable ? Math.min(endClamp, Math.max(startSec + 0.5, rawEnd)) : endClamp;

    return {
      ...ch,
      startSec,
      endSec,
      playable,
    };
  });
}

class PureMp3MusicEngine {
  private listeners = new Set<Listener>();
  private playlist: PlaylistDefinition = BUILTIN_PLAYLISTS[0];
  private chapterIndex = 0;
  private playbackMode: PlaybackMode = 'smart';
  private customChaptersMap: Record<string, string> = {};

  private isPlaying = false;
  private isLoading = false;
  private sourceKind: 'none' | 'local_file' | 'local_multi' | 'server_single' | 'server_multi' = 'none';
  private localFileName: string | null = null;
  private currentTimeSec = 0;
  private durationSec = 0;
  private chapters: BoundedChapter[] = [];
  private errorMessage: string | null = null;
  private serverLibrary: ServerLofiLibrary | null = null;
  private myMusicsCount = 0;

  private recentHistory: number[] = [];

  private musicEnabled = true;
  private muteInStudy = false;
  private menuVol = 80;
  private studyVol = 35;
  private inStudyContext = false;
  private bgMode: BackgroundAudioMode = 'duck';
  private isInBackground = false;
  private wasPlayingBeforeBgPause = false;
  private wasPlayingBeforeStudyPause = false;

  private audioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private multiBlobs: StoredAudioTrack[] = [];
  private serverMultiTracks: { title: string; fileName: string; url: string }[] = [];
  private activeTrackIndex = -1;
  private pendingAutoPlayUnlock = false;

  private transitionLock = false;
  private transitionToken = 0;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.handleBackgroundChange(document.hidden);
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', () => {
        this.handleBackgroundChange(true);
      });
      window.addEventListener('focus', () => {
        this.handleBackgroundChange(false);
      });
    }
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      fn(snap);
    }
  }

  private getEffectiveChapterList(pl: PlaylistDefinition): PlaylistChapter[] {
    const customRaw = this.customChaptersMap[pl.id];
    if (customRaw && customRaw.trim().length > 0) {
      const parsed = parseTimestampsToChapters(customRaw);
      if (parsed.length > 0) return parsed;
    }
    return pl.chapters;
  }

  getSnapshot(): MusicSnapshot {
    return {
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      sourceKind: this.sourceKind,
      localFileName: this.localFileName,
      playlist: this.playlist,
      chapterIndex: this.chapterIndex,
      chapters: this.chapters,
      playbackMode: this.playbackMode,
      currentTimeSec: this.currentTimeSec,
      durationSec: this.durationSec,
      effectiveVolume: this.computeTargetVolume(),
      isBackgroundPaused: this.isInBackground && this.bgMode === 'pause' && this.wasPlayingBeforeBgPause,
      isBackgroundDucked: this.isInBackground && this.bgMode === 'duck' && this.isPlaying,
      serverLibrary: this.serverLibrary,
      myMusicsCount: this.myMusicsCount,
      errorMessage: this.errorMessage,
    };
  }

  syncPreferences(opts: {
    musicEnabled: boolean;
    muteInStudy: boolean;
    menuVol: number;
    studyVol: number;
    backgroundMode: BackgroundAudioMode;
    customChaptersMap?: Record<string, string>;
  }): void {
    const prevEnabled = this.musicEnabled;
    this.musicEnabled = opts.musicEnabled;
    this.muteInStudy = opts.muteInStudy;
    this.menuVol = opts.menuVol;
    this.studyVol = opts.studyVol;
    this.bgMode = opts.backgroundMode;

    if (opts.customChaptersMap) {
      const prevCustom = this.customChaptersMap[this.playlist.id] ?? '';
      const nextCustom = opts.customChaptersMap[this.playlist.id] ?? '';
      this.customChaptersMap = opts.customChaptersMap;
      if (prevCustom !== nextCustom && (this.sourceKind === 'local_file' || this.sourceKind === 'server_single')) {
        this.chapters = computeBoundedChapters(
          this.playlist,
          this.getEffectiveChapterList(this.playlist),
          this.durationSec
        );
        if (this.chapterIndex >= this.chapters.length) {
          this.chapterIndex = 0;
        }
      }
    }

    if (!this.musicEnabled && prevEnabled) {
      this.stop();
    } else {
      this.applyVolume();
    }

    this.emit();
  }

  setStudyContext(inStudy: boolean): void {
    if (this.inStudyContext === inStudy) return;
    this.inStudyContext = inStudy;

    if (this.muteInStudy) {
      if (inStudy && this.isPlaying) {
        this.wasPlayingBeforeStudyPause = true;
        this.pause();
        return;
      }
      if (!inStudy && this.wasPlayingBeforeStudyPause && this.musicEnabled) {
        this.wasPlayingBeforeStudyPause = false;
        void this.play();
        return;
      }
    }

    this.applyVolume();
    this.emit();
  }

  private handleBackgroundChange(hidden: boolean): void {
    if (this.isInBackground === hidden) return;
    this.isInBackground = hidden;

    if (hidden) {
      if (this.bgMode === 'pause' && this.isPlaying) {
        this.wasPlayingBeforeBgPause = true;
        this.pause(true);
      } else if (this.bgMode === 'duck') {
        this.applyVolume();
      }
    } else {
      if (this.bgMode === 'pause' && this.wasPlayingBeforeBgPause && this.musicEnabled) {
        this.wasPlayingBeforeBgPause = false;
        void this.play();
      } else {
        this.applyVolume();
      }
    }
    this.emit();
  }

  private computeTargetVolume(): number {
    if (!this.musicEnabled) return 0;
    const base = this.inStudyContext ? this.studyVol : this.menuVol;
    const normalized = Math.max(0, Math.min(1, base / 100));
    if (this.isInBackground && this.bgMode === 'duck') {
      return normalized * 0.25;
    }
    return normalized;
  }

  private applyVolume(): void {
    const vol = this.computeTargetVolume();
    if (this.audioEl) {
      this.audioEl.volume = vol;
    }
  }

  setPlaybackMode(mode: PlaybackMode): void {
    this.playbackMode = mode;
    this.emit();
  }

  async refreshServerLibrary(): Promise<ServerLofiLibrary | null> {
    if (typeof fetch === 'undefined') return null;
    try {
      const res = await fetch('/api/lofi-library', { cache: 'no-store' });
      if (!res.ok) return null;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) return null;
      const data = (await res.json()) as ServerLofiLibrary;
      this.serverLibrary = data;
      this.emit();
      return data;
    } catch {
      return null;
    }
  }

  async syncMyMusicsCount(): Promise<number> {
    const myEntry = await getLocalPlaylistAudio(MY_MUSICS_PLAYLIST.id);
    const count = myEntry?.tracks?.length ?? (myEntry?.blob ? 1 : 0);
    this.myMusicsCount = count;
    this.emit();
    return count;
  }

  async initAndSelect(playlistId: string, autoPlay = true): Promise<void> {
    await this.syncMyMusicsCount();
    const lib = await this.refreshServerLibrary();

    let targetId = playlistId;
    const isCustomRootEmpty =
      targetId === CUSTOM_CACHE_PLAYLIST.id &&
      (lib?.playlists?.custom_root?.tracks?.length ?? 0) === 0;
    const isMyMusicsEmpty =
      targetId === MY_MUSICS_PLAYLIST.id && this.myMusicsCount === 0;

    if (isCustomRootEmpty || isMyMusicsEmpty) {
      targetId = BUILTIN_PLAYLISTS[0].id;
    }

    const savedStored = await getLocalPlaylistAudio(targetId);
    const savedServerTracks = lib?.playlists?.[targetId]?.tracks?.length ?? 0;
    if (!savedStored && savedServerTracks === 0) {
      if ((lib?.playlists?.custom_root?.tracks?.length ?? 0) > 0) {
        targetId = CUSTOM_CACHE_PLAYLIST.id;
      } else {
        const nonEmptyBuiltin = BUILTIN_PLAYLISTS.find(
          (p) => (lib?.playlists?.[p.id]?.tracks?.length ?? 0) > 0
        );
        if (nonEmptyBuiltin) {
          targetId = nonEmptyBuiltin.id;
        } else if (this.myMusicsCount > 0) {
          targetId = MY_MUSICS_PLAYLIST.id;
        } else {
          targetId = BUILTIN_PLAYLISTS[0].id;
        }
      }
    }
    await this.selectPlaylist(targetId, autoPlay);
  }

  async selectPlaylist(playlistId: string, autoPlay = true): Promise<void> {
    const allPlaylists = [...BUILTIN_PLAYLISTS, CUSTOM_CACHE_PLAYLIST, MY_MUSICS_PLAYLIST];
    let found = allPlaylists.find((p) => p.id === playlistId) ?? BUILTIN_PLAYLISTS[0];
    const token = ++this.transitionToken;
    this.transitionLock = true;

    const myEntry = await getLocalPlaylistAudio(MY_MUSICS_PLAYLIST.id);
    this.myMusicsCount = myEntry?.tracks?.length ?? (myEntry?.blob ? 1 : 0);

    if (!this.serverLibrary) {
      await this.refreshServerLibrary();
      if (token !== this.transitionToken) return;
    }

    if (
      found.id === CUSTOM_CACHE_PLAYLIST.id &&
      (this.serverLibrary?.playlists?.custom_root?.tracks?.length ?? 0) === 0
    ) {
      found = BUILTIN_PLAYLISTS[0];
    }
    if (found.id === MY_MUSICS_PLAYLIST.id && this.myMusicsCount === 0) {
      found = BUILTIN_PLAYLISTS[0];
    }

    this.stopInternal();
    this.playlist = found;
    this.chapterIndex = 0;
    this.currentTimeSec = 0;
    this.durationSec = 0;
    this.recentHistory = [];
    this.multiBlobs = [];
    this.serverMultiTracks = [];
    this.activeTrackIndex = -1;
    this.errorMessage = null;
    this.isLoading = true;
    this.emit();

    const stored = found.id === MY_MUSICS_PLAYLIST.id ? myEntry : await getLocalPlaylistAudio(found.id);
    if (token !== this.transitionToken) return;

    if (stored && stored.tracks && (stored.tracks.length > 1 || found.id === MY_MUSICS_PLAYLIST.id)) {
      this.loadLocalMultiList(stored.tracks, stored.fileName);
    } else if (stored && (stored.blob || (stored.tracks && stored.tracks[0]?.blob))) {
      const singleBlob = stored.blob ?? stored.tracks![0].blob;
      const singleName = stored.fileName || stored.tracks?.[0]?.fileName || found.expectedFile;
      await this.loadLocalBlob(singleBlob, singleName, stored.durationSec);
    } else {
      if (!this.serverLibrary) {
        await this.refreshServerLibrary();
        if (token !== this.transitionToken) return;
      }
      const srvEntry = this.serverLibrary?.playlists?.[found.id];
      const folderLabel = found.expectedFolder ? `lofi_cache/${found.expectedFolder}/` : 'lofi_cache/';
      if (srvEntry && srvEntry.mode === 'multi' && srvEntry.tracks.length > 1) {
        this.loadServerMultiList(srvEntry.tracks, `${folderLabel} (${srvEntry.tracks.length} MP3s)`);
      } else if (srvEntry && srvEntry.tracks.length >= 1) {
        await this.loadServerSingle(srvEntry.tracks[0].url, srvEntry.tracks[0].fileName);
      } else {
        this.sourceKind = 'none';
        this.localFileName = null;
        this.durationSec = 0;
        this.chapters = this.getEffectiveChapterList(found).map((c) => ({
          ...c,
          endSec: c.startSec + 180,
          playable: false,
        }));
      }
    }

    this.isLoading = false;
    this.transitionLock = false;

    if (autoPlay && this.musicEnabled && this.sourceKind !== 'none') {
      await this.playChapter(0);
    } else {
      this.emit();
    }
  }

  private loadLocalMultiList(tracks: StoredAudioTrack[], label: string): void {
    this.multiBlobs = tracks;
    this.sourceKind = 'local_multi';
    this.localFileName = label;
    this.activeTrackIndex = -1;
    this.durationSec = tracks[0]?.durationSec ?? 180;
    this.chapters = tracks.map((t, idx) => ({
      index: idx,
      startSec: 0,
      endSec: Math.max(1, t.durationSec),
      title: t.title,
      color: CHAPTER_PALETTE[idx % CHAPTER_PALETTE.length],
      playable: true,
    }));
  }

  private loadServerMultiList(
    tracks: { title: string; fileName: string; url: string }[],
    label: string
  ): void {
    this.serverMultiTracks = tracks;
    this.sourceKind = 'server_multi';
    this.localFileName = label;
    this.activeTrackIndex = -1;
    this.durationSec = 180;
    this.chapters = tracks.map((t, idx) => ({
      index: idx,
      startSec: 0,
      endSec: 180,
      title: t.title,
      trackUrl: t.url,
      color: CHAPTER_PALETTE[idx % CHAPTER_PALETTE.length],
      playable: true,
    }));
  }

  private ensureAudioEl(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'metadata';
      this.wireAudioEvents(this.audioEl);
    }
    return this.audioEl;
  }

  private async loadAudioSource(src: string, knownDuration: number): Promise<number> {
    const el = this.ensureAudioEl();
    el.src = src;

    return new Promise<number>((resolve) => {
      let settled = false;
      const finish = (dur: number) => {
        if (settled) return;
        settled = true;
        resolve(Number.isFinite(dur) && dur > 1 ? dur : knownDuration || 3600);
      };
      const onMeta = () => {
        el.removeEventListener('loadedmetadata', onMeta);
        el.removeEventListener('error', onErr);
        finish(el.duration);
      };
      const onErr = () => {
        el.removeEventListener('loadedmetadata', onMeta);
        el.removeEventListener('error', onErr);
        finish(knownDuration || 3600);
      };
      el.addEventListener('loadedmetadata', onMeta);
      el.addEventListener('error', onErr);
      window.setTimeout(() => finish(el.duration || knownDuration || 3600), 1600);
    });
  }

  private async loadLocalBlob(blob: Blob, fileName: string, knownDuration: number): Promise<void> {
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    const url = URL.createObjectURL(blob);
    this.activeObjectUrl = url;

    const measuredDuration = await this.loadAudioSource(url, knownDuration);
    this.sourceKind = 'local_file';
    this.localFileName = fileName;
    this.durationSec = measuredDuration;
    this.chapters = computeBoundedChapters(
      this.playlist,
      this.getEffectiveChapterList(this.playlist),
      measuredDuration
    );
  }

  private async loadServerSingle(url: string, fileName: string): Promise<void> {
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    const measuredDuration = await this.loadAudioSource(url, 3600);
    this.sourceKind = 'server_single';
    this.localFileName = fileName;
    this.durationSec = measuredDuration;
    this.chapters = computeBoundedChapters(
      this.playlist,
      this.getEffectiveChapterList(this.playlist),
      measuredDuration
    );
  }

  private wireAudioEvents(el: HTMLAudioElement): void {
    el.addEventListener('timeupdate', () => {
      if (this.transitionLock || this.sourceKind === 'none') return;
      this.currentTimeSec = el.currentTime;

      if (this.sourceKind === 'local_multi' || this.sourceKind === 'server_multi') {
        if (Number.isFinite(el.duration) && el.duration > 1) {
          this.durationSec = el.duration;
          const active = this.chapters[this.chapterIndex];
          if (active && Math.abs(active.endSec - el.duration) > 1) {
            active.endSec = el.duration;
          }
        }
        this.emit();
        return;
      }

      const curChapter = this.chapters[this.chapterIndex];
      if (
        curChapter &&
        this.chapters.length > 1 &&
        el.currentTime >= curChapter.endSec - 0.12
      ) {
        this.advanceToNextChapter();
      } else {
        this.emit();
      }
    });

    el.addEventListener('ended', () => {
      if (this.transitionLock || this.sourceKind === 'none') return;
      this.advanceToNextChapter();
    });

    el.addEventListener('error', () => {
      if (this.sourceKind === 'none') return;
      this.errorMessage = 'Could not load this MP3 file from lofi_cache.';
      this.isPlaying = false;
      this.emit();
    });
  }

  private scheduleAutoPlayOnFirstGesture(): void {
    if (this.pendingAutoPlayUnlock || typeof window === 'undefined') return;
    this.pendingAutoPlayUnlock = true;
    const unlock = () => {
      this.pendingAutoPlayUnlock = false;
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      if (this.musicEnabled && !this.isPlaying && this.sourceKind !== 'none') {
        void this.play();
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  async play(): Promise<void> {
    if (!this.musicEnabled || this.sourceKind === 'none') return;
    this.errorMessage = null;

    if (this.sourceKind === 'local_multi' || this.sourceKind === 'server_multi') {
      if (this.activeTrackIndex < 0) {
        await this.playChapter(this.chapterIndex);
        return;
      }
    }

    if (this.audioEl) {
      const ch = this.chapters[this.chapterIndex];
      if (!ch || !ch.playable) {
        this.chapterIndex = 0;
      }
      this.applyVolume();
      try {
        await this.audioEl.play();
        this.isPlaying = true;
      } catch {
        this.isPlaying = false;
        this.scheduleAutoPlayOnFirstGesture();
      }
      this.emit();
    }
  }

  pause(fromBackground = false): void {
    if (!fromBackground) {
      this.wasPlayingBeforeBgPause = false;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.isPlaying = false;
    this.emit();
  }

  stop(): void {
    this.wasPlayingBeforeBgPause = false;
    this.wasPlayingBeforeStudyPause = false;
    this.stopInternal();
    this.currentTimeSec = this.chapters[this.chapterIndex]?.startSec ?? 0;
    this.emit();
  }

  private stopInternal(): void {
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.isPlaying = false;
  }

  async togglePlayPause(): Promise<void> {
    if (this.sourceKind === 'none') return;
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  async playChapter(targetIdx: number): Promise<void> {
    if (this.sourceKind === 'none' || this.chapters.length === 0) return;
    const token = ++this.transitionToken;
    this.transitionLock = true;
    this.errorMessage = null;

    let idx = Math.max(0, Math.min(targetIdx, this.chapters.length - 1));
    if (!this.chapters[idx].playable) {
      const fallback = this.chapters.findIndex((c) => c.playable);
      idx = fallback >= 0 ? fallback : 0;
    }

    this.chapterIndex = idx;
    this.recentHistory.push(idx);
    if (this.recentHistory.length > 10) {
      this.recentHistory = this.recentHistory.slice(-10);
    }

    const chapter = this.chapters[idx];
    this.currentTimeSec = chapter.startSec;

    if (this.sourceKind === 'local_multi') {
      const track = this.multiBlobs[idx];
      if (!track) {
        this.transitionLock = false;
        this.emit();
        return;
      }
      if (this.activeTrackIndex !== idx || !this.audioEl?.src) {
        if (this.activeObjectUrl) {
          URL.revokeObjectURL(this.activeObjectUrl);
          this.activeObjectUrl = null;
        }
        const url = URL.createObjectURL(track.blob);
        this.activeObjectUrl = url;
        this.activeTrackIndex = idx;
        this.durationSec = await this.loadAudioSource(url, track.durationSec);
        if (token !== this.transitionToken) return;
      }
      if (this.audioEl) {
        this.audioEl.currentTime = 0;
        this.applyVolume();
        if (this.musicEnabled) {
          try {
            await this.audioEl.play();
            if (token === this.transitionToken) this.isPlaying = true;
          } catch {
            this.scheduleAutoPlayOnFirstGesture();
          }
        }
      }
      this.transitionLock = false;
      this.emit();
      return;
    }

    if (this.sourceKind === 'server_multi') {
      const track = this.serverMultiTracks[idx];
      if (!track) {
        this.transitionLock = false;
        this.emit();
        return;
      }
      if (this.activeTrackIndex !== idx || !this.audioEl?.src) {
        this.activeTrackIndex = idx;
        const dur = await this.loadAudioSource(track.url, 180);
        if (token !== this.transitionToken) return;
        this.durationSec = dur;
        chapter.endSec = dur;
      }
      if (this.audioEl) {
        this.audioEl.currentTime = 0;
        this.applyVolume();
        if (this.musicEnabled) {
          try {
            await this.audioEl.play();
            if (token === this.transitionToken) this.isPlaying = true;
          } catch {
            this.scheduleAutoPlayOnFirstGesture();
          }
        }
      }
      this.transitionLock = false;
      this.emit();
      return;
    }

    if (this.audioEl) {
      const clampedSeek = Math.min(chapter.startSec, Math.max(0, this.durationSec - 0.5));
      try {
        this.audioEl.currentTime = clampedSeek;
        this.applyVolume();
        if (this.musicEnabled) {
          await this.audioEl.play();
          if (token === this.transitionToken) {
            this.isPlaying = true;
          }
        }
      } catch {
        this.scheduleAutoPlayOnFirstGesture();
      }
    }

    this.transitionLock = false;
    this.emit();
  }

  seekInChapter(secOffset: number): void {
    if (this.sourceKind === 'none') return;
    const ch = this.chapters[this.chapterIndex];
    if (!ch) return;
    const clamped = Math.max(ch.startSec, Math.min(ch.endSec - 0.25, ch.startSec + secOffset));
    this.currentTimeSec = clamped;
    if (this.audioEl) {
      this.audioEl.currentTime = clamped;
    }
    this.emit();
  }

  advanceToNextChapter(): void {
    if (this.transitionLock || this.sourceKind === 'none') return;
    const playableIndices = this.chapters
      .map((c, i) => (c.playable ? i : -1))
      .filter((i) => i >= 0);
    if (playableIndices.length === 0) return;

    if (this.playbackMode === 'repeat_one') {
      void this.playChapter(this.chapterIndex);
      return;
    }

    if (this.playbackMode === 'shuffle' && playableIndices.length > 1) {
      const candidates = playableIndices.filter((i) => i !== this.chapterIndex);
      const nextIdx = candidates[Math.floor(Math.random() * candidates.length)];
      void this.playChapter(nextIdx);
      return;
    }

    if (this.playbackMode === 'smart' && playableIndices.length > 1) {
      const recentSet = new Set(this.recentHistory.slice(-5));
      const pool = playableIndices.filter((i) => i !== this.chapterIndex);
      const weights = pool.map((i) => (recentSet.has(i) ? 0.35 : 1.0));
      const total = weights.reduce((a, b) => a + b, 0);
      let pick = Math.random() * total;
      let chosen = pool[0];
      for (let k = 0; k < pool.length; k += 1) {
        pick -= weights[k];
        if (pick <= 0) {
          chosen = pool[k];
          break;
        }
      }
      void this.playChapter(chosen);
      return;
    }

    const pos = playableIndices.indexOf(this.chapterIndex);
    const nextIdx =
      pos >= 0 && pos + 1 < playableIndices.length ? playableIndices[pos + 1] : playableIndices[0];
    void this.playChapter(nextIdx);
  }

  goPreviousChapter(): void {
    if (this.sourceKind === 'none') return;
    const playableIndices = this.chapters
      .map((c, i) => (c.playable ? i : -1))
      .filter((i) => i >= 0);
    if (playableIndices.length === 0) return;
    const pos = playableIndices.indexOf(this.chapterIndex);
    const prevIdx = pos > 0 ? playableIndices[pos - 1] : playableIndices[playableIndices.length - 1];
    void this.playChapter(prevIdx);
  }
}

export const musicEngine = new PureMp3MusicEngine();
