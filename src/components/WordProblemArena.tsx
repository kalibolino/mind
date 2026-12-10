import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { generateWordProblem } from '../engine/wordProblems';
import { Translations } from '../i18n/translations';
import { Difficulty, ErrorEntry, Language, WordDomain, WordProblem } from '../types';
import { soundEngine } from '../utils/sound';
import { createErrorEntry } from '../utils/storage';

interface WordProblemArenaProps {
  t: Translations;
  lang: Language;
  difficulty: Difficulty;
  forcedDomain?: WordDomain;
  seededRng?: () => number;
  hideTopicFilter?: boolean;
  onSolved: (domain: WordDomain, xp: number, firstTry: boolean) => void;
  onLogError: (entry: ErrorEntry) => void;
  onNextStage?: () => void;
}

export const WordProblemArena: React.FC<WordProblemArenaProps> = ({
  t,
  lang,
  difficulty,
  forcedDomain,
  seededRng,
  hideTopicFilter = false,
  onSolved,
  onLogError,
  onNextStage,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<WordDomain | 'all'>(
    forcedDomain ?? 'all'
  );
  const [problem, setProblem] = useState<WordProblem>(() =>
    generateWordProblem(difficulty, forcedDomain, seededRng)
  );
  const [answerInput, setAnswerInput] = useState('');
  const [hintsRevealed, setHintsRevealed] = useState<0 | 1 | 2>(0);
  const [hintDrawerOpen, setHintDrawerOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [attempts, setAttempts] = useState(0);

  const loadNewProblem = useCallback(
    (dom: WordDomain | 'all') => {
      const targetDom = forcedDomain ?? (dom === 'all' ? undefined : dom);
      setProblem(generateWordProblem(difficulty, targetDom, seededRng));
      setAnswerInput('');
      setHintsRevealed(0);
      setHintDrawerOpen(false);
      setStatus('idle');
      setAttempts(0);
    },
    [difficulty, forcedDomain, seededRng]
  );

  useEffect(() => {
    if (forcedDomain) setSelectedDomain(forcedDomain);
  }, [forcedDomain]);

  useEffect(() => {
    loadNewProblem(selectedDomain);
  }, [difficulty, selectedDomain]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'correct') return;
    const numeric = Number(answerInput.trim());
    if (answerInput.trim() === '' || Number.isNaN(numeric)) return;

    const isMatch = Math.abs(numeric - problem.answer) <= problem.tolerance;
    if (isMatch) {
      soundEngine.playSuccess();
      setStatus('correct');
      onSolved(problem.domain, 30, attempts === 0 && hintsRevealed === 0);
    } else {
      soundEngine.playError();
      setStatus('wrong');
      setAttempts((a) => a + 1);
      if (attempts === 0) {
        onLogError(
          createErrorEntry({
            category: 'word',
            subType: problem.domain,
            difficulty,
            promptSummary: `${problem.title[lang]}: ${problem.story[lang]}`,
            userAnswer: `${numeric} ${problem.unit[lang]}`.trim(),
            correctAnswer: `${problem.answer} ${problem.unit[lang]}`.trim(),
            explanation: problem.explanation[lang].join(' → '),
          })
        );
      }
    }
  };

  const handleRevealHint = () => {
    soundEngine.playClick();
    setHintDrawerOpen(true);
    if (hintsRevealed < 2) {
      setHintsRevealed((h) => (h + 1) as 1 | 2);
    }
  };

  const domains: Array<{ key: WordDomain | 'all'; label: string }> = [
    { key: 'all', label: t.word.allDomains },
    { key: 'shopping', label: t.word.domains.shopping },
    { key: 'distance', label: t.word.domains.distance },
    { key: 'sharing', label: t.word.domains.sharing },
    { key: 'ratios', label: t.word.domains.ratios },
    { key: 'geometry', label: t.word.domains.geometry },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.word.title}</h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <span>{t.word.domains[problem.domain]}</span>
            <span aria-hidden="true">·</span>
            <span>{t.difficulties[problem.difficulty]}</span>
          </div>
        </div>

        {!hideTopicFilter && (
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
            {domains.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedDomain(d.key);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDomain === d.key
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-900">{problem.title[lang]}</h3>
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
            {problem.story[lang]}
          </p>
          <p className="text-base font-semibold text-emerald-800 pt-1">
            {problem.question[lang]}
          </p>
        </div>

        {/* Answer Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-lg">
          <div className="relative flex-1 flex items-center">
            <input
              type="number"
              step="any"
              value={answerInput}
              onChange={(e) => {
                setAnswerInput(e.target.value);
                if (status === 'wrong') setStatus('idle');
              }}
              disabled={status === 'correct'}
              placeholder={t.word.enterNumber}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 text-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
            {problem.unit[lang] && (
              <span className="px-3 text-sm font-semibold text-slate-500 shrink-0">
                {problem.unit[lang]}
              </span>
            )}
          </div>

          {status !== 'correct' ? (
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.common.submit}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (onNextStage) onNextStage();
                else loadNewProblem(selectedDomain);
              }}
              className="px-6 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.common.nextRound}
            </button>
          )}
        </form>

        {/* Feedback */}
        {status === 'wrong' && (
          <div className="flex items-center gap-2 text-red-600 text-sm font-medium">
            <XCircle className="w-4 h-4" />
            <span>{t.common.incorrect} — {t.common.tryAgain}</span>
          </div>
        )}

        {/* 2-Step Progressive Hint Drawer */}
        {status !== 'correct' && (
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRevealHint}
                  disabled={hintsRevealed >= 2 && hintDrawerOpen}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  {hintsRevealed === 0
                    ? `${t.common.hint} (1/2)`
                    : hintsRevealed === 1
                    ? `${t.common.nextHint} (2/2)`
                    : `${t.word.hintDrawerTitle} (2/2)`}
                </button>

                {hintsRevealed > 0 && (
                  <button
                    type="button"
                    onClick={() => setHintDrawerOpen((o) => !o)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {hintDrawerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  loadNewProblem(selectedDomain);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                {t.common.skip}
              </button>
            </div>

            {hintDrawerOpen && hintsRevealed > 0 && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <Lightbulb className="w-4 h-4" />
                  <span>{t.word.hintDrawerTitle}</span>
                </div>
                {hintsRevealed >= 1 && (
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold text-emerald-700">{t.word.hintStep} 1: </span>
                    {problem.hints[0][lang]}
                  </p>
                )}
                {hintsRevealed >= 2 && (
                  <p className="text-sm text-slate-700 pt-1 border-t border-emerald-200/70">
                    <span className="font-semibold text-emerald-700">{t.word.hintStep} 2: </span>
                    {problem.hints[1][lang]}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Post-Solve Step-by-Step Explanation */}
        {status === 'correct' && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              <span>{t.common.correct}</span>
            </div>
            <div className="text-xs font-semibold text-emerald-700 pt-1">
              {t.word.revealStepByStep}
            </div>
            <ol className="space-y-1.5 text-sm text-slate-800 list-decimal list-inside">
              {problem.explanation[lang].map((line, i) => (
                <li key={i} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
};
