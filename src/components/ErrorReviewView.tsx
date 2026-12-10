import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  ErrorEntry,
  Language,
  MathSubGame,
  PuzzleSubGame,
  WordDomain,
} from '../types';
import { soundEngine } from '../utils/sound';
import { BuzzleStudio } from './BuzzleStudio';
import { MentalMathArena } from './MentalMathArena';
import { WordProblemArena } from './WordProblemArena';

interface ErrorReviewViewProps {
  t: Translations;
  lang: Language;
  errorLog: ErrorEntry[];
  onResolveError: (id: string) => void;
  onClearResolved: () => void;
  onSolved: (category: 'math' | 'puzzle' | 'word', xp: number) => void;
  onLogError: (entry: ErrorEntry) => void;
}

export const ErrorReviewView: React.FC<ErrorReviewViewProps> = ({
  t,
  lang,
  errorLog,
  onResolveError,
  onClearResolved,
  onSolved,
  onLogError,
}) => {
  const [remediationQueue, setRemediationQueue] = useState<ErrorEntry[] | null>(null);
  const [remediationIdx, setRemediationIdx] = useState(0);
  const [remediationDone, setRemediationDone] = useState(false);

  const unresolved = errorLog.filter((e) => !e.resolved);
  const resolvedCount = errorLog.length - unresolved.length;

  const startRemediation = (items: ErrorEntry[]) => {
    if (items.length === 0) return;
    soundEngine.playClick();
    setRemediationQueue(items.slice(0, 5));
    setRemediationIdx(0);
    setRemediationDone(false);
  };

  const handleRemediationSolve = (xp: number) => {
    if (!remediationQueue) return;
    const current = remediationQueue[remediationIdx];
    onSolved(current.category, xp);
    onResolveError(current.id);
    if (remediationIdx + 1 < remediationQueue.length) {
      setRemediationIdx((i) => i + 1);
    } else {
      setRemediationDone(true);
    }
  };

  if (remediationQueue) {
    const activeItem = remediationQueue[remediationIdx];
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t.review.remediationTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {t.review.remediationProgress}: {Math.min(remediationIdx + 1, remediationQueue.length)} / {remediationQueue.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRemediationQueue(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.common.close}
          </button>
        </div>

        {remediationDone ? (
          <div className="bg-white rounded-xl border border-emerald-200 p-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-xl font-bold text-slate-900">{t.review.remediationComplete}</h3>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setRemediationQueue(null);
              }}
              className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        ) : activeItem.category === 'math' ? (
          <MentalMathArena
            key={`rem_${activeItem.id}_${remediationIdx}`}
            t={t}
            lang={lang}
            difficulty={activeItem.difficulty}
            forcedSubGame={activeItem.subType as MathSubGame}
            hideTabs
            onSolved={(_, xp) => handleRemediationSolve(xp)}
            onLogError={onLogError}
          />
        ) : activeItem.category === 'puzzle' ? (
          <BuzzleStudio
            key={`rem_${activeItem.id}_${remediationIdx}`}
            t={t}
            lang={lang}
            difficulty={activeItem.difficulty}
            forcedSubGame={activeItem.subType as PuzzleSubGame}
            hideTabs
            onSolved={(_, xp) => handleRemediationSolve(xp)}
            onLogError={onLogError}
          />
        ) : (
          <WordProblemArena
            key={`rem_${activeItem.id}_${remediationIdx}`}
            t={t}
            lang={lang}
            difficulty={activeItem.difficulty}
            forcedDomain={activeItem.subType as WordDomain}
            hideTopicFilter
            onSolved={(_, xp) => handleRemediationSolve(xp)}
            onLogError={onLogError}
          />
        )}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.review.title}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.review.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {resolvedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClearResolved();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.review.clearResolved} ({resolvedCount})
            </button>
          )}
          {unresolved.length > 0 && (
            <button
              type="button"
              onClick={() => startRemediation(unresolved)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              {t.review.startRemediation}
            </button>
          )}
        </div>
      </div>

      {errorLog.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">{t.review.emptyTitle}</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            {t.review.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs font-medium text-slate-500 tabular-nums">
            {t.review.unresolvedCount}: {unresolved.length}
          </div>

          {errorLog.map((entry) => (
            <div
              key={entry.id}
              className={`bg-white rounded-xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                entry.resolved ? 'border-slate-200 opacity-65' : 'border-slate-200'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {entry.category === 'math'
                      ? t.nav.math
                      : entry.category === 'puzzle'
                      ? t.nav.puzzle
                      : t.nav.word}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.difficulties[entry.difficulty]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(entry.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-900">{entry.promptSummary}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <span className="text-red-700">
                    {t.review.yourWrong}: <strong className="font-mono">{entry.userAnswer}</strong>
                  </span>
                  <span className="text-emerald-700">
                    {t.review.correctWas}: <strong className="font-mono">{entry.correctAnswer}</strong>
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{entry.explanation}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startRemediation([entry])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {t.review.practiceSimilar}
                </button>
                {!entry.resolved && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onResolveError(entry.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    {t.review.markResolved}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
