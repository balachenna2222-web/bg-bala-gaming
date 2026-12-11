import React, { Component, ErrorInfo, ReactNode, useCallback, useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Home,
  Maximize2,
  Minimize2,
  Music,
  Search,
  Settings as SettingsIcon,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { GameInstructionsModal } from './components/GameInstructionsModal';
import { GameShell } from './components/GameShell';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SplashScreen } from './components/SplashScreen';
import { getLevelInfo } from './data/achievements';
import { CarRacingGame } from './games/CarRacingGame';
import { CricketBattingGame } from './games/CricketBattingGame';
import { MemoryCardsGame } from './games/MemoryCardsGame';
import { SnakeGame } from './games/SnakeGame';
import { TicTacToeGame } from './games/TicTacToeGame';
import { getThreeDModule } from './games/three/registry';
import { soundEngine } from './services/audio';
import {
  getDesktopFullscreenState,
  isCurrentlyFullscreen,
  subscribeFullscreenChange,
  syncDesktopWindowIcon,
  toggleFullscreen,
} from './services/platform';
import {
  loadProfile,
  loadSettings,
  recordGameSession,
  resetAllLocalProgress,
  saveProfile,
  saveSettings,
} from './services/storage';
import {
  AchievementDefinition,
  AppSettings,
  GameCategoryId,
  GameCompletionPayload,
  GameDefinition,
  NavSection,
  PlayerProfile,
} from './types/gaming';
import { CategoriesView } from './views/CategoriesView';
import { DashboardView } from './views/DashboardView';
import { LeaderboardView } from './views/LeaderboardView';
import { ProfileView } from './views/ProfileView';
import { SettingsView } from './views/SettingsView';
import { ThreeDZoneView } from './views/ThreeDZoneView';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('BG Gaming runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07090F] text-white flex flex-col items-center justify-center p-6 text-center">
          <h1 className="font-display text-2xl font-bold">BG – BALA GAMING</h1>
          <p className="mt-2 text-sm text-slate-400">
            Something unexpected occurred in the game view.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            Return to Gaming Hub
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [selectedCategory, setSelectedCategory] = useState<GameCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);
  const [inspectGame, setInspectGame] = useState<GameDefinition | null>(null);

  // Active Arena State
  const [liveScore, setLiveScore] = useState(0);
  const [liveStatus, setLiveStatus] = useState<string>('');
  const [isPaused, setIsPaused] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(isCurrentlyFullscreen());
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [completionModal, setCompletionModal] = useState<{
    open: boolean;
    score: number;
    outcomeTitle: string;
    outcomeSubtitle: string;
    xpEarned: number;
    isNewHighScore: boolean;
    newlyUnlocked: AchievementDefinition[];
  }>({
    open: false,
    score: 0,
    outcomeTitle: 'Match Complete',
    outcomeSubtitle: '',
    xpEarned: 0,
    isNewHighScore: false,
    newlyUnlocked: [],
  });

  // Sync audio settings
  useEffect(() => {
    soundEngine.configure({
      sfxEnabled: settings.sfxEnabled,
      musicEnabled: settings.musicEnabled,
      volume: settings.volume,
    });
  }, [settings.sfxEnabled, settings.musicEnabled, settings.volume]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlock = () => soundEngine.unlockAndSyncMusic();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Sync dark/light theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'platinum-light') {
      root.classList.remove('dark');
      document.body.className =
        'bg-[#F4F6FB] text-slate-900 antialiased selection:bg-sky-500/30';
    } else {
      root.classList.add('dark');
      const bgClass =
        settings.theme === 'cyber-amethyst' ? 'bg-[#090614]' : 'bg-[#07090F]';
      document.body.className = `${bgClass} text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-200`;
    }
  }, [settings.theme]);

  // Detect touch support, fullscreen changes, F11 shortcut, and sync saved custom logo to desktop icon
  useEffect(() => {
    const hasTouch =
      'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024;
    setIsTouchDevice(hasTouch);

    void getDesktopFullscreenState().then(setIsFullscreen);
    const unsubFs = subscribeFullscreenChange(setIsFullscreen);

    if (profile.customLogoDataUrl) {
      void syncDesktopWindowIcon(profile.customLogoDataUrl);
    }

    const onF11 = (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        e.preventDefault();
        void toggleFullscreen().then(setIsFullscreen);
      }
    };
    window.addEventListener('keydown', onF11);

    return () => {
      unsubFs();
      window.removeEventListener('keydown', onF11);
    };
  }, []);

  const showTouchControls =
    settings.touchControlsMode === 'always' ||
    (settings.touchControlsMode === 'auto' && isTouchDevice);

  const handleUpdateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleUpdateNickname = useCallback((nickname: string) => {
    setProfile((prev) => {
      const next = { ...prev, nickname };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleUpdateAvatarColor = useCallback((avatarColor: string) => {
    setProfile((prev) => {
      const next = { ...prev, avatarColor };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleNavigate = useCallback(
    (section: NavSection, categoryFilter?: GameCategoryId) => {
      soundEngine.play('click');
      setActiveGame(null);
      setActiveNav(section);
      if (categoryFilter) {
        setSelectedCategory(categoryFilter);
      } else if (section === 'categories' && !categoryFilter) {
        setSelectedCategory('all');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleLaunchGame = useCallback((game: GameDefinition) => {
    soundEngine.play('click');
    setActiveGame(game);
    setLiveScore(0);
    setLiveStatus(game.subtitle);
    setIsPaused(false);
    setResetSignal((n) => n + 1);
    setCompletionModal((prev) => ({ ...prev, open: false }));

    // Record immediately in recentlyPlayed
    setProfile((prev) => {
      const filtered = prev.recentlyPlayed.filter((id) => id !== game.id);
      const next: PlayerProfile = {
        ...prev,
        recentlyPlayed: [game.id, ...filtered].slice(0, 6),
      };
      saveProfile(next);
      return next;
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScoreChange = useCallback((score: number, statusText?: string) => {
    setLiveScore(score);
    if (statusText !== undefined) setLiveStatus(statusText);
  }, []);

  const handleGameComplete = useCallback(
    (payload: GameCompletionPayload) => {
      setProfile((prev) => {
        const result = recordGameSession(prev, payload);
        const outcomeTitle =
          payload.outcome === 'win'
            ? 'Victory!'
            : payload.outcome === 'draw'
              ? 'Tactical Draw'
              : 'Run Complete';
        const outcomeSubtitle = `${payload.mode} · Duration ${payload.durationSec}s`;

        setCompletionModal({
          open: true,
          score: payload.score,
          outcomeTitle,
          outcomeSubtitle,
          xpEarned: result.xpEarned,
          isNewHighScore: result.isNewHighScore,
          newlyUnlocked: result.newlyUnlocked,
        });
        return result.updatedProfile;
      });
    },
    []
  );

  const handleRestartActiveGame = useCallback(() => {
    soundEngine.play('click');
    setIsPaused(false);
    setLiveScore(0);
    setCompletionModal((prev) => ({ ...prev, open: false }));
    setResetSignal((n) => n + 1);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const next = await toggleFullscreen();
    setIsFullscreen(next);
  }, []);

  // Global Pause shortcut while inside a game
  useEffect(() => {
    if (!activeGame) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'p' || e.key === 'P') && activeGame.id !== 'tic-tac-toe') {
        if (!completionModal.open) {
          setIsPaused((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGame, completionModal.open]);

  const { level } = getLevelInfo(profile.xp);

  const navItems: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'categories', label: 'Categories', icon: Grid },
    { id: 'three-d', label: '3D Arena', icon: Box },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const renderActiveGameCanvas = () => {
    if (!activeGame) return null;

    if (activeGame.is3D) {
      const mod = getThreeDModule(activeGame.id);
      if (mod) {
        const ThreeComponent = mod.component;
        return (
          <ThreeComponent
            isPaused={isPaused}
            resetSignal={resetSignal}
            showTouchControls={showTouchControls}
            onScoreChange={handleScoreChange}
            onComplete={handleGameComplete}
          />
        );
      }
    }

    switch (activeGame.id) {
      case 'car-racing':
        return (
          <CarRacingGame
            isPaused={isPaused}
            resetSignal={resetSignal}
            showTouchControls={showTouchControls}
            onScoreChange={handleScoreChange}
            onComplete={handleGameComplete}
          />
        );
      case 'cricket-batting':
        return (
          <CricketBattingGame
            isPaused={isPaused}
            resetSignal={resetSignal}
            showTouchControls={showTouchControls}
            onScoreChange={handleScoreChange}
            onComplete={handleGameComplete}
          />
        );
      case 'tic-tac-toe':
        return (
          <TicTacToeGame
            resetSignal={resetSignal}
            onScoreChange={handleScoreChange}
            onComplete={handleGameComplete}
          />
        );
      case 'memory-cards':
        return (
          <MemoryCardsGame
            isPaused={isPaused}
            resetSignal={resetSignal}
            onScoreChange={handleScoreChange}
            onComplete={handleGameComplete}
          />
        );
      case 'snake':
        return (
          <SnakeGame
            isPaused={isPaused}
            resetSignal={resetSignal}
            showTouchControls={showTouchControls}
            onScoreChange={handleScoreChange}
            onComplete={handleGameComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {showSplash && (
        <SplashScreen
          customLogoUrl={profile.customLogoDataUrl}
          onComplete={() => setShowSplash(false)}
        />
      )}

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 bg-white dark:bg-[#0B0F1A] border-r border-slate-200 dark:border-slate-800/90">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-3 text-left w-full cursor-pointer"
          >
            <BrandLogo customLogoUrl={profile.customLogoDataUrl} size="md" />
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                BG – BALA GAMING
              </div>
              <div className="text-[10px] font-semibold tracking-[0.16em] text-amber-500">
                PLAY • EXPLORE • ENJOY
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = !activeGame && activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-400/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
          <PWAInstallButton />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({ musicEnabled: !settings.musicEnabled })
              }
              className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                settings.musicEnabled
                  ? 'bg-purple-500/15 border-purple-400/40 text-purple-400'
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>{settings.musicEnabled ? 'Music On' : 'Music Off'}</span>
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Toggle fullscreen"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-400/50 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Bar (Hidden when inside active GameShell to maximize play viewport) */}
        {!activeGame && (
          <header className="sticky top-0 z-20 h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-white/95 dark:bg-[#07090F]/95 border-b border-slate-200 dark:border-slate-800/90">
            {/* Mobile Brand */}
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="flex lg:hidden items-center gap-2.5 shrink-0 cursor-pointer"
            >
              <BrandLogo customLogoUrl={profile.customLogoDataUrl} size="sm" />
              <span className="font-display text-sm font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                BG GAMING
              </span>
            </button>

            {/* Search Games Input */}
            <div className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeNav !== 'home' && e.target.value.trim()) {
                    setActiveNav('home');
                  }
                }}
                placeholder="Search games, genres, 3D..."
                aria-label="Search games"
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-slate-100 dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right Zone: Install / Profile Quick Pill */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:block lg:hidden">
                <PWAInstallButton compact />
              </div>
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="inline-flex items-center gap-2.5 h-10 px-3 rounded-xl bg-slate-100 dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 hover:border-sky-400/50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold text-slate-950 shrink-0"
                  style={{ backgroundColor: profile.avatarColor }}
                >
                  {(profile.nickname || 'P')[0].toUpperCase()}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-slate-900 dark:text-white">
                  {profile.nickname}
                </span>
                <span className="font-mono-num text-xs font-bold text-amber-500">
                  Lv.{level}
                </span>
              </button>
            </div>
          </header>
        )}

        {/* Page Body */}
        <main
          className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 ${
            activeGame ? 'pb-6' : 'pb-24 lg:pb-10'
          }`}
        >
          {activeGame ? (
            <GameShell
              game={activeGame}
              score={liveScore}
              highScore={profile.highScores[activeGame.id] ?? 0}
              statusLabel={liveStatus}
              isPaused={isPaused}
              canPause={activeGame.id !== 'tic-tac-toe'}
              isGameOver={completionModal.open}
              outcomeTitle={completionModal.outcomeTitle}
              outcomeSubtitle={completionModal.outcomeSubtitle}
              xpEarned={completionModal.xpEarned}
              isNewHighScore={completionModal.isNewHighScore}
              newlyUnlocked={completionModal.newlyUnlocked}
              sfxEnabled={settings.sfxEnabled}
              isFullscreen={isFullscreen}
              onExit={() => {
                soundEngine.play('click');
                setActiveGame(null);
                setCompletionModal((prev) => ({ ...prev, open: false }));
              }}
              onTogglePause={() => setIsPaused((p) => !p)}
              onRestart={handleRestartActiveGame}
              onToggleSfx={() =>
                handleUpdateSettings({ sfxEnabled: !settings.sfxEnabled })
              }
              onToggleFullscreen={handleToggleFullscreen}
              onShowInstructions={() => setInspectGame(activeGame)}
            >
              {renderActiveGameCanvas()}
            </GameShell>
          ) : (
            <>
              {activeNav === 'home' && (
                <DashboardView
                  profile={profile}
                  searchQuery={searchQuery}
                  onPlayGame={handleLaunchGame}
                  onInspectGame={setInspectGame}
                  onNavigate={handleNavigate}
                />
              )}
              {activeNav === 'categories' && (
                <CategoriesView
                  profile={profile}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onPlayGame={handleLaunchGame}
                  onInspectGame={setInspectGame}
                />
              )}
              {activeNav === 'three-d' && (
                <ThreeDZoneView
                  profile={profile}
                  onPlayGame={handleLaunchGame}
                  onInspectGame={setInspectGame}
                />
              )}
              {activeNav === 'leaderboard' && <LeaderboardView profile={profile} />}
              {activeNav === 'profile' && (
                <ProfileView
                  profile={profile}
                  onUpdateNickname={handleUpdateNickname}
                  onUpdateAvatarColor={handleUpdateAvatarColor}
                />
              )}
              {activeNav === 'settings' && (
                <SettingsView
                  settings={settings}
                  isFullscreen={isFullscreen}
                  onUpdateSettings={handleUpdateSettings}
                  onToggleFullscreen={handleToggleFullscreen}
                  onResetProgress={() => {
                    const fresh = resetAllLocalProgress();
                    setProfile(fresh);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Thumb-Zone Navigation (Hidden during active gameplay) */}
      {!activeGame && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0B0F1A]/95 border-t border-slate-200 dark:border-slate-800 pb-safe"
        >
          <div className="grid grid-cols-5 h-15 items-center">
            {[
              { id: 'home' as NavSection, label: 'Home', icon: Home },
              { id: 'categories' as NavSection, label: 'Games', icon: Grid },
              { id: 'three-d' as NavSection, label: '3D', icon: Box },
              { id: 'profile' as NavSection, label: 'Profile', icon: User },
              { id: 'settings' as NavSection, label: 'Settings', icon: SettingsIcon },
            ].map((tab) => {
              const isCurrent = activeNav === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigate(tab.id)}
                  className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 cursor-pointer ${
                    isCurrent
                      ? 'text-sky-500'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="text-[10px] font-semibold tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Instructions Modal */}
      <GameInstructionsModal
        game={inspectGame}
        onClose={() => setInspectGame(null)}
        onPlay={handleLaunchGame}
      />

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppContent />
    </AppErrorBoundary>
  );
}
