import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
  SkipForward,
  Undo2,
  XCircle,
} from 'lucide-react';
import {
  generateChainPuzzle,
  generateEstimationPuzzle,
  generateTargetPuzzle,
} from '../engine/mentalMath';
import { Translations } from '../i18n/translations';
import {
  ChainPuzzle,
  Difficulty,
  ErrorEntry,
  EstimationPuzzle,
  Language,
  MathSubGame,
  TargetPuzzle,
} from '../types';
import { soundEngine } from '../utils/sound';
import { createErrorEntry } from '../utils/storage';

interface MentalMathArenaProps {
  t: Translations;
  lang: Language;
  difficulty: Difficulty;
  initialSubGame?: MathSubGame;
  forcedSubGame?: MathSubGame;
  seededRng?: () => number;
  hideTabs?: boolean;
  onSolved: (subType: MathSubGame, xp: number, firstTry: boolean) => void;
  onLogError: (entry: ErrorEntry) => void;
  onNextStage?: () => void;
}

interface CardItem {
  uid: string;
  value: number;
}

interface TargetHistoryStep {
  cardsSnapshot: CardItem[];
  label: string;
}

export const MentalMathArena: React.FC<MentalMathArenaProps> = ({
  t,
  difficulty,
  initialSubGame,
  forcedSubGame,
  seededRng,
  hideTabs = false,
  onSolved,
  onLogError,
  onNextStage,
}) => {
  const [subGame, setSubGame] = useState<MathSubGame>(forcedSubGame ?? initialSubGame ?? 'target');

  useEffect(() => {
    if (forcedSubGame) setSubGame(forcedSubGame);
  }, [forcedSubGame]);

  // --- Target Puzzle State ---
  const [targetPuzzle, setTargetPuzzle] = useState<TargetPuzzle>(() =>
    generateTargetPuzzle(difficulty, seededRng)
  );
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedFirstUid, setSelectedFirstUid] = useState<string | null>(null);
  const [selectedOp, setSelectedOp] = useState<'+' | '-' | '×' | '÷' | null>(null);
  const [targetHistory, setTargetHistory] = useState<TargetHistoryStep[]>([]);
  const [targetSolved, setTargetSolved] = useState(false);
  const [targetShowSolution, setTargetShowSolution] = useState(false);
  const [targetErrorMsg, setTargetErrorMsg] = useState<string | null>(null);

  // --- Chain Puzzle State ---
  const [chainPuzzle, setChainPuzzle] = useState<ChainPuzzle>(() =>
    generateChainPuzzle(difficulty, seededRng)
  );
  const [chainInput, setChainInput] = useState('');
  const [chainStatus, setChainStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [chainAttempts, setChainAttempts] = useState(0);

  // --- Estimation Puzzle State ---
  const [estPuzzle, setEstPuzzle] = useState<EstimationPuzzle>(() =>
    generateEstimationPuzzle(difficulty, seededRng)
  );
  const [estInput, setEstInput] = useState('');
  const [estStatus, setEstStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [estMarginPct, setEstMarginPct] = useState<number | null>(null);
  const [estShowHint, setEstShowHint] = useState(false);

  const initTargetCards = useCallback((puzzle: TargetPuzzle) => {
    setCards(puzzle.cards.map((v, i) => ({ uid: `c_${i}_${v}`, value: v })));
    setSelectedFirstUid(null);
    setSelectedOp(null);
    setTargetHistory([]);
    setTargetSolved(false);
    setTargetShowSolution(false);
    setTargetErrorMsg(null);
  }, []);

  const loadNewRound = useCallback(
    (kind: MathSubGame) => {
      if (kind === 'target') {
        const p = generateTargetPuzzle(difficulty, seededRng);
        setTargetPuzzle(p);
        initTargetCards(p);
      } else if (kind === 'chain') {
        setChainPuzzle(generateChainPuzzle(difficulty, seededRng));
        setChainInput('');
        setChainStatus('idle');
        setChainAttempts(0);
      } else {
        setEstPuzzle(generateEstimationPuzzle(difficulty, seededRng));
        setEstInput('');
        setEstStatus('idle');
        setEstMarginPct(null);
        setEstShowHint(false);
      }
    },
    [difficulty, seededRng, initTargetCards]
  );

  useEffect(() => {
    initTargetCards(targetPuzzle);
  }, [targetPuzzle, initTargetCards]);

  useEffect(() => {
    loadNewRound(subGame);
  }, [difficulty, subGame]);

  // --- Target Card Interactions ---
  const handleCardClick = (uid: string) => {
    if (targetSolved) return;
    soundEngine.playClick();
    setTargetErrorMsg(null);

    if (!selectedFirstUid) {
      setSelectedFirstUid(uid);
      return;
    }

    if (selectedFirstUid === uid) {
      setSelectedFirstUid(null);
      setSelectedOp(null);
      return;
    }

    if (!selectedOp) {
      setSelectedFirstUid(uid);
      return;
    }

    const cardA = cards.find((c) => c.uid === selectedFirstUid);
    const cardB = cards.find((c) => c.uid === uid);
    if (!cardA || !cardB) return;

    let result: number | null = null;
    if (selectedOp === '+') result = cardA.value + cardB.value;
    else if (selectedOp === '-') {
      if (cardA.value - cardB.value < 0) {
        soundEngine.playError();
        setTargetErrorMsg(`${cardA.value} − ${cardB.value} < 0`);
        setSelectedFirstUid(null);
        setSelectedOp(null);
        return;
      }
      result = cardA.value - cardB.value;
    } else if (selectedOp === '×') result = cardA.value * cardB.value;
    else if (selectedOp === '÷') {
      if (cardB.value === 0 || cardA.value % cardB.value !== 0) {
        soundEngine.playError();
        setTargetErrorMsg(`${cardA.value} ÷ ${cardB.value}`);
        setSelectedFirstUid(null);
        setSelectedOp(null);
        return;
      }
      result = cardA.value / cardB.value;
    }

    if (result === null) return;

    const newCard: CardItem = {
      uid: `m_${Date.now()}_${Math.random()}`,
      value: result,
    };
    const nextCards = cards.filter((c) => c.uid !== cardA.uid && c.uid !== cardB.uid);
    nextCards.push(newCard);

    setTargetHistory((prev) => [
      ...prev,
      {
        cardsSnapshot: cards,
        label: `${cardA.value} ${selectedOp} ${cardB.value} = ${result}`,
      },
    ]);
    setCards(nextCards);
    setSelectedFirstUid(null);
    setSelectedOp(null);

    if (result === targetPuzzle.target) {
      soundEngine.playSuccess();
      setTargetSolved(true);
      onSolved('target', 25, !targetShowSolution);
    } else {
      soundEngine.playPlace();
    }
  };

  const handleTargetUndo = () => {
    if (targetHistory.length === 0 || targetSolved) return;
    soundEngine.playClick();
    const last = targetHistory[targetHistory.length - 1];
    setCards(last.cardsSnapshot);
    setTargetHistory((prev) => prev.slice(0, -1));
    setSelectedFirstUid(null);
    setSelectedOp(null);
    setTargetErrorMsg(null);
  };

  const handleTargetSkip = () => {
    soundEngine.playError();
    onLogError(
      createErrorEntry({
        category: 'math',
        subType: 'target',
        difficulty,
        promptSummary: `${t.math.target.targetLabel}: ${targetPuzzle.target} (${targetPuzzle.cards.join(', ')})`,
        userAnswer: t.common.skip,
        correctAnswer: targetPuzzle.solutionSteps.join(' · '),
        explanation: targetPuzzle.solutionSteps.join(' → '),
      })
    );
    loadNewRound('target');
  };

  // --- Chain Submission ---
  const handleChainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chainStatus === 'correct') return;
    const val = Number(chainInput.trim());
    if (chainInput.trim() === '' || Number.isNaN(val)) return;

    if (val === chainPuzzle.answer) {
      soundEngine.playSuccess();
      setChainStatus('correct');
      onSolved('chain', 20, chainAttempts === 0);
    } else {
      soundEngine.playError();
      setChainStatus('wrong');
      setChainAttempts((a) => a + 1);
      if (chainAttempts === 0) {
        const expr = `${chainPuzzle.start} ${chainPuzzle.steps
          .map((s) => `${s.op} ${s.value}`)
          .join(' ')}`;
        onLogError(
          createErrorEntry({
            category: 'math',
            subType: 'chain',
            difficulty,
            promptSummary: expr,
            userAnswer: String(val),
            correctAnswer: String(chainPuzzle.answer),
            explanation: `${expr} = ${chainPuzzle.answer}`,
          })
        );
      }
    }
  };

  // --- Estimation Submission ---
  const handleEstimationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (estStatus === 'correct') return;
    const val = Number(estInput.trim());
    if (estInput.trim() === '' || Number.isNaN(val) || estPuzzle.exactAnswer === 0) return;

    const diffPct = Math.abs((val - estPuzzle.exactAnswer) / estPuzzle.exactAnswer) * 100;
    const roundedMargin = Math.round(diffPct * 10) / 10;
    setEstMarginPct(roundedMargin);

    if (diffPct <= estPuzzle.tolerancePercent) {
      soundEngine.playSuccess();
      setEstStatus('correct');
      onSolved('estimation', 20, true);
    } else {
      soundEngine.playError();
      setEstStatus('wrong');
      onLogError(
        createErrorEntry({
          category: 'math',
          subType: 'estimation',
          difficulty,
          promptSummary: estPuzzle.expression,
          userAnswer: `${val} (±${roundedMargin}%)`,
          correctAnswer: String(estPuzzle.exactAnswer),
          explanation: `${estPuzzle.hintFormula} · ${t.common.exactAnswer}: ${estPuzzle.exactAnswer}`,
        })
      );
    }
  };

  const targetPromptText = !selectedFirstUid
    ? t.math.target.selectFirst
    : !selectedOp
    ? t.math.target.selectOperator
    : t.math.target.selectSecond;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.math.title}</h2>
          <p className="text-sm text-slate-500 mt-1">
            {subGame === 'target'
              ? t.math.target.rule
              : subGame === 'chain'
              ? t.math.chain.rule
              : t.math.estimation.rule}
          </p>
        </div>

        {!hideTabs && (
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
            {(['target', 'chain', 'estimation'] as MathSubGame[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSubGame(tab);
                }}
                className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subGame === tab
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.math.tabs[tab]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* 1. TARGET NUMBER CARDS                                            */}
      {/* ================================================================= */}
      {subGame === 'target' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <span className="text-xs font-medium text-slate-500">{t.math.target.targetLabel}</span>
              <div className="text-4xl sm:text-5xl font-bold text-blue-600 font-mono tabular-nums mt-1">
                {targetPuzzle.target}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTargetUndo}
                disabled={targetHistory.length === 0 || targetSolved}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
                {t.common.undo}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  initTargetCards(targetPuzzle);
                }}
                disabled={targetSolved}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t.common.reset}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTargetShowSolution((s) => !s);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                {t.common.showSolution}
              </button>
            </div>
          </div>

          {/* Interactive status prompt */}
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">{targetPromptText}</span>
            {targetErrorMsg && (
              <span className="text-red-600 font-mono tabular-nums flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                {targetErrorMsg}
              </span>
            )}
          </div>

          {/* Number Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3" dir="ltr">
            {cards.map((card) => {
              const isSelected = selectedFirstUid === card.uid;
              const isTargetMatch = card.value === targetPuzzle.target;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardClick(card.uid)}
                  className={`h-20 rounded-xl font-mono text-2xl font-bold tabular-nums transition-all duration-150 cursor-pointer border-2 ${
                    isTargetMatch
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 scale-[1.02]'
                      : isSelected
                      ? 'bg-blue-600 border-blue-600 text-white -translate-y-0.5 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40'
                  }`}
                >
                  {card.value}
                </button>
              );
            })}
          </div>

          {/* Operators */}
          <div className="flex items-center justify-center gap-3" dir="ltr">
            {(['+', '-', '×', '÷'] as const).map((op) => {
              const active = selectedOp === op;
              return (
                <button
                  key={op}
                  type="button"
                  disabled={!selectedFirstUid || targetSolved}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedOp(op);
                  }}
                  className={`w-14 h-12 rounded-xl font-mono text-xl font-bold transition-colors cursor-pointer disabled:opacity-35 border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50'
                  }`}
                >
                  {op === '-' ? '−' : op}
                </button>
              );
            })}
          </div>

          {/* Operation History */}
          {targetHistory.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <div className="text-xs font-medium text-slate-500 mb-2">
                {t.math.target.history}
              </div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {targetHistory.map((step, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-sm text-slate-800 tabular-nums"
                  >
                    {step.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Optional Solution Reveal */}
          {targetShowSolution && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-700">{t.common.solution}</div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {targetPuzzle.solutionSteps.map((s, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded-md font-mono text-sm text-slate-800"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Success / Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {targetSolved ? (
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>{t.math.target.reached}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleTargetSkip}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                {t.common.skip}
              </button>
            )}

            {targetSolved && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (onNextStage) onNextStage();
                  else loadNewRound('target');
                }}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.common.nextRound}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. RAPID CALCULATION CHAIN                                        */}
      {/* ================================================================= */}
      {subGame === 'chain' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-3 py-6 px-4 rounded-xl bg-slate-50 border border-slate-200" dir="ltr">
            <div className="flex flex-col items-center px-4 py-2.5 rounded-lg bg-blue-600 text-white min-w-[72px]">
              <span className="text-[11px] font-medium opacity-85">{t.math.chain.startLabel}</span>
              <span className="text-2xl font-bold font-mono tabular-nums">{chainPuzzle.start}</span>
            </div>

            {chainPuzzle.steps.map((st, idx) => (
              <React.Fragment key={idx}>
                <span className="text-slate-400 font-bold">→</span>
                <div className="px-4 py-3 rounded-lg bg-white border border-slate-200 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {st.op === '-' ? '−' : st.op} {st.value}
                </div>
              </React.Fragment>
            ))}

            <span className="text-slate-400 font-bold">=</span>
            <div className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 font-mono text-2xl font-bold text-blue-700 min-w-[72px] text-center tabular-nums">
              {chainStatus === 'correct' ? chainPuzzle.answer : '?'}
            </div>
          </div>

          <form onSubmit={handleChainSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-md mx-auto">
            <input
              type="number"
              value={chainInput}
              onChange={(e) => {
                setChainInput(e.target.value);
                if (chainStatus === 'wrong') setChainStatus('idle');
              }}
              disabled={chainStatus === 'correct'}
              placeholder={t.math.chain.finalPrompt}
              className="flex-1 px-4 py-3 rounded-lg border border-slate-300 text-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {chainStatus !== 'correct' ? (
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.common.submit}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (onNextStage) onNextStage();
                  else loadNewRound('chain');
                }}
                className="px-6 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.common.nextRound}
              </button>
            )}
          </form>

          {chainStatus === 'wrong' && (
            <div className="flex items-center justify-center gap-2 text-red-600 text-sm font-medium">
              <XCircle className="w-4 h-4" />
              <span>{t.common.incorrect} — {t.common.tryAgain}</span>
            </div>
          )}

          {chainStatus === 'correct' && (
            <div className="space-y-2 text-center">
              <div className="inline-flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>{t.common.correct}</span>
              </div>
              <div className="text-xs text-slate-500 font-mono tabular-nums" dir="ltr">
                {chainPuzzle.intermediateValues.join(' → ')}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. ESTIMATION CHALLENGE                                           */}
      {/* ================================================================= */}
      {subGame === 'estimation' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2 py-6 px-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">
              {t.math.estimation.tolerance}: ±{estPuzzle.tolerancePercent}%
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-slate-900 tabular-nums" dir="ltr">
              {estPuzzle.expression} ≈ ?
            </div>
          </div>

          <form onSubmit={handleEstimationSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-md mx-auto">
            <input
              type="number"
              step="any"
              value={estInput}
              onChange={(e) => setEstInput(e.target.value)}
              disabled={estStatus === 'correct'}
              placeholder={t.common.yourAnswer}
              className="flex-1 px-4 py-3 rounded-lg border border-slate-300 text-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {estStatus !== 'correct' ? (
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.common.submit}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (onNextStage) onNextStage();
                  else loadNewRound('estimation');
                }}
                className="px-6 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.common.nextRound}
              </button>
            )}
          </form>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setEstShowHint((h) => !h);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              {t.common.hint}
            </button>
          </div>

          {estShowHint && (
            <div className="max-w-md mx-auto p-3.5 rounded-lg bg-blue-50 border border-blue-100 text-center font-mono text-sm text-blue-900" dir="ltr">
              {estPuzzle.hintFormula}
            </div>
          )}

          {estMarginPct !== null && (
            <div
              className={`max-w-md mx-auto p-4 rounded-xl border text-sm space-y-1.5 ${
                estStatus === 'correct'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="font-semibold flex items-center gap-2">
                {estStatus === 'correct' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
                <span>
                  {estStatus === 'correct' ? t.math.estimation.withinBand : t.math.estimation.outsideBand}
                </span>
              </div>
              <div className="flex items-center justify-between font-mono tabular-nums text-xs">
                <span>
                  {t.common.exactAnswer}: {estPuzzle.exactAnswer.toLocaleString('en-US')}
                </span>
                <span>
                  {t.math.estimation.margin}: ±{estMarginPct}%
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
