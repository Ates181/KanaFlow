import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Minimize2, Minus, Sparkles, X } from 'lucide-react';
import brushIconImg from './assets/images/kanaflow_brush_icon.png';
import {
  APP_VERSION,
  THEMES,
  getDailyKotowaza,
  getJapaneseTimeGreeting,
} from './constants/themes';
import { N5_VOCABULARY } from './data';
import { playSoftSound, type SoundKind } from './utils/audio';
import { musicEngine } from './utils/musicEngine';
import { loadProfile, resetStoredProfile, saveProfile } from './utils/profile';
import { useOnlineStatus } from './utils/useOnlineStatus';
import { AnalyticsView } from './components/AnalyticsView';
import { DashboardTabs } from './components/DashboardTabs';
import { GrammarLessonView, GrammarQuizView } from './components/GrammarViews';
import { Header } from './components/Header';
import { KanaLessonView } from './components/KanaLessonView';
import { KanaSpeedDrillView } from './components/KanaSpeedDrillView';
import { KanjiDrillView, KanjiLessonView } from './components/KanjiViews';
import { MixedDrillView, type MixedPoolItem } from './components/MixedDrillView';
import {
  ConjugationDrillView,
  CountersModuleView,
  JukugoPracticeView,
  MockExamView,
} from './components/N5PlusViews';
import { ContextQuizView, PassageView, ReadingCardsView } from './components/ReadingViews';
import { TypingPracticeView } from './components/TypingPracticeView';
import { UpdateModal, type VersionStatusInfo } from './components/UpdateModal';
import { VinylPlayerDrawer } from './components/VinylPlayerDrawer';
import { VocabPracticeView } from './components/VocabPracticeView';
import { WelcomeScreen } from './components/WelcomeScreen';
import type { DashboardTab, ThemeKey, TypingMode, UserProfile } from './types';

type ActiveScreen =
  | { type: 'dashboard' }
  | { type: 'kana_lesson'; stageIdx: number }
  | { type: 'kana_drill'; stageIdx: number }
  | { type: 'vocab'; filter: 'hiragana' | 'katakana' | 'all' }
  | { type: 'grammar_lesson'; stageIdx: number }
  | { type: 'grammar_quiz' }
  | { type: 'kanji_lesson'; stageIdx: number }
  | { type: 'kanji_drill'; stageIdx: number }
  | { type: 'reading_cards'; mode: 'sentences' | 'dialogues' }
  | { type: 'context_quiz' }
  | { type: 'passages' }
  | { type: 'conjugation' }
  | { type: 'counters' }
  | { type: 'jukugo' }
  | { type: 'mock_exam' }
  | { type: 'mixed_drill'; pool: MixedPoolItem[] }
  | { type: 'typing'; mode: TypingMode; retryMissedOnly?: boolean }
  | { type: 'analytics' };

interface ToastState {
  message: string;
  colorKey: 'red' | 'green' | 'yellow' | 'accent';
}

declare global {
  interface Window {
    kanaflowDesktop?: {
      minimize: () => void;
      quit: () => void;
      setFullscreen?: (flag: boolean) => void;
      getFullscreen?: () => Promise<boolean>;
      onFullscreenChange?: (cb: (flag: boolean) => void) => () => void;
      setTitleBarTheme?: (palette: { bg: string; fg: string }) => void;
      onRequestExit?: (cb: () => void) => () => void;
    };
  }
}

const SPLASH_ASSET_FILES = [
  'kanaflow_core.wasm',
  'hiragana_46_charts.json',
  'katakana_46_charts.json',
  'vocab_jlpt_n5_600.db',
  'kanji_curriculum_110.json',
  'grammar_patterns_n5.json',
  'dokkai_reading_passages.json',
  'audio_feedback_sfx.bin',
  'lofi_cache_scanner.node',
  'study_profile.json',
];

export function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [splashProgress, setSplashProgress] = useState(0);
  const [splashFile, setSplashFile] = useState(SPLASH_ASSET_FILES[0]);
  const [activeTab, setActiveTab] = useState<DashboardTab>('lessons');
  const [screen, setScreen] = useState<ActiveScreen>({ type: 'dashboard' });
  const isOnline = useOnlineStatus();

  const [hardMode, setHardMode] = useState(false);
  const [reverseMode, setReverseMode] = useState(false);
  const [vocabReverse, setVocabReverse] = useState(false);
  const [mixIncHira, setMixIncHira] = useState(true);
  const [mixIncKata, setMixIncKata] = useState(true);
  const [mixIncKanji, setMixIncKanji] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [appClosed, setAppClosed] = useState(false);
  const [updaterOpen, setUpdaterOpen] = useState(false);
  const [proverbOffset, setProverbOffset] = useState(0);
  const [versionInfo, setVersionInfo] = useState<VersionStatusInfo>({
    status: 'checking',
    localVersion: APP_VERSION,
    remoteVersion: APP_VERSION,
  });
  const [toast, setToast] = useState<ToastState | null>(null);

  const theme = THEMES[profile.theme] ?? THEMES.washi;
  const greeting = useMemo(() => getJapaneseTimeGreeting(), []);
  const dailyProverb = useMemo(() => getDailyKotowaza(new Date(), proverbOffset), [proverbOffset]);

  const updateProfile = useCallback((updater: (prev: UserProfile) => UserProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      saveProfile(next);
      return next;
    });
  }, []);

  const showToast = useCallback(
    (message: string, colorKey: 'red' | 'green' | 'yellow' | 'accent' = 'green') => {
      setToast({ message, colorKey });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Track Fullscreen state cleanly (native Electron IPC when in desktop window, else DOM Fullscreen API)
  useEffect(() => {
    void window.kanaflowDesktop?.getFullscreen?.().then((flag) => {
      setIsFullscreen(Boolean(flag));
    });
    const desktopUnsub = window.kanaflowDesktop?.onFullscreenChange?.((flag) => {
      setIsFullscreen(Boolean(flag));
    });
    const onFsChange = () => {
      if (!window.kanaflowDesktop) {
        setIsFullscreen(Boolean(document.fullscreenElement));
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    const exitUnsub = window.kanaflowDesktop?.onRequestExit?.(() => {
      setExitModalOpen(true);
    });
    return () => {
      desktopUnsub?.();
      exitUnsub?.();
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  // Keep native Electron window title bar color synced with active theme (and splash/welcome background)
  useEffect(() => {
    const barBg = showSplash || !profile.username ? theme.bg : theme.card;
    window.kanaflowDesktop?.setTitleBarTheme?.({
      bg: barBg,
      fg: theme.fg,
    });
  }, [showSplash, profile.username, theme.bg, theme.card, theme.fg]);

  const toggleFullscreen = useCallback(async () => {
    if (window.kanaflowDesktop?.setFullscreen) {
      const next = !isFullscreen;
      window.kanaflowDesktop.setFullscreen(next);
      setIsFullscreen(next);
      return;
    }
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen is restricted by the current browser frame.', 'yellow');
    }
  }, [isFullscreen, showToast]);

  const minimizeWindow = useCallback(async () => {
    if (window.kanaflowDesktop) {
      window.kanaflowDesktop.minimize();
      return;
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    window.blur();
    showToast('Returned to windowed tab mode.', 'accent');
  }, [showToast]);

  const quitApplication = useCallback(async () => {
    musicEngine.stop();
    if (window.kanaflowDesktop) {
      setExitModalOpen(false);
      window.kanaflowDesktop.quit();
      return;
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    setExitModalOpen(false);
    window.close();
    setAppClosed(true);
  }, []);

  const checkVersionStatus = useCallback(
    async (notifyOnResult = false) => {
      setVersionInfo((prev) => ({ ...prev, status: 'checking' }));
      try {
        const res = await fetch('/api/version/status', { cache: 'no-store' });
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('offline');
        }
        const data = (await res.json()) as VersionStatusInfo;
        setVersionInfo(data);
        if (notifyOnResult) {
          if (data.status === 'update_available') {
            showToast(`New version available: ${data.remoteVersion}`, 'yellow');
          } else if (data.status === 'up_to_date') {
            showToast(`KanaFlow ${data.localVersion} is up to date ✓`, 'green');
          } else if (data.status === 'not_found') {
            showToast('GitHub connected — version.txt has not been uploaded to Ates181/KanaFlow yet.', 'accent');
          } else {
            showToast('Offline — version check skipped.', 'accent');
          }
        }
      } catch {
        setVersionInfo({
          status: 'offline',
          localVersion: APP_VERSION,
          remoteVersion: APP_VERSION,
        });
        if (notifyOnResult) {
          showToast('Could not reach GitHub — running offline.', 'accent');
        }
      }
    },
    [showToast]
  );

  // Auto-scan root lofi_cache & start saved playlist + check GitHub version non-blocking on mount
  useEffect(() => {
    const initialId = profile.active_playlist_id || 'builtin_rain';
    void musicEngine.initAndSelect(initialId, true);
    void checkVersionStatus(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Notify offline music engine whether user is in a study screen or menu/analytics
  useEffect(() => {
    const inStudy = screen.type !== 'dashboard' && screen.type !== 'analytics';
    musicEngine.setStudyContext(inStudy);
  }, [screen.type]);

  // Realistic ~2.5s startup loader with organic stutters, 0.4s "Loading Completed" pause, and smooth fade-out
  useEffect(() => {
    const timers: number[] = [];
    const totalLoadMs = 2500;
    const stallCheckpoints = [
      22 + Math.floor(Math.random() * 10),
      52 + Math.floor(Math.random() * 12),
      79 + Math.floor(Math.random() * 9),
    ];

    const steps: { delay: number; progress: number }[] = [];
    let progressCursor = 0;
    const rawWeights: number[] = [];
    const stepCount = 18;

    for (let i = 0; i < stepCount; i += 1) {
      const targetApprox = ((i + 1) / stepCount) * 100;
      const isStall = stallCheckpoints.some((cp) => Math.abs(targetApprox - cp) < 5.5);
      rawWeights.push(isStall ? 2.4 + Math.random() * 1.4 : 0.65 + Math.random() * 0.75);
    }
    const weightSum = rawWeights.reduce((a, b) => a + b, 0);

    for (let i = 0; i < stepCount; i += 1) {
      const delay = Math.max(40, Math.round((rawWeights[i] / weightSum) * totalLoadMs));
      if (i === stepCount - 1) {
        progressCursor = 100;
      } else {
        const isStall = rawWeights[i] > 2.0;
        const delta = isStall ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 8) + 4;
        progressCursor = Math.min(97, progressCursor + delta);
      }
      steps.push({ delay, progress: progressCursor });
    }

    let elapsed = 0;
    steps.forEach((step, idx) => {
      elapsed += step.delay;
      const t = window.setTimeout(() => {
        setSplashProgress(step.progress);
        const fileIdx = Math.min(
          SPLASH_ASSET_FILES.length - 1,
          Math.floor((step.progress / 100) * SPLASH_ASSET_FILES.length)
        );
        setSplashFile(SPLASH_ASSET_FILES[fileIdx]);

        if (idx === steps.length - 1) {
          const holdTimer = window.setTimeout(() => {
            setSplashFading(true);
            const hideTimer = window.setTimeout(() => {
              setShowSplash(false);
            }, 520);
            timers.push(hideTimer);
          }, 400);
          timers.push(holdTimer);
        }
      }, elapsed);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handlePlaySound = useCallback(
    (kind: SoundKind) => {
      playSoftSound(kind, profile.sound);
    },
    [profile.sound]
  );

  const goDashboard = useCallback(() => {
    handlePlaySound('click');
    setScreen({ type: 'dashboard' });
  }, [handlePlaySound]);

  // Escape returns to dashboard from study screens
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && screen.type !== 'dashboard') {
        goDashboard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen.type, goDashboard]);

  const splashOverlay = showSplash ? (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-6 transition-opacity duration-500 ease-out ${
        splashFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ backgroundColor: theme.bg }}
      aria-live="polite"
    >
      <div
        className="kf-view-enter rounded-2xl px-9 py-9 text-center border max-w-md w-full shadow-lg"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="w-16 h-16 rounded-2xl bg-[#fbf7ef] border border-black/10 flex items-center justify-center p-2 mx-auto mb-3.5 shadow-xs">
          <img src={brushIconImg} alt="KanaFlow Emblem" className="w-full h-full object-contain" />
        </div>
        <div className="text-2xl font-bold" style={{ color: theme.fg }}>
          KanaFlow {APP_VERSION}
        </div>
        <div className="text-xs mt-1 mb-6" style={{ color: theme.subtext }}>
          Offline JLPT N5 Study Studio · 110 Kanji · {N5_VOCABULARY.length} Words
        </div>

        <div
          className="w-full h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: theme.btn_bg }}
        >
          <div
            className="h-full rounded-full transition-all duration-150 ease-out"
            style={{
              width: `${splashProgress}%`,
              backgroundColor: splashProgress >= 100 ? theme.green : theme.accent,
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-3 mt-2.5 text-[11px] tabular-nums">
          <span
            className="truncate font-mono inline-flex items-center gap-1.5"
            style={{ color: splashProgress >= 100 ? theme.green : theme.subtext }}
          >
            {splashProgress >= 100 ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="font-sans font-semibold">Loading Completed</span>
              </>
            ) : (
              <span>Loading {splashFile}...</span>
            )}
          </span>
          <span
            className="font-semibold shrink-0"
            style={{ color: splashProgress >= 100 ? theme.green : theme.subtext }}
          >
            {splashProgress}%
          </span>
        </div>
      </div>
    </div>
  ) : null;

  const exitConfirmModal = exitModalOpen ? (
    <div className="fixed inset-0 z-[120] bg-black/45 flex items-center justify-center p-4">
      <div
        className="kf-view-enter rounded-2xl border p-6 max-w-sm w-full shadow-2xl space-y-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.fg }}
      >
        <div className="text-base font-bold">Exit KanaFlow?</div>
        <p className="text-xs leading-relaxed" style={{ color: theme.subtext }}>
          Your learned progress is saved locally. Close KanaFlow now?
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => void quitApplication()}
            className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.red, color: '#ffffff' }}
          >
            Exit App
          </button>
          <button
            type="button"
            onClick={() => setExitModalOpen(false)}
            className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (appClosed) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: theme.bg, color: theme.fg }}
      >
        <div
          className="kf-view-enter rounded-2xl border p-8 max-w-md w-full text-center space-y-4 shadow-lg"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#fbf7ef] border border-black/10 flex items-center justify-center p-1.5 mx-auto">
            <img src={brushIconImg} alt="KanaFlow Emblem" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-lg font-bold">KanaFlow Session Ended</h2>
          <p className="text-xs leading-relaxed" style={{ color: theme.subtext }}>
            Your study progress is safely saved locally. You can close this browser tab now or reopen KanaFlow below.
          </p>
          <button
            type="button"
            onClick={() => {
              setAppClosed(false);
              setScreen({ type: 'dashboard' });
            }}
            className="kf-btn text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            Reopen KanaFlow
          </button>
        </div>
        {splashOverlay}
      </div>
    );
  }

  if (!profile.username) {
    return (
      <>
        {splashOverlay}
        <WelcomeScreen
          theme={theme}
          onToast={showToast}
          onComplete={(username, unlockedStages, learnedChars) => {
            handlePlaySound('correct');
            updateProfile((prev) => ({
              ...prev,
              username,
              unlocked_stages: unlockedStages,
              learned_chars: learnedChars,
            }));
          }}
        />
        {toast && (
          <div
            className="kf-view-enter fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg z-50"
            style={{
              backgroundColor: theme.card,
              color: theme[toast.colorKey],
              border: `1px solid ${theme[toast.colorKey]}`,
            }}
          >
            {toast.message}
          </div>
        )}
        {exitConfirmModal}
      </>
    );
  }

  const tabs: { key: DashboardTab; label: string }[] = [
    { key: 'lessons', label: 'Kana (10)' },
    { key: 'words', label: `Vocab (${N5_VOCABULARY.length})` },
    { key: 'grammar', label: 'Grammar (N5)' },
    { key: 'kanji', label: 'Kanji (110)' },
    { key: 'reading', label: 'Reading & Dokkai' },
    { key: 'n5plus', label: 'N5 Plus & Exam' },
    { key: 'mixed', label: 'Speed Drill' },
    { key: 'typing', label: 'Typing' },
    { key: 'music', label: 'Music & Playlists' },
    { key: 'guide', label: 'Study Guide' },
    { key: 'settings', label: 'Settings' },
  ];

  const getUnlockedWords = (filter: 'hiragana' | 'katakana' | 'all') => {
    const unlocked = profile.unlocked_stages;
    if (filter === 'all') {
      return N5_VOCABULARY.filter((w) => unlocked.includes(w.req_stage));
    }
    return N5_VOCABULARY.filter((w) => unlocked.includes(w.req_stage) && w.type === filter);
  };

  return (
    <div
      className="min-h-screen flex flex-col pb-16"
      style={{ backgroundColor: theme.bg, color: theme.fg }}
    >
      <Header
        profile={profile}
        theme={theme}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onBack={screen.type !== 'dashboard' ? goDashboard : undefined}
      />

      {/* Two-Stage Soft Animated Fullscreen Corner Controls */}
      {isFullscreen && (
        <div className="kf-fs-hit-zone">
          <div
            className="kf-fs-bar rounded-xl border px-1.5 py-1 shadow-md"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <div className="kf-fs-primary">
              {screen.type !== 'dashboard' && (
                <button
                  type="button"
                  onClick={goDashboard}
                  title="Back to Menu"
                  aria-label="Back to Menu"
                  className="kf-btn h-7 px-2.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: theme.btn_bg, color: theme.fg }}
                >
                  <ArrowLeft className="w-3 h-3" />
                  Menu
                </button>
              )}
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                title="Exit Fullscreen"
                aria-label="Exit Fullscreen"
                className="kf-btn w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: theme.btn_bg, color: theme.fg }}
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="kf-fs-extra">
              <button
                type="button"
                onClick={() => void minimizeWindow()}
                title="Minimize to Window / Tab"
                aria-label="Minimize to Window / Tab"
                className="kf-fs-drop-btn w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer shrink-0 hover:brightness-95"
                style={{ backgroundColor: theme.btn_bg, color: theme.fg }}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setExitModalOpen(true)}
                title="Exit KanaFlow"
                aria-label="Exit KanaFlow"
                className="kf-fs-drop-btn kf-fs-drop-btn-second w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer shrink-0 hover:brightness-95"
                style={{ backgroundColor: theme.btn_bg, color: theme.red }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {!isOnline && (
        <div
          className="w-full text-center py-1.5 px-4 text-xs font-semibold border-b"
          style={{ backgroundColor: theme.surface, borderColor: theme.border, color: theme.green }}
        >
          Offline Mode Active — all lessons, quizzes, and lofi music work without internet.
        </div>
      )}

      {screen.type === 'dashboard' && (
        <main className="max-w-5xl w-full mx-auto px-6 py-5 flex-1">
          {/* Warm Japanese Time Greeting & Daily Kotowaza Proverb */}
          <div
            className="kf-view-enter rounded-2xl border px-5 py-3.5 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <div className="text-sm font-bold" style={{ color: theme.fg }}>
                  {greeting.jp}、{profile.username}さん
                </div>
                {versionInfo.status === 'update_available' ? (
                  <button
                    type="button"
                    onClick={() => setUpdaterOpen(true)}
                    className="text-[11px] font-semibold underline underline-offset-2 cursor-pointer tabular-nums"
                    style={{ color: theme.yellow }}
                  >
                    Update available: {versionInfo.remoteVersion} · Download
                  </button>
                ) : (
                  <span
                    className="text-[11px] font-medium tabular-nums"
                    style={{
                      color:
                        versionInfo.status === 'up_to_date' ? theme.green : theme.subtext,
                    }}
                  >
                    {versionInfo.status === 'checking' && `${versionInfo.localVersion} · Checking version...`}
                    {versionInfo.status === 'up_to_date' && `${versionInfo.localVersion} · Up to date ✓`}
                    {versionInfo.status === 'not_found' && `${versionInfo.localVersion} · Ready (No GitHub release yet)`}
                    {versionInfo.status === 'offline' && `${versionInfo.localVersion} · Offline`}
                  </span>
                )}
              </div>
              <div className="text-xs mt-0.5" style={{ color: theme.subtext }}>
                {greeting.romaji} · {greeting.en} — Ready for gentle, focused JLPT N5 practice.
              </div>
            </div>

            <div
              className="flex items-start justify-between gap-2.5 md:max-w-md md:text-right border-t md:border-t-0 md:border-l pt-2.5 md:pt-0 md:pl-4"
              style={{ borderColor: theme.border }}
            >
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5 md:hidden" style={{ color: theme.accent }} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold truncate" style={{ color: theme.accent }}>
                  {dailyProverb.jp} ({dailyProverb.reading})
                </div>
                <div className="text-[11px] leading-snug" style={{ color: theme.subtext }}>
                  “{dailyProverb.meaning}” — {dailyProverb.note}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProverbOffset((o) => o + 1)}
                title="Next Japanese proverb"
                aria-label="Next Japanese proverb"
                className="kf-btn w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 cursor-pointer"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.subtext }}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <nav className="flex flex-wrap gap-2 mb-5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    handlePlaySound('click');
                    setActiveTab(tab.key);
                  }}
                  className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: isActive ? theme.accent : theme.card,
                    borderColor: isActive ? theme.accent : theme.border,
                    color: isActive ? '#ffffff' : theme.subtext,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <DashboardTabs
            activeTab={activeTab}
            profile={profile}
            theme={theme}
            hardMode={hardMode}
            reverseMode={reverseMode}
            vocabReverse={vocabReverse}
            mixIncHira={mixIncHira}
            mixIncKata={mixIncKata}
            mixIncKanji={mixIncKanji}
            onSetHardMode={(v) => {
              handlePlaySound('click');
              setHardMode(v);
            }}
            onSetReverseMode={(v) => {
              handlePlaySound('click');
              setReverseMode(v);
            }}
            onSetVocabReverse={(v) => {
              handlePlaySound('click');
              setVocabReverse(v);
            }}
            onSetMixIncHira={setMixIncHira}
            onSetMixIncKata={setMixIncKata}
            onSetMixIncKanji={setMixIncKanji}
            onManualUnlockStage={(idx) => {
              handlePlaySound('click');
              updateProfile((prev) => ({
                ...prev,
                unlocked_stages: Array.from(new Set([...prev.unlocked_stages, idx])).sort(
                  (a, b) => a - b
                ),
              }));
            }}
            onStartKanaLesson={(idx) => {
              handlePlaySound('click');
              setScreen({ type: 'kana_lesson', stageIdx: idx });
            }}
            onStartKanaDrill={(idx) => {
              handlePlaySound('click');
              setScreen({ type: 'kana_drill', stageIdx: idx });
            }}
            onStartVocab={(filter) => {
              const pool = getUnlockedWords(filter);
              if (pool.length < 4) {
                const msg =
                  filter === 'katakana'
                    ? 'Unlock Katakana stages first to practice Katakana words'
                    : 'Unlock more Kana stages to practice words';
                showToast(msg, 'yellow');
                return;
              }
              handlePlaySound('click');
              setScreen({ type: 'vocab', filter });
            }}
            onStartGrammarLesson={(idx) => {
              handlePlaySound('click');
              setScreen({ type: 'grammar_lesson', stageIdx: idx });
            }}
            onStartGrammarQuiz={() => {
              handlePlaySound('click');
              setScreen({ type: 'grammar_quiz' });
            }}
            onStartKanjiLesson={(idx) => {
              handlePlaySound('click');
              setScreen({ type: 'kanji_lesson', stageIdx: idx });
            }}
            onStartKanjiDrill={(idx) => {
              handlePlaySound('click');
              setScreen({ type: 'kanji_drill', stageIdx: idx });
            }}
            onStartReading={(mode) => {
              handlePlaySound('click');
              setScreen({ type: 'reading_cards', mode });
            }}
            onStartContextQuiz={() => {
              handlePlaySound('click');
              setScreen({ type: 'context_quiz' });
            }}
            onStartPassages={() => {
              handlePlaySound('click');
              setScreen({ type: 'passages' });
            }}
            onStartConjugation={() => {
              handlePlaySound('click');
              setScreen({ type: 'conjugation' });
            }}
            onStartCounters={() => {
              handlePlaySound('click');
              setScreen({ type: 'counters' });
            }}
            onStartJukugo={() => {
              handlePlaySound('click');
              setScreen({ type: 'jukugo' });
            }}
            onStartMockExam={() => {
              handlePlaySound('click');
              setScreen({ type: 'mock_exam' });
            }}
            onStartMixedDrill={(pool) => {
              handlePlaySound('click');
              setScreen({ type: 'mixed_drill', pool });
            }}
            onStartTyping={(mode, retryMissedOnly) => {
              handlePlaySound('click');
              setScreen({ type: 'typing', mode, retryMissedOnly });
            }}
            onSetTheme={(mode: ThemeKey) => {
              handlePlaySound('click');
              updateProfile((prev) => ({ ...prev, theme: mode }));
            }}
            onSetThreshold={(val) => {
              handlePlaySound('click');
              updateProfile((prev) => ({ ...prev, mastery_threshold: val }));
            }}
            onToggleSound={() => {
              updateProfile((prev) => ({ ...prev, sound: !prev.sound }));
            }}
            onUpdateMusicPrefs={(patch) => {
              updateProfile((prev) => ({ ...prev, ...patch }));
            }}
            onUpdateProfile={updateProfile}
            onUpdateUsername={(raw) => {
              const trimmed = raw.trim();
              if (!trimmed) {
                handlePlaySound('wrong');
                showToast('Username cannot be empty!', 'red');
                return;
              }
              handlePlaySound('correct');
              updateProfile((prev) => ({ ...prev, username: trimmed }));
              showToast('Username updated! ✓', 'green');
            }}
            onShowAnalytics={() => {
              handlePlaySound('click');
              setScreen({ type: 'analytics' });
            }}
            onResetProfile={() => {
              const fresh = resetStoredProfile();
              saveProfile(fresh);
              setProfile(fresh);
              setActiveTab('lessons');
              setScreen({ type: 'dashboard' });
            }}
            onToast={showToast}
            versionInfo={versionInfo}
            onCheckVersion={() => void checkVersionStatus(true)}
            onOpenUpdater={() => setUpdaterOpen(true)}
          />
        </main>
      )}

      {screen.type === 'kana_lesson' && (
        <KanaLessonView
          stageIdx={screen.stageIdx}
          profile={profile}
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onToast={showToast}
          onBack={goDashboard}
          onGoSpeedDrill={(idx) => setScreen({ type: 'kana_drill', stageIdx: idx })}
        />
      )}

      {screen.type === 'kana_drill' && (
        <KanaSpeedDrillView
          stageIdx={screen.stageIdx}
          profile={profile}
          theme={theme}
          hardMode={hardMode}
          reverseMode={reverseMode}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBackToMenu={goDashboard}
          onGoLesson={(idx) => setScreen({ type: 'kana_lesson', stageIdx: idx })}
          onToast={showToast}
        />
      )}

      {screen.type === 'vocab' && (
        <VocabPracticeView
          wordPool={getUnlockedWords(screen.filter)}
          reverseMode={vocabReverse}
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
        />
      )}

      {screen.type === 'grammar_lesson' && (
        <GrammarLessonView
          stageIdx={screen.stageIdx}
          profile={profile}
          theme={theme}
          onToggleFurigana={() => {
            handlePlaySound('click');
            updateProfile((prev) => ({ ...prev, furigana: !prev.furigana }));
          }}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onStartQuiz={() => setScreen({ type: 'grammar_quiz' })}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'grammar_quiz' && (
        <GrammarQuizView
          profile={profile}
          theme={theme}
          onToggleFurigana={() => {
            handlePlaySound('click');
            updateProfile((prev) => ({ ...prev, furigana: !prev.furigana }));
          }}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'kanji_lesson' && (
        <KanjiLessonView
          stageIdx={screen.stageIdx}
          profile={profile}
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onToast={showToast}
          onBack={goDashboard}
          onStartDrill={(idx) => setScreen({ type: 'kanji_drill', stageIdx: idx })}
        />
      )}

      {screen.type === 'kanji_drill' && (
        <KanjiDrillView
          stageIdx={screen.stageIdx}
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
        />
      )}

      {screen.type === 'reading_cards' && (
        <ReadingCardsView
          mode={screen.mode}
          profile={profile}
          theme={theme}
          onToggleFurigana={() => {
            handlePlaySound('click');
            updateProfile((prev) => ({ ...prev, furigana: !prev.furigana }));
          }}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'context_quiz' && (
        <ContextQuizView
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'passages' && (
        <PassageView
          profile={profile}
          theme={theme}
          onToggleFurigana={() => {
            handlePlaySound('click');
            updateProfile((prev) => ({ ...prev, furigana: !prev.furigana }));
          }}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'conjugation' && (
        <ConjugationDrillView
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'counters' && (
        <CountersModuleView
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'jukugo' && (
        <JukugoPracticeView
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'mock_exam' && (
        <MockExamView
          profile={profile}
          theme={theme}
          onToggleFurigana={() => {
            handlePlaySound('click');
            updateProfile((prev) => ({ ...prev, furigana: !prev.furigana }));
          }}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={goDashboard}
        />
      )}

      {screen.type === 'mixed_drill' && (
        <MixedDrillView
          pool={screen.pool}
          theme={theme}
          onPlaySound={handlePlaySound}
        />
      )}

      {screen.type === 'typing' && (
        <TypingPracticeView
          mode={screen.mode}
          retryMissedOnly={screen.retryMissedOnly}
          profile={profile}
          theme={theme}
          onUpdateProfile={updateProfile}
          onPlaySound={handlePlaySound}
          onBack={() => {
            setActiveTab('typing');
            goDashboard();
          }}
          onSwitchMode={(nextMode, retryMissedOnly) => {
            handlePlaySound('click');
            setScreen({ type: 'typing', mode: nextMode, retryMissedOnly });
          }}
        />
      )}

      {screen.type === 'analytics' && (
        <AnalyticsView
          theme={theme}
          history={profile.history}
          improvedChars={[]}
          onBack={goDashboard}
        />
      )}

      {/* Exit KanaFlow Confirmation Dialog */}
      {exitConfirmModal}

      {/* Live GitHub Update Modal */}
      <UpdateModal
        open={updaterOpen}
        theme={theme}
        versionInfo={versionInfo}
        onClose={() => setUpdaterOpen(false)}
        onUpdated={() => void checkVersionStatus(false)}
      />

      {/* Floating Offline Lofi Mini-Player */}
      <VinylPlayerDrawer
        profile={profile}
        theme={theme}
        onUpdateProfile={updateProfile}
        onOpenMusicLounge={() => {
          setScreen({ type: 'dashboard' });
          setActiveTab('music');
        }}
        onToast={showToast}
      />

      {toast && (
        <div
          className="kf-view-enter fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg z-50"
          style={{
            backgroundColor: theme.card,
            color: theme[toast.colorKey],
            border: `1px solid ${theme[toast.colorKey]}`,
          }}
        >
          {toast.message}
        </div>
      )}
      {splashOverlay}
    </div>
  );
}

export default App;
