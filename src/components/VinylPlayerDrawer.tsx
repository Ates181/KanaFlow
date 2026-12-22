import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Disc3,
  ExternalLink,
  FileAudio,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { BUILTIN_PLAYLISTS, MY_LIST_PLAYLIST } from '../data/playlists';
import {
  appendLocalPlaylistTracks,
  deleteLocalPlaylistAudio,
  listLocalPlaylistAudioMeta,
  type LocalAudioMetaItem,
} from '../utils/audioStorage';
import { musicEngine, type MusicSnapshot, type PlaybackMode } from '../utils/musicEngine';
import type { ThemePalette, UserProfile } from '../types';

interface VinylPlayerDrawerProps {
  profile: UserProfile;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onOpenMusicLounge?: () => void;
  onToast: (msg: string, color?: 'red' | 'green' | 'yellow' | 'accent') => void;
}

function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export const VinylPlayerDrawer: React.FC<VinylPlayerDrawerProps> = ({
  profile,
  theme,
  onUpdateProfile,
  onOpenMusicLounge,
  onToast,
}) => {
  const [snap, setSnap] = useState<MusicSnapshot>(() => musicEngine.getSnapshot());
  const [open, setOpen] = useState(false);
  const [localMeta, setLocalMeta] = useState<Record<string, LocalAudioMetaItem>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = musicEngine.subscribe(setSnap);
    listLocalPlaylistAudioMeta().then(setLocalMeta);
    return unsub;
  }, [open]);

  useEffect(() => {
    musicEngine.syncPreferences({
      musicEnabled: profile.music_enabled,
      muteInStudy: profile.music_mute_in_study,
      menuVol: profile.music_menu_vol,
      studyVol: profile.music_study_vol,
      backgroundMode: profile.background_audio_mode,
      customChaptersMap: profile.playlist_custom_chapters,
    });
  }, [
    profile.music_enabled,
    profile.music_mute_in_study,
    profile.music_menu_vol,
    profile.music_study_vol,
    profile.background_audio_mode,
    profile.playlist_custom_chapters,
  ]);

  const activeChapter = snap.chapters[snap.chapterIndex] ?? snap.chapters[0];
  const chapterDuration = activeChapter ? Math.max(1, activeChapter.endSec - activeChapter.startSec) : 1;
  const chapterElapsed = activeChapter
    ? Math.max(0, Math.min(chapterDuration, snap.currentTimeSec - activeChapter.startSec))
    : 0;

  const handleSelectPlaylist = async (playlistId: string) => {
    onUpdateProfile((prev) => ({ ...prev, active_playlist_id: playlistId }));
    await musicEngine.selectPlaylist(playlistId, true);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const saved = await appendLocalPlaylistTracks(MY_LIST_PLAYLIST.id, files);
    const meta = await listLocalPlaylistAudioMeta();
    setLocalMeta(meta);
    onUpdateProfile((prev) => ({ ...prev, active_playlist_id: MY_LIST_PLAYLIST.id }));
    await musicEngine.selectPlaylist(MY_LIST_PLAYLIST.id, true);

    const addedName = files.length === 1 ? `"${files[0].name}"` : `${files.length} MP3s`;
    const totalCount = saved.tracks?.length ?? files.length;
    onToast(`Added ${addedName} to My List (${totalCount} track${totalCount === 1 ? '' : 's'})`, 'green');
  };

  const handleRestoreLofiCache = async () => {
    const isMyList = snap.playlist.id === MY_LIST_PLAYLIST.id;
    await deleteLocalPlaylistAudio(snap.playlist.id);
    if (isMyList) {
      await deleteLocalPlaylistAudio('my_musics');
      await deleteLocalPlaylistAudio('custom_root');
    }
    const meta = await listLocalPlaylistAudioMeta();
    setLocalMeta(meta);
    if (isMyList) {
      const rootCount = snap.serverLibrary?.playlists?.custom_root?.tracks?.length ?? 0;
      const nextId = rootCount > 0 ? MY_LIST_PLAYLIST.id : BUILTIN_PLAYLISTS[0].id;
      onUpdateProfile((prev) => ({ ...prev, active_playlist_id: nextId }));
      await musicEngine.selectPlaylist(nextId, rootCount > 0);
      onToast(
        rootCount > 0 ? 'Cleared uploaded MP3s from My List.' : 'Cleared My List playlist.',
        'accent'
      );
    } else {
      await musicEngine.selectPlaylist(snap.playlist.id, true);
      onToast(`Restored lofi_cache/${snap.playlist.expectedFolder}/`, 'accent');
    }
  };

  const cycleMode = () => {
    const order: PlaybackMode[] = ['smart', 'sequential', 'shuffle', 'repeat_one'];
    const next = order[(order.indexOf(snap.playbackMode) + 1) % order.length];
    musicEngine.setPlaybackMode(next);
  };

  const activeFolderLabel =
    snap.playlist.id === MY_LIST_PLAYLIST.id
      ? 'My List'
      : snap.playlist.expectedFolder
        ? `lofi_cache/${snap.playlist.expectedFolder}/`
        : 'lofi_cache/';

  const sourceBadge =
    snap.playlist.id === MY_LIST_PLAYLIST.id
      ? `${snap.chapters.length} ${snap.chapters.length === 1 ? 'track' : 'tracks'}`
      : snap.sourceKind === 'none'
        ? `Empty: ${activeFolderLabel}`
        : snap.sourceKind === 'server_multi'
          ? activeFolderLabel
          : snap.localFileName || snap.playlist.expectedFile;

  const hasMyList = snap.myListCount > 0;

  const drawerPlaylists = [
    ...(hasMyList ? [MY_LIST_PLAYLIST] : []),
    ...BUILTIN_PLAYLISTS,
  ];

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={handleImportFile}
      />

      {/* Compact Floating Mini-Player */}
      {!open && (
        <div
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-3 py-2 rounded-2xl border shadow-lg"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            color: theme.fg,
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open Lofi Vinyl Player"
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${snap.isPlaying ? 'kf-vinyl-spinning' : ''}`}
              style={{ backgroundColor: theme.btn_bg, color: theme.accent }}
            >
              <Disc3 className="w-5 h-5" />
            </div>
            <div className="min-w-0 max-w-[155px]">
              <div className="text-xs font-semibold truncate" style={{ color: theme.fg }}>
                {snap.sourceKind === 'none'
                  ? snap.playlist.name
                  : activeChapter
                    ? activeChapter.title
                    : snap.playlist.name}
              </div>
              <div className="text-[11px] truncate" style={{ color: theme.subtext }}>
                {snap.sourceKind === 'none'
                  ? `No MP3 in ${snap.playlist.expectedFolder ? `${snap.playlist.expectedFolder}/` : 'lofi_cache/'}`
                  : `${snap.isPlaying ? 'Playing' : 'Paused'} · ${snap.playlist.name}`}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1 pl-1 border-l" style={{ borderColor: theme.border }}>
            <button
              type="button"
              disabled={snap.sourceKind === 'none'}
              onClick={() => musicEngine.togglePlayPause()}
              className="kf-btn w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.btn_bg, color: theme.accent }}
              aria-label={snap.isPlaying ? 'Pause' : 'Play'}
            >
              {snap.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              disabled={snap.sourceKind === 'none'}
              onClick={() => musicEngine.advanceToNextChapter()}
              className="kf-btn w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.btn_bg, color: theme.fg }}
              aria-label="Next track"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Expanded Offline Lofi Drawer */}
      {open && (
        <div
          className="kf-view-enter fixed bottom-5 right-5 z-40 w-[375px] max-w-[calc(100vw-24px)] rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[84vh]"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            color: theme.fg,
          }}
        >
          {/* Scene Visual */}
          <div className="relative h-44 w-full overflow-hidden shrink-0">
            <img
              src={snap.playlist.sceneImage}
              alt={snap.playlist.name}
              className={`w-full h-full object-cover ${snap.isPlaying ? 'kf-scene-pan' : ''}`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              {onOpenMusicLounge && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenMusicLounge();
                  }}
                  className="kf-btn h-8 px-2.5 rounded-xl flex items-center gap-1 bg-black/55 text-white text-[11px] font-semibold cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" />
                  Lounge
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize player"
                className="kf-btn w-8 h-8 rounded-xl flex items-center justify-center bg-black/55 text-white cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-3 left-4 right-4 text-white">
              <div className="text-[11px] font-medium opacity-85 truncate">
                {snap.playlist.name} · {sourceBadge}
              </div>
              <div className="text-sm font-bold truncate">
                {activeChapter ? activeChapter.title : snap.playlist.name}
              </div>
              {(snap.isBackgroundPaused || snap.isBackgroundDucked) && (
                <div className="text-[11px] font-medium text-amber-300 mt-0.5">
                  {snap.isBackgroundPaused ? 'Paused in background' : 'Volume lowered in background'}
                </div>
              )}
            </div>
          </div>

          {/* Playback Controls + Seek Bar */}
          <div className="p-4 border-b space-y-3" style={{ borderColor: theme.border }}>
            <div>
              <input
                type="range"
                min={0}
                max={Math.floor(chapterDuration)}
                value={Math.floor(chapterElapsed)}
                disabled={snap.sourceKind === 'none'}
                onChange={(e) => musicEngine.seekInChapter(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer disabled:opacity-40"
                aria-label="Chapter seek bar"
              />
              <div className="flex justify-between text-[11px] tabular-nums" style={{ color: theme.subtext }}>
                <span>{formatClock(chapterElapsed)}</span>
                <span>{snap.sourceKind === 'none' ? '--:--' : formatClock(chapterDuration)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={cycleMode}
                className="kf-btn px-2.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                title="Playback mode"
              >
                {snap.playbackMode === 'smart' && <Sparkles className="w-3.5 h-3.5" />}
                {snap.playbackMode === 'sequential' && <Repeat className="w-3.5 h-3.5" />}
                {snap.playbackMode === 'shuffle' && <Shuffle className="w-3.5 h-3.5" />}
                {snap.playbackMode === 'repeat_one' && <Repeat1 className="w-3.5 h-3.5" />}
                <span>
                  {snap.playbackMode === 'smart'
                    ? 'Smart'
                    : snap.playbackMode === 'sequential'
                      ? 'Order'
                      : snap.playbackMode === 'shuffle'
                        ? 'Shuffle'
                        : 'Repeat'}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={snap.sourceKind === 'none'}
                  onClick={() => musicEngine.goPreviousChapter()}
                  className="kf-btn w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-40"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                  aria-label="Previous chapter"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={snap.sourceKind === 'none'}
                  onClick={() => musicEngine.togglePlayPause()}
                  className="kf-btn w-11 h-10 rounded-xl flex items-center justify-center cursor-pointer font-bold disabled:opacity-40"
                  style={{ backgroundColor: theme.accent, color: '#ffffff' }}
                  aria-label={snap.isPlaying ? 'Pause' : 'Play'}
                >
                  {snap.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  disabled={snap.sourceKind === 'none'}
                  onClick={() => musicEngine.advanceToNextChapter()}
                  className="kf-btn w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-40"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                  aria-label="Next chapter"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="inline-flex items-center gap-1 text-xs tabular-nums" style={{ color: theme.subtext }}>
                <Volume2 className="w-3.5 h-3.5" />
                <span>{Math.round(snap.effectiveVolume * 100)}%</span>
              </div>
            </div>

            {snap.errorMessage && (
              <div
                className="text-[11px] font-medium px-3 py-1.5 rounded-lg"
                style={{ backgroundColor: theme.btn_bg, color: theme.red }}
              >
                {snap.errorMessage}
              </div>
            )}
          </div>

          {/* Playlists + Custom lofi_cache Root */}
          <div className="p-3 border-b space-y-2" style={{ borderColor: theme.border }}>
            <div className="grid grid-cols-2 gap-1.5">
              {drawerPlaylists.map((pl) => {
                const active = pl.id === snap.playlist.id;
                const meta = localMeta[pl.id];
                const srv = snap.serverLibrary?.playlists?.[pl.id];
                const subtitle =
                  pl.id === MY_LIST_PLAYLIST.id
                    ? `${snap.myListCount} Custom ${snap.myListCount === 1 ? 'Track' : 'Tracks'}`
                    : meta
                      ? meta.trackCount > 1
                        ? `${meta.trackCount} Custom MP3s`
                        : 'Custom MP3 Ready'
                      : srv && srv.tracks.length > 1
                        ? `${srv.tracks.length} MP3 Tracks`
                        : srv && srv.tracks.length === 1
                          ? 'lofi_cache Ready'
                          : `Empty: ${pl.expectedFolder ? `${pl.expectedFolder}/` : 'lofi_cache/'}`;

                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => handleSelectPlaylist(pl.id)}
                    className="kf-btn text-left px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer truncate"
                    style={{
                      backgroundColor: active ? theme.accent : theme.btn_bg,
                      borderColor: theme.border,
                      color: active ? '#ffffff' : theme.fg,
                    }}
                  >
                    <div className="truncate">{pl.name}</div>
                    <div className="text-[10px] opacity-75 truncate">{subtitle}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="kf-btn inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg border cursor-pointer"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
              >
                <FileAudio className="w-3.5 h-3.5" />
                Attach Custom MP3
              </button>

              {(localMeta[snap.playlist.id] ||
                (snap.playlist.id === MY_LIST_PLAYLIST.id && snap.myListUploadedCount > 0)) && (
                <button
                  type="button"
                  onClick={handleRestoreLofiCache}
                  className="kf-btn inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{ backgroundColor: theme.btn_bg, color: theme.red }}
                >
                  <Trash2 className="w-3 h-3" />
                  {snap.playlist.id === MY_LIST_PLAYLIST.id ? 'Clear Uploaded' : 'Use lofi_cache'}
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Chapter List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {snap.chapters.map((chap, idx) => {
              const isCurr = idx === snap.chapterIndex && snap.sourceKind !== 'none';
              const rightLabel = !chap.playable
                ? snap.sourceKind === 'none'
                  ? 'Missing'
                  : 'Past EOF'
                : snap.sourceKind === 'local_multi'
                  ? formatClock(chap.endSec)
                  : snap.sourceKind === 'server_multi'
                    ? isCurr && snap.durationSec > 1
                      ? formatClock(snap.durationSec)
                      : `#${idx + 1}`
                    : formatClock(chap.startSec);

              return (
                <button
                  key={`${chap.index}-${chap.title}`}
                  type="button"
                  disabled={!chap.playable}
                  onClick={() => musicEngine.playChapter(idx)}
                  className="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: isCurr ? theme.btn_active : 'transparent',
                    color: isCurr ? theme.accent : theme.fg,
                  }}
                >
                  <span className="font-semibold truncate">{chap.title}</span>
                  <span className="text-[11px] tabular-nums shrink-0" style={{ color: theme.subtext }}>
                    {rightLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
