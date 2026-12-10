import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { DailyProgress, ErrorEntry, Language } from '../types';
import { createSeededRng, getSecondsUntilMidnight, getTodayDateKey } from '../utils/rng';
import { soundEngine } from '../utils/sound';
import { BuzzleStudio } from './BuzzleStudio';
import { MentalMathArena } from './MentalMathArena';
import { WordProblemArena } from './WordProblemArena';

interface DailyChallengeViewProps {
  t: Translations;
  lang: Language;
  dailyProgress: DailyProgress;
  onCompleteStage: (stageKey: string, xpEarned: number) => void;
  onLogError: (entry: ErrorEntry) => void;
  onBackToHub: () => void;
}

function formatCountdown(totalSec: number): string {
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const DailyChallengeView: React.FC<DailyChallengeViewProps> = ({
  t,
  lang,
  dailyProgress,
  onCompleteStage,
  onLogError,
  onBackToHub,
}) => {
  const todayKey = getTodayDateKey();
  const [secondsLeft, setSecondsLeft] = useState(getSecondsUntilMidnight);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft(getSecondsUntilMidnight());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const stages = useMemo(
    () => [
      { key: 'math', label: t.daily.stageMath },
      { key: 'puzzle', label: t.daily.stagePuzzle },
      { key: 'word', label: t.daily.stageWord },
    ],
    [t]
  );

  const initialStageIdx = useMemo(() => {
    const idx = stages.findIndex((s) => !dailyProgress.completedStages.includes(s.key));
    return idx === -1 ? 0 : idx;
  }, [stages, dailyProgress.completedStages]);

  const [activeStageIdx, setActiveStageIdx] = useState<number>(initialStageIdx);

  // Deterministic RNGs per stage for today's date
  const mathRng = useMemo(() => createSeededRng(`daily_${todayKey}_math`), [todayKey]);
  const puzzleRng = useMemo(() => createSeededRng(`daily_${todayKey}_puzzle`), [todayKey]);
  const wordRng = useMemo(() => createSeededRng(`daily_${todayKey}_word`), [todayKey]);

  const allCompleted = dailyProgress.completedStages.length >= 3;

  const advanceOrFinish = (stageKey: string, baseXp: number) => {
    onCompleteStage(stageKey, baseXp * 2);
    if (activeStageIdx < 2) {
      setActiveStageIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-orange-200 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-orange-700 text-sm font-semibold">
            <Calendar className="w-4 h-4" />
            <span>{t.daily.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{todayKey}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>{t.hub.dailyProgress}: {dailyProgress.completedStages.length}/3</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5 text-orange-600" />
              {t.hub.dailyResetsIn} {formatCountdown(secondsLeft)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {stages.map((st, idx) => {
            const done = dailyProgress.completedStages.includes(st.key);
            const active = !allCompleted && activeStageIdx === idx;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveStageIdx(idx);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  done
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : active
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>
                  {idx + 1}. {st.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToHub();
            }}
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.common.backToHub}
          </button>
        </div>
      </div>

      {allCompleted ? (
        <div className="bg-white rounded-xl border border-orange-200 p-8 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center mx-auto">
            <Award className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{t.daily.completeTitle}</h3>
          <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
            {t.daily.completeDesc}
          </p>
          <div className="text-sm font-mono font-semibold text-orange-700 tabular-nums">
            +{dailyProgress.score} {t.stats.xp} · {t.hub.dailyResetsIn} {formatCountdown(secondsLeft)}
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToHub();
              }}
              className="px-6 py-2.5 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 transition-colors cursor-pointer"
            >
              {t.common.backToHub}
            </button>
          </div>
        </div>
      ) : (
        <div>
          {activeStageIdx === 0 && (
            <MentalMathArena
              key={`daily_math_${todayKey}`}
              t={t}
              lang={lang}
              difficulty="medium"
              forcedSubGame="target"
              seededRng={mathRng}
              hideTabs
              onSolved={(_, xp) => advanceOrFinish('math', xp)}
              onLogError={onLogError}
              onNextStage={() => setActiveStageIdx(1)}
            />
          )}
          {activeStageIdx === 1 && (
            <BuzzleStudio
              key={`daily_puzzle_${todayKey}`}
              t={t}
              lang={lang}
              difficulty="medium"
              forcedSubGame="pattern"
              seededRng={puzzleRng}
              hideTabs
              onSolved={(_, xp) => advanceOrFinish('puzzle', xp)}
              onLogError={onLogError}
              onNextStage={() => setActiveStageIdx(2)}
            />
          )}
          {activeStageIdx === 2 && (
            <WordProblemArena
              key={`daily_word_${todayKey}`}
              t={t}
              lang={lang}
              difficulty="medium"
              seededRng={wordRng}
              hideTopicFilter
              onSolved={(_, xp) => advanceOrFinish('word', xp)}
              onLogError={onLogError}
              onNextStage={onBackToHub}
            />
          )}
        </div>
      )}
    </div>
  );
};
