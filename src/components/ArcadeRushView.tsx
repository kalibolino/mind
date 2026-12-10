import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, Play, RotateCcw, SkipForward, Timer, Trophy, XCircle } from 'lucide-react';
import { generateChainPuzzle } from '../engine/mentalMath';
import { generatePatternPuzzle } from '../engine/puzzles';
import { generateWordProblem } from '../engine/wordProblems';
import { Translations } from '../i18n/translations';
import { ChainPuzzle, ErrorEntry, Language, PatternPuzzle, WordProblem } from '../types';
import { soundEngine } from '../utils/sound';
import { createErrorEntry } from '../utils/storage';
import { PatternCellGraphic } from './BuzzleStudio';

interface ArcadeRushViewProps {
  t: Translations;
  lang: Language;
  highScore: number;
  onFinishRun: (score: number, roundsCleared: number) => void;
  onLogError: (entry: ErrorEntry) => void;
  onBackToHub: () => void;
}

type RushChallenge =
  | { kind: 'chain'; data: ChainPuzzle }
  | { kind: 'pattern'; data: PatternPuzzle }
  | { kind: 'word'; data: WordProblem };

export const ArcadeRushView: React.FC<ArcadeRushViewProps> = ({
  t,
  lang,
  highScore,
  onFinishRun,
  onLogError,
  onBackToHub,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [roundsCleared, setRoundsCleared] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  const [challenge, setChallenge] = useState<RushChallenge | null>(null);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'hit' | 'miss'>('none');

  const nextChallenge = useCallback((clearedCount: number): RushChallenge => {
    const diff = clearedCount < 3 ? 'easy' : clearedCount < 7 ? 'medium' : 'hard';
    const roll = Math.random();
    if (roll < 0.45) {
      return { kind: 'chain', data: generateChainPuzzle(diff) };
    }
    if (roll < 0.78) {
      return { kind: 'pattern', data: generatePatternPuzzle(diff) };
    }
    return { kind: 'word', data: generateWordProblem(diff) };
  }, []);

  const startRush = () => {
    soundEngine.playClick();
    setPhase('playing');
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setRoundsCleared(0);
    setIsNewBest(false);
    setInputVal('');
    setFeedback('none');
    setChallenge(nextChallenge(0));
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        if (prev <= 11) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      setPhase('gameover');
      setIsNewBest(score > highScore);
      onFinishRun(score, roundsCleared);
      soundEngine.playSuccess();
    }
  }, [phase, timeLeft, score, highScore, roundsCleared, onFinishRun]);

  const multiplier = Math.min(4, Math.floor(combo / 2) + 1);

  const handleCorrect = () => {
    const nextCombo = combo + 1;
    const mult = Math.min(4, Math.floor(combo / 2) + 1);
    const pts = 25 * mult;
    soundEngine.playCombo(nextCombo);
    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    setScore((s) => s + pts);
    const nextCleared = roundsCleared + 1;
    setRoundsCleared(nextCleared);
    setFeedback('hit');
    setInputVal('');
    window.setTimeout(() => {
      setFeedback('none');
      setChallenge(nextChallenge(nextCleared));
    }, 180);
  };

  const handleWrong = (userAns: string, correctAns: string, summary: string, explanation: string) => {
    soundEngine.playError();
    setCombo(0);
    setFeedback('miss');
    if (challenge) {
      onLogError(
        createErrorEntry({
          category: challenge.kind === 'chain' ? 'math' : challenge.kind === 'pattern' ? 'puzzle' : 'word',
          subType: challenge.kind === 'word' ? challenge.data.domain : challenge.kind,
          difficulty: 'medium',
          promptSummary: summary,
          userAnswer: userAns,
          correctAnswer: correctAns,
          explanation,
        })
      );
    }
    window.setTimeout(() => setFeedback('none'), 350);
  };

  const handleNumericSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge || challenge.kind === 'pattern') return;
    const num = Number(inputVal.trim());
    if (inputVal.trim() === '' || Number.isNaN(num)) return;

    if (challenge.kind === 'chain') {
      const expr = `${challenge.data.start} ${challenge.data.steps
        .map((s) => `${s.op} ${s.value}`)
        .join(' ')}`;
      if (num === challenge.data.answer) {
        handleCorrect();
      } else {
        handleWrong(
          String(num),
          String(challenge.data.answer),
          expr,
          `${expr} = ${challenge.data.answer}`
        );
      }
    } else if (challenge.kind === 'word') {
      if (Math.abs(num - challenge.data.answer) <= challenge.data.tolerance) {
        handleCorrect();
      } else {
        handleWrong(
          String(num),
          String(challenge.data.answer),
          challenge.data.title[lang],
          challenge.data.explanation[lang].join(' → ')
        );
      }
    }
  };

  const handlePatternChoice = (idx: number) => {
    if (!challenge || challenge.kind !== 'pattern') return;
    if (idx === challenge.data.correctIndex) {
      handleCorrect();
    } else {
      handleWrong(
        `#${idx + 1}`,
        `#${challenge.data.correctIndex + 1}`,
        t.puzzle.tabs.pattern,
        challenge.data.ruleDescription[lang]
      );
    }
  };

  const handleSkip = () => {
    soundEngine.playClick();
    setCombo(0);
    setInputVal('');
    setChallenge(nextChallenge(roundsCleared));
  };

  return (
    <div className="space-y-6">
      {/* Top HUD */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Timer className={`w-5 h-5 ${timeLeft <= 10 && phase === 'playing' ? 'text-red-600' : 'text-blue-600'}`} />
            <span className={`text-2xl font-mono font-bold tabular-nums ${timeLeft <= 10 && phase === 'playing' ? 'text-red-600' : 'text-slate-900'}`}>
              {timeLeft}{t.common.seconds}
            </span>
          </div>

          <div className="text-sm text-slate-600 tabular-nums">
            {t.common.score}: <strong className="font-mono text-lg text-slate-900">{score}</strong>
          </div>

          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 tabular-nums">
            <Flame className="w-4 h-4" />
            <span>
              {t.common.combo} {multiplier}×
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBackToHub();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.common.backToHub}
        </button>
      </div>

      {/* Ready Screen */}
      {phase === 'ready' && (
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto">
            <Timer className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{t.arcade.readyTitle}</h2>
          <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
            {t.arcade.readyDesc}
          </p>
          {highScore > 0 && (
            <div className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
              {t.stats.bestArcade}: {highScore}
            </div>
          )}
          <button
            type="button"
            onClick={startRush}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            {t.arcade.startRun}
          </button>
        </div>
      )}

      {/* Active Play Arena */}
      {phase === 'playing' && challenge && (
        <div
          className={`bg-white rounded-xl border-2 p-6 sm:p-8 space-y-6 transition-colors ${
            feedback === 'hit'
              ? 'border-emerald-500'
              : feedback === 'miss'
              ? 'border-red-400'
              : 'border-slate-200'
          }`}
        >
          {challenge.kind === 'chain' && (
            <div className="space-y-6">
              <div className="text-xs font-semibold text-blue-700">{t.math.tabs.chain}</div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 py-4 px-3 rounded-xl bg-slate-50 border border-slate-200" dir="ltr">
                <span className="px-3.5 py-2 rounded-lg bg-blue-600 text-white font-mono text-xl font-bold tabular-nums">
                  {challenge.data.start}
                </span>
                {challenge.data.steps.map((s, i) => (
                  <React.Fragment key={i}>
                    <span className="text-slate-400">→</span>
                    <span className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {s.op === '-' ? '−' : s.op} {s.value}
                    </span>
                  </React.Fragment>
                ))}
                <span className="text-slate-400">=</span>
                <span className="px-3.5 py-2 rounded-lg bg-blue-50 border border-blue-200 font-mono text-xl font-bold text-blue-700">
                  ?
                </span>
              </div>

              <form onSubmit={handleNumericSubmit} className="flex gap-3 max-w-sm mx-auto">
                <input
                  type="number"
                  autoFocus
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder={t.common.yourAnswer}
                  className="flex-1 px-4 py-3 rounded-lg border border-slate-300 font-mono text-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
                >
                  {t.common.submit}
                </button>
              </form>
            </div>
          )}

          {challenge.kind === 'word' && (
            <div className="space-y-5">
              <div className="text-xs font-semibold text-emerald-700">
                {t.word.domains[challenge.data.domain]}
              </div>
              <p className="text-base sm:text-lg text-slate-800 leading-relaxed">
                {challenge.data.story[lang]}
              </p>
              <p className="font-semibold text-emerald-800">{challenge.data.question[lang]}</p>

              <form onSubmit={handleNumericSubmit} className="flex gap-3 max-w-sm">
                <input
                  type="number"
                  step="any"
                  autoFocus
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder={t.word.enterNumber}
                  className="flex-1 px-4 py-3 rounded-lg border border-slate-300 font-mono text-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  className="px-5 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  {t.common.submit}
                </button>
              </form>
            </div>
          )}

          {challenge.kind === 'pattern' && (
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div className="mx-auto grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-100 border border-slate-200 w-full max-w-[240px]" dir="ltr">
                {challenge.data.grid.map((row, r) =>
                  row.map((cell, c) => (
                    <div
                      key={`${r}_${c}`}
                      className={`aspect-square rounded-lg p-1.5 flex items-center justify-center ${
                        cell ? 'bg-white border border-slate-200' : 'bg-purple-50 border-2 border-dashed border-purple-400'
                      }`}
                    >
                      {cell ? (
                        <PatternCellGraphic cell={cell} uidPrefix={`arc_${r}_${c}`} />
                      ) : (
                        <span className="text-xl font-bold text-purple-600">?</span>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 gap-3" dir="ltr">
                {challenge.data.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePatternChoice(idx)}
                    className="h-20 rounded-xl p-2 flex items-center justify-center border border-slate-200 bg-white hover:border-purple-400 hover:bg-purple-50/40 cursor-pointer"
                  >
                    <div className="w-14 h-14">
                      <PatternCellGraphic cell={opt} uidPrefix={`arc_opt_${idx}`} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="text-xs font-medium">
              {feedback === 'hit' && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  {t.common.correct}
                </span>
              )}
              {feedback === 'miss' && (
                <span className="inline-flex items-center gap-1 text-red-600">
                  <XCircle className="w-4 h-4" />
                  {t.common.incorrect}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              {t.common.skip}
            </button>
          </div>
        </div>
      )}

      {/* Game Over Modal Card */}
      {phase === 'gameover' && (
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900">{t.arcade.gameOverTitle}</h2>
            {isNewBest && (
              <p className="text-sm font-semibold text-orange-600">{t.arcade.newHighScore}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto py-4 border-y border-slate-100">
            <div>
              <div className="text-xs text-slate-500">{t.common.score}</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">{score}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.arcade.roundsCleared}</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {roundsCleared}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.arcade.maxCombo}</div>
              <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {maxCombo}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startRush}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.common.playAgain}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToHub();
              }}
              className="px-6 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {t.common.backToHub}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
