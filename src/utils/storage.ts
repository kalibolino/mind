import { Category, ErrorEntry, Language, UserProgress } from '../types';
import { getTodayDateKey } from './rng';

const STORAGE_KEY = 'logicraft_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streakCount: 0,
  lastCompletedDate: null,
  dailyHistory: {},
  arcadeHighScore: 0,
  totalSolved: 0,
  solvedByCategory: {
    math: 0,
    puzzle: 0,
    word: 0,
  },
  performanceScore: 35,
  errorLog: [],
  language: 'en',
  muted: false,
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      solvedByCategory: {
        ...DEFAULT_PROGRESS.solvedByCategory,
        ...(parsed.solvedByCategory || {}),
      },
      dailyHistory: parsed.dailyHistory || {},
      errorLog: Array.isArray(parsed.errorLog) ? parsed.errorLog : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeLevelInfo(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const level = Math.floor(Math.sqrt(xp / 60)) + 1;
  const currentThreshold = Math.pow(level - 1, 2) * 60;
  const nextThreshold = Math.pow(level, 2) * 60;
  const span = Math.max(1, nextThreshold - currentThreshold);
  const progressPercent = Math.min(100, Math.round(((xp - currentThreshold) / span) * 100));
  return {
    level,
    currentLevelXp: xp - currentThreshold,
    nextLevelXp: span,
    progressPercent,
  };
}

export function updateStreakOnSolve(progress: UserProgress): {
  streakCount: number;
  lastCompletedDate: string;
} {
  const today = getTodayDateKey();
  if (progress.lastCompletedDate === today) {
    return { streakCount: Math.max(1, progress.streakCount), lastCompletedDate: today };
  }
  if (!progress.lastCompletedDate) {
    return { streakCount: 1, lastCompletedDate: today };
  }
  const prev = new Date(progress.lastCompletedDate + 'T00:00:00');
  const curr = new Date(today + 'T00:00:00');
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { streakCount: progress.streakCount + 1, lastCompletedDate: today };
  }
  return { streakCount: 1, lastCompletedDate: today };
}

export function createErrorEntry(
  params: Omit<ErrorEntry, 'id' | 'timestamp' | 'resolved'>
): ErrorEntry {
  return {
    ...params,
    id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    resolved: false,
  };
}

export function getSuggestedDifficulty(performanceScore: number): 'easy' | 'medium' | 'hard' | 'master' {
  if (performanceScore >= 80) return 'master';
  if (performanceScore >= 60) return 'hard';
  if (performanceScore >= 35) return 'medium';
  return 'easy';
}

export function recordCategorySolve(
  prev: UserProgress,
  category: Category,
  xpEarned: number,
  wasCorrectFirstTry: boolean
): UserProgress {
  const streak = updateStreakOnSolve(prev);
  const deltaPerf = wasCorrectFirstTry ? 4 : 1;
  return {
    ...prev,
    xp: prev.xp + xpEarned,
    streakCount: streak.streakCount,
    lastCompletedDate: streak.lastCompletedDate,
    totalSolved: prev.totalSolved + 1,
    solvedByCategory: {
      ...prev.solvedByCategory,
      [category]: prev.solvedByCategory[category] + 1,
    },
    performanceScore: Math.min(100, prev.performanceScore + deltaPerf),
  };
}

export function recordLanguageChange(prev: UserProgress, language: Language): UserProgress {
  return { ...prev, language };
}
