import { BUILTIN_PLAYLISTS, MY_LIST_PLAYLIST, PLAYLIST_ID_MIGRATION, parseTimestampsToChapters } from '../data/playlists';
import { getLocalPlaylistAudio, type StoredAudioTrack, type StoredLocalAudio } from './audioStorage';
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
  myListCount: number;
  myListUploadedCount: number;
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
  private myListCount = 0;
  private myListUploadedCount = 0;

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
  private audioCtx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private webAudioConnected = false;
  private activeObjectUrl: string | null = null;
  private multiBlobs: StoredAudioTrack[] = [];
  private serverMultiTracks: { title: string; fileName: string; url: string }[] = [];
  private myListCombinedTracks: { title: string; fileName: string; blob?: Blob; url?: string; durationSec: number }[] = [];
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
      const wakeAudioCtx = () => {
        void this.resumeAudioContextIfNeeded();
      };
      window.addEventListener('pointerdown', wakeAudioCtx, { passive: true });
      window.addEventListener('keydown', wakeAudioCtx, { passive: true });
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
      myListCount: this.myListCount,
      myListUploadedCount: this.myListUploadedCount,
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

  private getBoostMultiplier(): number {
    const isBuiltin = BUILTIN_PLAYLISTS.some((p) => p.id === this.playlist.id);
    return isBuiltin ? 1.9 : 1.25;
  }

  private async resumeAudioContextIfNeeded(): Promise<void> {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      try {
        await this.audioCtx.resume();
      } catch {
        // ignore
      }
    }
  }

  private setupWebAudioBoost(el: HTMLAudioElement): void {
    if (this.webAudioConnected || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(el);
      const gain = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-5, ctx.currentTime);
      limiter.knee.setValueAtTime(10, ctx.currentTime);
      limiter.ratio.setValueAtTime(6, ctx.currentTime);
      limiter.attack.setValueAtTime(0.004, ctx.currentTime);
      limiter.release.setValueAtTime(0.15, ctx.currentTime);

      source.connect(gain);
      gain.connect(limiter);
      limiter.connect(ctx.destination);

      this.audioCtx = ctx;
      this.gainNode = gain;
      this.webAudioConnected = true;
    } catch {
      this.webAudioConnected = false;
    }
  }

  private applyVolume(): void {
    const vol = this.computeTargetVolume();
    if (!this.audioEl) return;
    if (this.webAudioConnected && this.gainNode && this.audioCtx) {
      this.audioEl.volume = 1;
      const targetGain = vol > 0 ? vol * this.getBoostMultiplier() : 0;
      this.gainNode.gain.setTargetAtTime(targetGain, this.audioCtx.currentTime, 0.02);
    } else {
      this.audioEl.volume = Math.min(1, vol);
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

  private async getUnifiedUploadedMyListEntry(): Promise<StoredLocalAudio | null> {
    const direct = await getLocalPlaylistAudio(MY_LIST_PLAYLIST.id);
    if (direct && ((direct.tracks && direct.tracks.length > 0) || direct.blob)) {
      return direct;
    }
    const legacyMusics = await getLocalPlaylistAudio('my_musics');
    if (legacyMusics && ((legacyMusics.tracks && legacyMusics.tracks.length > 0) || legacyMusics.blob)) {
      return legacyMusics;
    }
    const legacyRoot = await getLocalPlaylistAudio('custom_root');
    if (legacyRoot && ((legacyRoot.tracks && legacyRoot.tracks.length > 0) || legacyRoot.blob)) {
      return legacyRoot;
    }
    return null;
  }

  private buildCombinedMyListTracks(
    uploadedEntry: StoredLocalAudio | null,
    lib: ServerLofiLibrary | null
  ): {
    combined: { title: string; fileName: string; blob?: Blob; url?: string; durationSec: number }[];
    uploadedCount: number;
  } {
    const uploadedTracks: { title: string; fileName: string; blob?: Blob; url?: string; durationSec: number }[] = [];
    const seenNames = new Set<string>();

    if (uploadedEntry) {
      if (uploadedEntry.tracks && uploadedEntry.tracks.length > 0) {
        for (const t of uploadedEntry.tracks) {
          seenNames.add(t.fileName.toLowerCase());
          uploadedTracks.push({
            title: t.title,
            fileName: t.fileName,
            blob: t.blob,
            durationSec: t.durationSec,
          });
        }
      } else if (uploadedEntry.blob) {
        seenNames.add(uploadedEntry.fileName.toLowerCase());
        uploadedTracks.push({
          title: uploadedEntry.fileName.replace(/\.(mp3|wav|ogg|m4a)$/i, '').replace(/_/g, ' ').trim(),
          fileName: uploadedEntry.fileName,
          blob: uploadedEntry.blob,
          durationSec: uploadedEntry.durationSec,
        });
      }
    }

    const combined = [...uploadedTracks];
    const rootTracks = lib?.playlists?.custom_root?.tracks ?? [];
    for (const rt of rootTracks) {
      if (!seenNames.has(rt.fileName.toLowerCase())) {
        seenNames.add(rt.fileName.toLowerCase());
        combined.push({
          title: rt.title,
          fileName: rt.fileName,
          url: rt.url,
          durationSec: 180,
        });
      }
    }

    return {
      combined,
      uploadedCount: uploadedTracks.length,
    };
  }

  async syncMyListCount(): Promise<number> {
    const uploadedEntry = await this.getUnifiedUploadedMyListEntry();
    const { combined, uploadedCount } = this.buildCombinedMyListTracks(uploadedEntry, this.serverLibrary);
    this.myListUploadedCount = uploadedCount;
    this.myListCount = combined.length;
    this.emit();
    return combined.length;
  }

  async initAndSelect(playlistId: string, autoPlay = true): Promise<void> {
    const lib = await this.refreshServerLibrary();
    const uploadedEntry = await this.getUnifiedUploadedMyListEntry();
    const { combined, uploadedCount } = this.buildCombinedMyListTracks(uploadedEntry, lib);
    this.myListUploadedCount = uploadedCount;
    this.myListCount = combined.length;

    let targetId = PLAYLIST_ID_MIGRATION[playlistId] ?? playlistId;
    if (targetId === MY_LIST_PLAYLIST.id && this.myListCount === 0) {
      targetId = BUILTIN_PLAYLISTS[0].id;
    }

    const savedStored =
      targetId === MY_LIST_PLAYLIST.id ? uploadedEntry : await getLocalPlaylistAudio(targetId);
    const savedServerTracks =
      targetId === MY_LIST_PLAYLIST.id
        ? this.myListCount
        : (lib?.playlists?.[targetId]?.tracks?.length ?? 0);

    if (!savedStored && savedServerTracks === 0) {
      const nonEmptyBuiltin = BUILTIN_PLAYLISTS.find(
        (p) => (lib?.playlists?.[p.id]?.tracks?.length ?? 0) > 0
      );
      if (nonEmptyBuiltin) {
        targetId = nonEmptyBuiltin.id;
      } else if (this.myListCount > 0) {
        targetId = MY_LIST_PLAYLIST.id;
      } else {
        targetId = BUILTIN_PLAYLISTS[0].id;
      }
    }
    await this.selectPlaylist(targetId, autoPlay);
  }

  async selectPlaylist(playlistId: string, autoPlay = true): Promise<void> {
    const normalizedId = PLAYLIST_ID_MIGRATION[playlistId] ?? playlistId;
    const allPlaylists = [...BUILTIN_PLAYLISTS, MY_LIST_PLAYLIST];
    let found = allPlaylists.find((p) => p.id === normalizedId) ?? BUILTIN_PLAYLISTS[0];
    const token = ++this.transitionToken;
    this.transitionLock = true;

    if (!this.serverLibrary) {
      await this.refreshServerLibrary();
      if (token !== this.transitionToken) return;
    }

    const uploadedEntry = await this.getUnifiedUploadedMyListEntry();
    if (token !== this.transitionToken) return;

    const myListInfo = this.buildCombinedMyListTracks(uploadedEntry, this.serverLibrary);
    this.myListUploadedCount = myListInfo.uploadedCount;
    this.myListCount = myListInfo.combined.length;

    if (found.id === MY_LIST_PLAYLIST.id && this.myListCount === 0) {
      found =
        BUILTIN_PLAYLISTS.find(
          (p) => (this.serverLibrary?.playlists?.[p.id]?.tracks?.length ?? 0) > 0
        ) ?? BUILTIN_PLAYLISTS[0];
    }

    this.stopInternal();
    this.playlist = found;
    this.chapterIndex = 0;
    this.currentTimeSec = 0;
    this.durationSec = 0;
    this.recentHistory = [];
    this.multiBlobs = [];
    this.serverMultiTracks = [];
    this.myListCombinedTracks = [];
    this.activeTrackIndex = -1;
    this.errorMessage = null;
    this.isLoading = true;
    this.emit();

    if (found.id === MY_LIST_PLAYLIST.id) {
      this.loadCombinedMyList(myListInfo.combined);
    } else {
      const stored = await getLocalPlaylistAudio(found.id);
      if (token !== this.transitionToken) return;

      if (stored && stored.tracks && stored.tracks.length > 1) {
        this.loadLocalMultiList(stored.tracks, stored.fileName);
      } else if (stored && (stored.blob || (stored.tracks && stored.tracks[0]?.blob))) {
        const singleBlob = stored.blob ?? stored.tracks![0].blob;
        const singleName = stored.fileName || stored.tracks?.[0]?.fileName || found.expectedFile;
        await this.loadLocalBlob(singleBlob, singleName, stored.durationSec);
      } else {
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
    }

    this.isLoading = false;
    this.transitionLock = false;

    if (autoPlay && this.musicEnabled && this.sourceKind !== 'none') {
      await this.playChapter(0);
    } else {
      this.emit();
    }
  }

  private loadCombinedMyList(
    tracks: { title: string; fileName: string; blob?: Blob; url?: string; durationSec: number }[]
  ): void {
    this.myListCombinedTracks = tracks;
    const hasUploadedBlobs = tracks.some((t) => Boolean(t.blob));
    this.sourceKind = hasUploadedBlobs ? 'local_multi' : 'server_multi';
    this.localFileName = `My List (${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'})`;
    this.activeTrackIndex = -1;
    this.durationSec = tracks[0]?.durationSec ?? 180;
    this.chapters = tracks.map((t, idx) => ({
      index: idx,
      startSec: 0,
      endSec: Math.max(1, t.durationSec),
      title: t.title,
      trackUrl: t.url,
      color: CHAPTER_PALETTE[idx % CHAPTER_PALETTE.length],
      playable: true,
    }));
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
      this.setupWebAudioBoost(this.audioEl);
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
      await this.resumeAudioContextIfNeeded();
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
    await this.resumeAudioContextIfNeeded();
    if (token !== this.transitionToken) return;

    if (this.playlist.id === MY_LIST_PLAYLIST.id && this.myListCombinedTracks.length > 0) {
      const track = this.myListCombinedTracks[idx];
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
        this.activeTrackIndex = idx;
        if (track.blob) {
          const url = URL.createObjectURL(track.blob);
          this.activeObjectUrl = url;
          this.durationSec = await this.loadAudioSource(url, track.durationSec);
        } else if (track.url) {
          const dur = await this.loadAudioSource(track.url, 180);
          this.durationSec = dur;
          chapter.endSec = dur;
        }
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
