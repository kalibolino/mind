import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Grid3X3,
  Layers,
  Puzzle,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ArcadeRushView } from './components/ArcadeRushView';
import { BuzzleStudio } from './components/BuzzleStudio';
import { DailyChallengeView } from './components/DailyChallengeView';
import { ErrorReviewView } from './components/ErrorReviewView';
import { MentalMathArena } from './components/MentalMathArena';
import { WordProblemArena } from './components/WordProblemArena';
import { TRANSLATIONS } from './i18n/translations';
import {
  ActiveTab,
  Category,
  Difficulty,
  ErrorEntry,
  GameMode,
  Language,
  MathSubGame,
  PuzzleSubGame,
  UserProgress,
} from './types';
import { getSecondsUntilMidnight, getTodayDateKey } from './utils/rng';
import { soundEngine } from './utils/sound';
import {
  computeLevelInfo,
  getSuggestedDifficulty,
  loadProgress,
  recordCategorySolve,
  saveProgress,
  updateStreakOnSolve,
} from './utils/storage';

function formatCountdown(totalSec: number): string {
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<ActiveTab>('hub');
  const [gameMode, setGameMode] = useState<GameMode>('zen');
  const [difficulty, setDifficulty] = useState<Difficulty>(() =>
    getSuggestedDifficulty(loadProgress().performanceScore)
  );
  const [mathInitialSub, setMathInitialSub] = useState<MathSubGame>('target');
  const [puzzleInitialSub, setPuzzleInitialSub] = useState<PuzzleSubGame>('sliding');
  const [countdown, setCountdown] = useState<number>(getSecondsUntilMidnight);

  const lang = progress.language;
  const t = TRANSLATIONS[lang];

  // Sync RTL/LTR direction and document lang
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Sync mute state
  useEffect(() => {
    soundEngine.setMuted(progress.muted);
  }, [progress.muted]);

  // Save progress to localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Daily countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getSecondsUntilMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const todayKey = getTodayDateKey();
  const todayDaily = progress.dailyHistory[todayKey] ?? {
    completedStages: [],
    score: 0,
    finished: false,
  };

  const levelInfo = useMemo(() => computeLevelInfo(progress.xp), [progress.xp]);
  const unresolvedErrorsCount = useMemo(
    () => progress.errorLog.filter((e) => !e.resolved).length,
    [progress.errorLog]
  );

  const handleLanguageSwitch = (nextLang: Language) => {
    soundEngine.playClick();
    setProgress((prev) => ({ ...prev, language: nextLang }));
  };

  const handleToggleMute = () => {
    const nextMuted = !progress.muted;
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) soundEngine.playClick();
    setProgress((prev) => ({ ...prev, muted: nextMuted }));
  };

  const handleSolved = useCallback(
    (category: Category, xpEarned: number, firstTry: boolean) => {
      setProgress((prev) => recordCategorySolve(prev, category, xpEarned, firstTry));
    },
    []
  );

  const handleLogError = useCallback((entry: ErrorEntry) => {
    setProgress((prev) => ({
      ...prev,
      performanceScore: Math.max(10, prev.performanceScore - 3),
      errorLog: [entry, ...prev.errorLog].slice(0, 60),
    }));
  }, []);

  const handleCompleteDailyStage = useCallback(
    (stageKey: string, xpEarned: number) => {
      setProgress((prev) => {
        const key = getTodayDateKey();
        const current = prev.dailyHistory[key] ?? {
          completedStages: [],
          score: 0,
          finished: false,
        };
        if (current.completedStages.includes(stageKey)) return prev;
        const nextStages = [...current.completedStages, stageKey];
        const finished = nextStages.length >= 3;
        const streak = updateStreakOnSolve(prev);
        const cat: Category =
          stageKey === 'math' ? 'math' : stageKey === 'puzzle' ? 'puzzle' : 'word';

        return {
          ...prev,
          xp: prev.xp + xpEarned + (finished ? 50 : 0),
          streakCount: streak.streakCount,
          lastCompletedDate: streak.lastCompletedDate,
          totalSolved: prev.totalSolved + 1,
          solvedByCategory: {
            ...prev.solvedByCategory,
            [cat]: prev.solvedByCategory[cat] + 1,
          },
          dailyHistory: {
            ...prev.dailyHistory,
            [key]: {
              completedStages: nextStages,
              score: current.score + xpEarned + (finished ? 50 : 0),
              finished,
            },
          },
        };
      });
    },
    []
  );

  const handleFinishArcade = useCallback((score: number, roundsCleared: number) => {
    setProgress((prev) => {
      const streak = roundsCleared > 0 ? updateStreakOnSolve(prev) : null;
      return {
        ...prev,
        xp: prev.xp + Math.round(score / 2),
        arcadeHighScore: Math.max(prev.arcadeHighScore, score),
        totalSolved: prev.totalSolved + roundsCleared,
        streakCount: streak ? streak.streakCount : prev.streakCount,
        lastCompletedDate: streak ? streak.lastCompletedDate : prev.lastCompletedDate,
      };
    });
  }, []);

  const handleResolveError = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      errorLog: prev.errorLog.map((e) => (e.id === id ? { ...e, resolved: true } : e)),
    }));
  }, []);

  const handleClearResolved = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      errorLog: prev.errorLog.filter((e) => !e.resolved),
    }));
  }, []);

  const openMathGame = (sub: MathSubGame) => {
    soundEngine.playClick();
    setMathInitialSub(sub);
    setGameMode('zen');
    setActiveTab('math');
  };

  const openPuzzleGame = (sub: PuzzleSubGame) => {
    soundEngine.playClick();
    setPuzzleInitialSub(sub);
    setGameMode('zen');
    setActiveTab('puzzle');
  };

  const openWordArena = () => {
    soundEngine.playClick();
    setGameMode('zen');
    setActiveTab('word');
  };

  const navItems: Array<{ key: ActiveTab; label: string }> = [
    { key: 'hub', label: t.nav.hub },
    { key: 'math', label: t.nav.math },
    { key: 'puzzle', label: t.nav.puzzle },
    { key: 'word', label: t.nav.word },
    {
      key: 'review',
      label:
        unresolvedErrorsCount > 0
          ? `${t.nav.review} (${unresolvedErrorsCount})`
          : t.nav.review,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      {/* ================================================================= */}
      {/* TOP BAR (3-Zone Contract: Brand — Nav Links — Language & Audio)   */}
      {/* ================================================================= */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setGameMode('zen');
              setActiveTab('hub');
            }}
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer font-display"
          >
            {t.brand}
          </button>

          {/* Zone 2: Clean Single-Line Text Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeTab === item.key && gameMode === 'zen';
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setGameMode('zen');
                    setActiveTab(item.key);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-slate-900 border-slate-900 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Pill Switcher + Mute Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 bg-slate-100 rounded-full border border-slate-200"
              dir="ltr"
            >
              {(
                [
                  { code: 'ar', label: 'العربية' },
                  { code: 'fr', label: 'Français' },
                  { code: 'en', label: 'English' },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleLanguageSwitch(item.code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === item.code
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              title={progress.muted ? t.common.soundOff : t.common.soundOn}
              aria-label={progress.muted ? t.common.soundOff : t.common.soundOn}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            >
              {progress.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          {navItems.map((item) => {
            const isActive = activeTab === item.key && gameMode === 'zen';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setGameMode('zen');
                  setActiveTab(item.key);
                }}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-slate-900 font-semibold underline underline-offset-4' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* ================================================================= */}
      {/* WORKSPACE PROGRESSION & MODE TOOLBAR                              */}
      {/* ================================================================= */}
      <div className="border-b border-slate-200 bg-white/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Unboxed Typographic Progression Metrics */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 tabular-nums">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900">
                {t.stats.level} {levelInfo.level}
              </span>
              <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-900 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs text-slate-500">
                {progress.xp} {t.stats.xp}
              </span>
            </div>

            <span aria-hidden="true" className="text-slate-300">·</span>

            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-600" />
              <strong className="font-mono text-slate-900">{progress.streakCount}</strong>{' '}
              {t.stats.days}
            </span>

            <span aria-hidden="true" className="text-slate-300">·</span>

            <span>
              {t.stats.solved}: <strong className="font-mono text-slate-900">{progress.totalSolved}</strong>
            </span>
          </div>

          {/* Mode & Difficulty Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Game Mode Switcher */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {(
                [
                  { key: 'zen', label: t.modes.zen },
                  { key: 'daily', label: t.modes.daily },
                  { key: 'arcade', label: t.modes.arcade },
                ] as const
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setGameMode(m.key);
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    gameMode === m.key
                      ? m.key === 'daily'
                        ? 'bg-orange-600 text-white shadow-sm'
                        : m.key === 'arcade'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Difficulty Selector (visible in Zen Practice) */}
            {gameMode === 'zen' && activeTab !== 'review' && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                {(['easy', 'medium', 'hard', 'master'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDifficulty(d);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      difficulty === d
                        ? 'bg-white text-slate-900 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.difficulties[d]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MAIN CONTENT AREA                                                 */}
      {/* ================================================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {gameMode === 'daily' ? (
          <DailyChallengeView
            t={t}
            lang={lang}
            dailyProgress={todayDaily}
            onCompleteStage={handleCompleteDailyStage}
            onLogError={handleLogError}
            onBackToHub={() => {
              setGameMode('zen');
              setActiveTab('hub');
            }}
          />
        ) : gameMode === 'arcade' ? (
          <ArcadeRushView
            t={t}
            lang={lang}
            highScore={progress.arcadeHighScore}
            onFinishRun={handleFinishArcade}
            onLogError={handleLogError}
            onBackToHub={() => {
              setGameMode('zen');
              setActiveTab('hub');
            }}
          />
        ) : activeTab === 'math' ? (
          <MentalMathArena
            key={`math_${mathInitialSub}`}
            t={t}
            lang={lang}
            difficulty={difficulty}
            initialSubGame={mathInitialSub}
            onSolved={(_, xp, firstTry) => handleSolved('math', xp, firstTry)}
            onLogError={handleLogError}
          />
        ) : activeTab === 'puzzle' ? (
          <BuzzleStudio
            key={`puzzle_${puzzleInitialSub}`}
            t={t}
            lang={lang}
            difficulty={difficulty}
            initialSubGame={puzzleInitialSub}
            onSolved={(_, xp, firstTry) => handleSolved('puzzle', xp, firstTry)}
            onLogError={handleLogError}
          />
        ) : activeTab === 'word' ? (
          <WordProblemArena
            t={t}
            lang={lang}
            difficulty={difficulty}
            onSolved={(_, xp, firstTry) => handleSolved('word', xp, firstTry)}
            onLogError={handleLogError}
          />
        ) : activeTab === 'review' ? (
          <ErrorReviewView
            t={t}
            lang={lang}
            errorLog={progress.errorLog}
            onResolveError={handleResolveError}
            onClearResolved={handleClearResolved}
            onSolved={(cat, xp) => handleSolved(cat, xp, true)}
            onLogError={handleLogError}
          />
        ) : (
          /* ============================================================= */
          /* OVERVIEW HUB                                                  */
          /* ============================================================= */
          <div className="space-y-10">
            {/* Hero Intro */}
            <div className="max-w-3xl space-y-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                {t.hub.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                {t.hub.heroSubtitle}
              </p>
            </div>

            {/* Featured Modes: Daily Challenge (Orange) + Arcade Rush */}
            <div className="grid md:grid-cols-2 gap-6 items-stretch">
              {/* Daily Challenge Card */}
              <div className="bg-white rounded-xl border border-orange-200 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700">
                      <Calendar className="w-4 h-4" />
                      <span>{t.hub.dailyCardTitle}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-orange-600" />
                      {formatCountdown(countdown)}
                    </span>
                  </div>

                  <div className="text-sm text-slate-600">
                    {todayDaily.finished
                      ? t.hub.dailyCompleted
                      : `${t.hub.dailyProgress}: ${todayDaily.completedStages.length} / 3`}
                  </div>

                  {/* 3-stage bar */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {(['math', 'puzzle', 'word'] as const).map((st, idx) => {
                      const done = todayDaily.completedStages.includes(st);
                      return (
                        <div
                          key={st}
                          className={`h-2 rounded-full ${
                            done ? 'bg-orange-500' : 'bg-orange-100'
                          }`}
                          title={`${t.daily.stageLabel} ${idx + 1}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {t.hub.dailyResetsIn} {formatCountdown(countdown)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setGameMode('daily');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {todayDaily.finished ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t.daily.title}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {todayDaily.completedStages.length > 0
                            ? t.hub.continueDaily
                            : t.hub.startDaily}
                        </span>
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Arcade Rush Card */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
                      <Timer className="w-4 h-4" />
                      <span>{t.hub.arcadeCardTitle}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 tabular-nums">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      {t.stats.bestArcade}: {progress.arcadeHighScore}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {t.hub.arcadeCardDesc}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 tabular-nums">
                    {t.hub.adaptiveSkill}: <strong className="font-mono text-slate-800">{progress.performanceScore}/100</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setGameMode('arcade');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.hub.startArcade}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Core Arenas */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">{t.hub.categoriesTitle}</h2>

              <div className="grid lg:grid-cols-3 gap-6 items-stretch">
                {/* 1. Mental Math (Blue) */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between gap-6 hover:border-blue-300 transition-colors">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{t.hub.mathTitle}</h3>
                      <p className="text-xs text-slate-500 mt-1">{t.hub.mathGames}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{t.hub.mathSubtitle}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                      {(['target', 'chain', 'estimation'] as MathSubGame[]).map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => openMathGame(sub)}
                          className="px-2.5 py-1.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors cursor-pointer"
                        >
                          {t.math.tabs[sub]}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => openMathGame('target')}
                      className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t.hub.enterArena}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </div>

                {/* 2. Buzzle Logic Studio (Purple) */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between gap-6 hover:border-purple-300 transition-colors">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center">
                      <Puzzle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{t.hub.puzzleTitle}</h3>
                      <p className="text-xs text-slate-500 mt-1">{t.hub.puzzleGames}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{t.hub.puzzleSubtitle}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                      {(['sliding', 'sudoku', 'pattern', 'matchstick'] as PuzzleSubGame[]).map(
                        (sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => openPuzzleGame(sub)}
                            className="px-2.5 py-1.5 rounded-md bg-purple-50 text-purple-700 text-xs font-medium hover:bg-purple-100 transition-colors cursor-pointer"
                          >
                            {t.puzzle.tabs[sub]}
                          </button>
                        )
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openPuzzleGame('sliding')}
                      className="w-full py-2.5 px-4 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t.hub.enterArena}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </div>

                {/* 3. Procedural Word Problems (Emerald) */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between gap-6 hover:border-emerald-300 transition-colors">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{t.hub.wordTitle}</h3>
                      <p className="text-xs text-slate-500 mt-1">{t.hub.wordGames}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{t.hub.wordSubtitle}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 py-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-600" />
                        {t.stats.solved}: <strong className="font-mono text-slate-800">{progress.solvedByCategory.word}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Grid3X3 className="w-3.5 h-3.5 text-purple-600" />
                        {t.nav.puzzle}: <strong className="font-mono text-slate-800">{progress.solvedByCategory.puzzle}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        {t.nav.math}: <strong className="font-mono text-slate-800">{progress.solvedByCategory.math}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={openWordArena}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t.hub.enterArena}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
