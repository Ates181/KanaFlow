import React, { useEffect, useRef, useState } from 'react';
import {
  FileAudio,
  ListMusic,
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

interface MusicLoungeTabProps {
  profile: UserProfile;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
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

export const MusicLoungeTab: React.FC<MusicLoungeTabProps> = ({
  profile,
  theme,
  onUpdateProfile,
  onToast,
}) => {
  const [snap, setSnap] = useState<MusicSnapshot>(() => musicEngine.getSnapshot());
  const [localMeta, setLocalMeta] = useState<Record<string, LocalAudioMetaItem>>({});
  const [showChaptersEditor, setShowChaptersEditor] = useState(false);
  const [chaptersDraft, setChaptersDraft] = useState('');

  const singleFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = musicEngine.subscribe(setSnap);
    listLocalPlaylistAudioMeta().then(setLocalMeta);
    return unsub;
  }, []);

  useEffect(() => {
    setChaptersDraft(profile.playlist_custom_chapters?.[snap.playlist.id] ?? '');
  }, [snap.playlist.id, profile.playlist_custom_chapters]);

  const activeChapter = snap.chapters[snap.chapterIndex] ?? snap.chapters[0];
  const chapterDuration = activeChapter ? Math.max(1, activeChapter.endSec - activeChapter.startSec) : 1;
  const chapterElapsed = activeChapter
    ? Math.max(0, Math.min(chapterDuration, snap.currentTimeSec - activeChapter.startSec))
    : 0;

  const handleSelectPlaylist = async (playlistId: string) => {
    onUpdateProfile((prev) => ({ ...prev, active_playlist_id: playlistId }));
    await musicEngine.selectPlaylist(playlistId, true);
  };

  const handleCustomMp3Import = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleClearCustomAudio = async () => {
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
        rootCount > 0
          ? 'Cleared uploaded MP3s from My List (kept lofi_cache tracks).'
          : 'Cleared My List playlist.',
        'accent'
      );
    } else {
      await musicEngine.selectPlaylist(snap.playlist.id, true);
      onToast(`Restored lofi_cache/${snap.playlist.expectedFolder}/ for ${snap.playlist.name}.`, 'accent');
    }
  };

  const handleSaveCustomChapters = () => {
    onUpdateProfile((prev) => ({
      ...prev,
      playlist_custom_chapters: {
        ...prev.playlist_custom_chapters,
        [snap.playlist.id]: chaptersDraft,
      },
    }));
    setShowChaptersEditor(false);
    onToast('Chapter timestamps updated!', 'green');
  };

  const modeButtons: { id: PlaybackMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'smart', label: 'Smart Mix', icon: Sparkles },
    { id: 'sequential', label: 'In Order', icon: Repeat },
    { id: 'shuffle', label: 'Shuffle', icon: Shuffle },
    { id: 'repeat_one', label: 'Repeat 1', icon: Repeat1 },
  ];

  const isMultiTrackSource = snap.sourceKind === 'local_multi' || snap.sourceKind === 'server_multi';

  const activeFolderPath =
    snap.playlist.id === MY_LIST_PLAYLIST.id
      ? 'My List'
      : snap.playlist.expectedFolder
        ? `lofi_cache/${snap.playlist.expectedFolder}/`
        : 'lofi_cache/';

  const sourceSubtitle = (() => {
    if (snap.playlist.id === MY_LIST_PLAYLIST.id) {
      return `My List (${snap.chapters.length} ${snap.chapters.length === 1 ? 'track' : 'tracks'})`;
    }
    if (snap.sourceKind === 'none') {
      return `Empty: ${activeFolderPath}`;
    }
    if (snap.sourceKind === 'server_multi') {
      return `${activeFolderPath} (${snap.chapters.length} tracks)`;
    }
    if (snap.sourceKind === 'server_single') {
      return `lofi_cache: ${snap.localFileName ?? snap.playlist.expectedFile}`;
    }
    return `Custom MP3: ${snap.localFileName ?? snap.playlist.expectedFile}`;
  })();

  const hasMyList = snap.myListCount > 0;

  const displayedPlaylists = [
    ...(hasMyList ? [MY_LIST_PLAYLIST] : []),
    ...BUILTIN_PLAYLISTS,
  ];

  return (
    <div className="kf-view-enter space-y-5">
      <input
        ref={singleFileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={handleCustomMp3Import}
      />

      {/* Top Local lofi_cache Banner */}
      <div
        className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-base font-bold" style={{ color: theme.fg }}>
            <ListMusic className="w-5 h-5" style={{ color: theme.accent }} />
            <span>Study Music Lounge &amp; Automatic lofi_cache Library</span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: theme.subtext }}>
            Built-in tracks in <code className="font-semibold">lofi_cache/</code> load into their playlists automatically. Attach custom{' '}
            <code className="font-semibold">.mp3</code> files or drop extra tracks into <code className="font-semibold">lofi_cache/</code> to show them in{' '}
            <strong style={{ color: theme.fg }}>My List</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => singleFileInputRef.current?.click()}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            <FileAudio className="w-4 h-4" />
            Attach Custom MP3
          </button>
        </div>
      </div>

      {/* Built-in + Dynamic Custom Playlist Scene Cards */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${displayedPlaylists.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-3.5`}>
        {displayedPlaylists.map((pl) => {
          const active = pl.id === snap.playlist.id;
          const meta = localMeta[pl.id];
          const srv = snap.serverLibrary?.playlists?.[pl.id];
          const hasAudio = Boolean(
            pl.id === MY_LIST_PLAYLIST.id ? snap.myListCount > 0 : meta || (srv && srv.tracks.length > 0)
          );
          const folderDisplay =
            pl.id === MY_LIST_PLAYLIST.id
              ? 'Custom Uploads & lofi_cache'
              : pl.expectedFolder
                ? `lofi_cache/${pl.expectedFolder}/`
                : 'lofi_cache/';

          const statusText =
            pl.id === MY_LIST_PLAYLIST.id
              ? `${snap.myListCount} ${snap.myListCount === 1 ? 'track' : 'tracks'} ready`
              : meta
                ? `${meta.trackCount} ${meta.trackCount === 1 ? 'track' : 'tracks'} saved`
                : srv && srv.tracks.length > 1
                  ? `lofi_cache (${srv.tracks.length} tracks)`
                  : srv && srv.tracks.length === 1
                    ? `lofi_cache (${srv.tracks[0].fileName})`
                    : `Empty: ${folderDisplay}`;

          return (
            <button
              key={pl.id}
              type="button"
              onClick={() => handleSelectPlaylist(pl.id)}
              className="kf-btn text-left rounded-2xl border overflow-hidden flex flex-col cursor-pointer transition-all"
              style={{
                backgroundColor: theme.card,
                borderColor: active ? theme.accent : theme.border,
                boxShadow: active ? `0 0 0 2px ${theme.accent}44` : undefined,
              }}
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={pl.sceneImage}
                  alt={pl.name}
                  className={`w-full h-full object-cover ${active && snap.isPlaying ? 'kf-scene-pan' : ''}`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2 text-white">
                  <span className="text-xs font-bold truncate">{pl.name}</span>
                </div>
              </div>
              <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                <div className="text-[11px] truncate" style={{ color: theme.subtext }}>
                  {folderDisplay}
                </div>
                <div
                  className="text-[11px] font-semibold truncate tabular-nums"
                  style={{ color: hasAudio ? theme.green : active ? theme.yellow : theme.subtext }}
                >
                  {statusText}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Studio: Active Scene + Transport (Left) & Full Clickable Tracklist (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Visual Player + Transport */}
        <div
          className="lg:col-span-5 rounded-2xl border overflow-hidden"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="relative aspect-video w-full overflow-hidden">
            <img
              src={snap.playlist.sceneImage}
              alt={snap.playlist.name}
              className={`w-full h-full object-cover ${snap.isPlaying ? 'kf-scene-pan' : ''}`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <div className="text-[11px] font-medium opacity-85 truncate">
                {snap.playlist.name} · {sourceSubtitle}
              </div>
              <div className="text-base font-bold truncate mt-0.5">
                {activeChapter ? activeChapter.title : snap.playlist.name}
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* Seek Bar */}
            <div>
              <input
                type="range"
                min={0}
                max={Math.floor(chapterDuration)}
                value={Math.floor(chapterElapsed)}
                disabled={snap.sourceKind === 'none'}
                onChange={(e) => musicEngine.seekInChapter(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer disabled:opacity-40"
                aria-label="Seek within current track"
              />
              <div className="flex justify-between text-[11px] tabular-nums mt-1" style={{ color: theme.subtext }}>
                <span>{formatClock(chapterElapsed)}</span>
                <span>{snap.sourceKind === 'none' ? '--:--' : formatClock(chapterDuration)}</span>
              </div>
            </div>

            {/* Transport Buttons */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={snap.sourceKind === 'none'}
                  onClick={() => musicEngine.goPreviousChapter()}
                  className="kf-btn w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-40"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                  aria-label="Previous track"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={snap.sourceKind === 'none'}
                  onClick={() => musicEngine.togglePlayPause()}
                  className="kf-btn w-14 h-10 rounded-xl flex items-center justify-center cursor-pointer font-bold disabled:opacity-40"
                  style={{ backgroundColor: theme.accent, color: '#ffffff' }}
                  aria-label={snap.isPlaying ? 'Pause' : 'Play'}
                >
                  {snap.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  disabled={snap.sourceKind === 'none'}
                  onClick={() => musicEngine.advanceToNextChapter()}
                  className="kf-btn w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-40"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                  aria-label="Next track"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums" style={{ color: theme.subtext }}>
                <Volume2 className="w-4 h-4" style={{ color: theme.accent }} />
                <span>{Math.round(snap.effectiveVolume * 100)}%</span>
              </div>
            </div>

            {/* Play Modes */}
            <div className="grid grid-cols-4 gap-1.5">
              {modeButtons.map((m) => {
                const Icon = m.icon;
                const active = snap.playbackMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => musicEngine.setPlaybackMode(m.id)}
                    className="kf-btn px-2 py-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: active ? theme.accent : theme.btn_bg,
                      borderColor: active ? theme.accent : theme.border,
                      color: active ? '#ffffff' : theme.fg,
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {snap.sourceKind === 'none' && (
              <div
                className="rounded-xl border p-3.5 text-xs leading-relaxed"
                style={{ backgroundColor: theme.surface, borderColor: theme.border, color: theme.subtext }}
              >
                No MP3 found yet in <strong style={{ color: theme.fg }}>{activeFolderPath}</strong>.
                Click <strong>Attach Custom MP3</strong> above or place custom MP3 files in{' '}
                <strong style={{ color: theme.fg }}>lofi_cache/</strong> to populate <strong>My List</strong>.
              </div>
            )}

            {snap.errorMessage && (
              <div
                className="rounded-xl border px-3 py-2 text-xs font-medium"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.red }}
              >
                {snap.errorMessage}
              </div>
            )}

            {/* Source & chapter controls */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1 text-xs">
              <div className="flex items-center gap-2 ml-auto">
                {(localMeta[snap.playlist.id] ||
                  (snap.playlist.id === MY_LIST_PLAYLIST.id && snap.myListUploadedCount > 0)) && (
                  <button
                    type="button"
                    onClick={handleClearCustomAudio}
                    className="kf-btn inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                    style={{ backgroundColor: theme.btn_bg, color: theme.red }}
                  >
                    <Trash2 className="w-3 h-3" />
                    {snap.playlist.id === MY_LIST_PLAYLIST.id ? 'Clear Uploaded' : 'Restore lofi_cache'}
                  </button>
                )}
                {!isMultiTrackSource && (
                  <button
                    type="button"
                    onClick={() => setShowChaptersEditor((s) => !s)}
                    className="kf-btn text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer"
                    style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                  >
                    {showChaptersEditor ? 'Close Editor' : 'Edit Timestamps'}
                  </button>
                )}
              </div>
            </div>

            {showChaptersEditor && !isMultiTrackSource && (
              <div className="space-y-2 pt-2 border-t" style={{ borderColor: theme.border }}>
                <div className="text-[11px] font-semibold" style={{ color: theme.subtext }}>
                  Paste chapter timestamps (one per line, e.g. <code>02:48 Track Name</code>):
                </div>
                <textarea
                  rows={5}
                  value={chaptersDraft}
                  onChange={(e) => setChaptersDraft(e.target.value)}
                  placeholder={'00:00 Intro Track\n02:48 Next Track'}
                  className="w-full rounded-xl border p-2.5 text-xs font-mono outline-none"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCustomChapters}
                    className="kf-btn text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                    style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
                  >
                    Save Chapters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChaptersDraft('');
                      onUpdateProfile((prev) => {
                        const copy = { ...prev.playlist_custom_chapters };
                        delete copy[snap.playlist.id];
                        return { ...prev, playlist_custom_chapters: copy };
                      });
                      setShowChaptersEditor(false);
                      onToast('Restored default playlist chapters.', 'accent');
                    }}
                    className="kf-btn text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer"
                    style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
                  >
                    Reset Default
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Clickable Song / Chapter Tracklist */}
        <div
          className="lg:col-span-7 rounded-2xl border p-5 flex flex-col max-h-[600px]"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b" style={{ borderColor: theme.border }}>
            <div>
              <h3 className="text-base font-bold" style={{ color: theme.fg }}>
                {snap.playlist.name} — Tracklist
              </h3>
              <div className="text-xs tabular-nums" style={{ color: theme.subtext }}>
                {snap.sourceKind === 'none'
                  ? `Waiting for MP3 files inside ${activeFolderPath}`
                  : `Click any song to jump straight to that track (${snap.chapters.length} ${snap.chapters.length === 1 ? 'track' : 'tracks'})`}
              </div>
            </div>
            <span className="text-xs font-semibold tabular-nums" style={{ color: theme.accent }}>
              Track {snap.chapters.length > 0 ? snap.chapterIndex + 1 : 0} / {snap.chapters.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-1.5">
            {snap.chapters.map((chap, idx) => {
              const isCurr = idx === snap.chapterIndex && snap.sourceKind !== 'none';
              const rightLabel = !chap.playable
                ? snap.sourceKind === 'none'
                  ? 'Missing MP3'
                  : 'Past EOF'
                : snap.sourceKind === 'local_multi'
                  ? formatClock(chap.endSec)
                  : snap.sourceKind === 'server_multi'
                    ? isCurr && snap.durationSec > 1
                      ? formatClock(snap.durationSec)
                      : `MP3 #${idx + 1}`
                    : formatClock(chap.startSec);

              return (
                <button
                  key={`${chap.index}-${chap.title}`}
                  type="button"
                  disabled={!chap.playable}
                  onClick={() => musicEngine.playChapter(idx)}
                  className="kf-btn w-full text-left px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: isCurr ? theme.btn_active : theme.btn_bg,
                    borderColor: isCurr ? theme.accent : theme.border,
                    color: isCurr ? theme.accent : theme.fg,
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: chap.color || theme.accent }}
                    />
                    <span className="font-semibold truncate">
                      {isCurr && snap.isPlaying ? '▶ ' : ''}
                      {chap.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium tabular-nums shrink-0" style={{ color: theme.subtext }}>
                    {rightLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
