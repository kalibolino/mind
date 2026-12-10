import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eraser,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Undo2,
  XCircle,
} from 'lucide-react';
import {
  charToSegments,
  evaluateMatchstickBoard,
  findSudokuConflicts,
  generateMatchstickPuzzle,
  generatePatternPuzzle,
  generateSlidingPuzzle,
  generateSudokuPuzzle,
  isSlidingSolved,
} from '../engine/puzzles';
import { Translations } from '../i18n/translations';
import {
  Difficulty,
  ErrorEntry,
  Language,
  MatchstickPuzzle,
  PatternCell,
  PatternPuzzle,
  PuzzleSubGame,
  SlidingPuzzle,
  SudokuPuzzle,
} from '../types';
import { soundEngine } from '../utils/sound';
import { createErrorEntry } from '../utils/storage';

interface BuzzleStudioProps {
  t: Translations;
  lang: Language;
  difficulty: Difficulty;
  initialSubGame?: PuzzleSubGame;
  forcedSubGame?: PuzzleSubGame;
  seededRng?: () => number;
  hideTabs?: boolean;
  onSolved: (subType: PuzzleSubGame, xp: number, firstTry: boolean) => void;
  onLogError: (entry: ErrorEntry) => void;
  onNextStage?: () => void;
}

// ============================================================================
// PATTERN CELL SVG RENDERER
// ============================================================================

const PATTERN_COLORS = ['#7C3AED', '#0F172A', '#0284C7'] as const;

export const PatternCellGraphic: React.FC<{ cell: PatternCell; uidPrefix: string }> = ({
  cell,
  uidPrefix,
}) => {
  const color = PATTERN_COLORS[cell.colorIndex];
  const patternId = `stripe_${uidPrefix}_${cell.colorIndex}`;
  const fillAttr =
    cell.fill === 'solid'
      ? color
      : cell.fill === 'outline'
      ? 'none'
      : `url(#${patternId})`;

  const positions =
    cell.count === 1
      ? [[50, 50]]
      : cell.count === 2
      ? [
          [32, 50],
          [68, 50],
        ]
      : cell.count === 3
      ? [
          [50, 30],
          [30, 68],
          [70, 68],
        ]
      : [
          [32, 32],
          [68, 32],
          [32, 68],
          [68, 68],
        ];

  const r = cell.count === 1 ? 26 : cell.count === 2 ? 17 : 14;

  const renderShape = (cx: number, cy: number, idx: number) => {
    const transform = `rotate(${cell.rotation} ${cx} ${cy})`;
    if (cell.shape === 'circle') {
      return (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={r}
          fill={fillAttr}
          stroke={color}
          strokeWidth={3}
        />
      );
    }
    if (cell.shape === 'square') {
      return (
        <rect
          key={idx}
          x={cx - r}
          y={cy - r}
          width={r * 2}
          height={r * 2}
          rx={3}
          transform={transform}
          fill={fillAttr}
          stroke={color}
          strokeWidth={3}
        />
      );
    }
    if (cell.shape === 'triangle') {
      const h = r * 1.15;
      const pts = `${cx},${cy - h} ${cx + h},${cy + h * 0.85} ${cx - h},${cy + h * 0.85}`;
      return (
        <polygon
          key={idx}
          points={pts}
          transform={transform}
          fill={fillAttr}
          stroke={color}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      );
    }
    if (cell.shape === 'diamond') {
      const pts = `${cx},${cy - r * 1.15} ${cx + r * 0.9},${cy} ${cx},${cy + r * 1.15} ${cx - r * 0.9},${cy}`;
      return (
        <polygon
          key={idx}
          points={pts}
          transform={transform}
          fill={fillAttr}
          stroke={color}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      );
    }
    // hexagon
    const hexPts = Array.from({ length: 6 }, (_, k) => {
      const ang = (Math.PI / 3) * k - Math.PI / 2;
      return `${cx + r * 1.1 * Math.cos(ang)},${cy + r * 1.1 * Math.sin(ang)}`;
    }).join(' ');
    return (
      <polygon
        key={idx}
        points={hexPts}
        transform={transform}
        fill={fillAttr}
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    );
  };

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <defs>
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="8" stroke={color} strokeWidth="3.5" />
        </pattern>
      </defs>
      {positions.map(([cx, cy], idx) => renderShape(cx, cy, idx))}
    </svg>
  );
};

// ============================================================================
// MATCHSTICK SEGMENT SVG COORDINATES
// ============================================================================

const DIGIT_SEG_GEOM: Array<{ x1: number; y1: number; x2: number; y2: number }> = [
  { x1: 18, y1: 12, x2: 62, y2: 12 }, // 0: top
  { x1: 66, y1: 16, x2: 66, y2: 56 }, // 1: top-right
  { x1: 66, y1: 64, x2: 66, y2: 104 }, // 2: bottom-right
  { x1: 18, y1: 108, x2: 62, y2: 108 }, // 3: bottom
  { x1: 14, y1: 64, x2: 14, y2: 104 }, // 4: bottom-left
  { x1: 14, y1: 16, x2: 14, y2: 56 }, // 5: top-left
  { x1: 18, y1: 60, x2: 62, y2: 60 }, // 6: middle
];

const OP_SEG_GEOM: Array<{ x1: number; y1: number; x2: number; y2: number }> = [
  { x1: 14, y1: 60, x2: 56, y2: 60 }, // 0: horizontal
  { x1: 35, y1: 38, x2: 35, y2: 82 }, // 1: vertical
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const BuzzleStudio: React.FC<BuzzleStudioProps> = ({
  t,
  lang,
  difficulty,
  initialSubGame,
  forcedSubGame,
  seededRng,
  hideTabs = false,
  onSolved,
  onLogError,
  onNextStage,
}) => {
  const [subGame, setSubGame] = useState<PuzzleSubGame>(forcedSubGame ?? initialSubGame ?? 'sliding');

  useEffect(() => {
    if (forcedSubGame) setSubGame(forcedSubGame);
  }, [forcedSubGame]);

  // --- 1. Sliding Tile State ---
  const [slidingSize, setSlidingSize] = useState<3 | 4>(
    difficulty === 'hard' || difficulty === 'master' ? 4 : 3
  );
  const [slidingPuzzle, setSlidingPuzzle] = useState<SlidingPuzzle>(() =>
    generateSlidingPuzzle(difficulty, seededRng, difficulty === 'hard' || difficulty === 'master' ? 4 : 3)
  );
  const [board, setBoard] = useState<number[]>(slidingPuzzle.initialBoard);
  const [slidingMoves, setSlidingMoves] = useState(0);
  const [slidingSolved, setSlidingSolved] = useState(false);

  // --- 2. Mini-Sudoku State ---
  const [sudokuSize, setSudokuSize] = useState<4 | 6>(
    difficulty === 'hard' || difficulty === 'master' ? 6 : 4
  );
  const [sudokuPuzzle, setSudokuPuzzle] = useState<SudokuPuzzle>(() =>
    generateSudokuPuzzle(difficulty, seededRng, difficulty === 'hard' || difficulty === 'master' ? 6 : 4)
  );
  const [sudokuGrid, setSudokuGrid] = useState<(number | null)[][]>(() =>
    sudokuPuzzle.puzzle.map((r) => [...r])
  );
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [sudokuSolved, setSudokuSolved] = useState(false);
  const [sudokuHintsUsed, setSudokuHintsUsed] = useState(0);

  // --- 3. Pattern Matrix State ---
  const [patternPuzzle, setPatternPuzzle] = useState<PatternPuzzle>(() =>
    generatePatternPuzzle(difficulty, seededRng)
  );
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [patternStatus, setPatternStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [patternAttempts, setPatternAttempts] = useState(0);

  // --- 4. Matchstick Puzzle State ---
  const [matchPuzzle, setMatchPuzzle] = useState<MatchstickPuzzle>(() =>
    generateMatchstickPuzzle(difficulty, seededRng)
  );
  const [matchTokens, setMatchTokens] = useState<
    Array<{ type: 'digit' | 'op' | 'eq'; segs: boolean[] }>
  >([]);
  const [initialMatchTokens, setInitialMatchTokens] = useState<
    Array<{ type: 'digit' | 'op' | 'eq'; segs: boolean[] }>
  >([]);
  const [holdingStick, setHoldingStick] = useState(false);
  const [matchSolved, setMatchSolved] = useState(false);
  const [matchShowHint, setMatchShowHint] = useState(false);
  const [matchHistory, setMatchHistory] = useState<
    Array<{ tokens: Array<{ type: 'digit' | 'op' | 'eq'; segs: boolean[] }>; holding: boolean }>
  >([]);

  const initMatchBoard = useCallback((puzzle: MatchstickPuzzle) => {
    const built = puzzle.tokens.map((ch) => ({
      type: (ch === '=' ? 'eq' : ch === '+' || ch === '-' ? 'op' : 'digit') as 'digit' | 'op' | 'eq',
      segs: charToSegments(ch),
    }));
    setMatchTokens(built.map((t) => ({ ...t, segs: [...t.segs] })));
    setInitialMatchTokens(built.map((t) => ({ ...t, segs: [...t.segs] })));
    setHoldingStick(false);
    setMatchSolved(false);
    setMatchShowHint(false);
    setMatchHistory([]);
  }, []);

  const loadSliding = useCallback(
    (sz: 3 | 4) => {
      const p = generateSlidingPuzzle(difficulty, seededRng, sz);
      setSlidingPuzzle(p);
      setBoard([...p.initialBoard]);
      setSlidingMoves(0);
      setSlidingSolved(false);
    },
    [difficulty, seededRng]
  );

  const loadSudoku = useCallback(
    (sz: 4 | 6) => {
      const p = generateSudokuPuzzle(difficulty, seededRng, sz);
      setSudokuPuzzle(p);
      setSudokuGrid(p.puzzle.map((r) => [...r]));
      setSelectedCell(null);
      setSudokuSolved(false);
      setSudokuHintsUsed(0);
    },
    [difficulty, seededRng]
  );

  const loadPattern = useCallback(() => {
    setPatternPuzzle(generatePatternPuzzle(difficulty, seededRng));
    setSelectedOption(null);
    setPatternStatus('idle');
    setPatternAttempts(0);
  }, [difficulty, seededRng]);

  const loadMatchstick = useCallback(() => {
    const p = generateMatchstickPuzzle(difficulty, seededRng);
    setMatchPuzzle(p);
    initMatchBoard(p);
  }, [difficulty, seededRng, initMatchBoard]);

  useEffect(() => {
    initMatchBoard(matchPuzzle);
  }, [matchPuzzle, initMatchBoard]);

  useEffect(() => {
    const defaultSlideSize: 3 | 4 = difficulty === 'hard' || difficulty === 'master' ? 4 : 3;
    const defaultSudokuSize: 4 | 6 = difficulty === 'hard' || difficulty === 'master' ? 6 : 4;
    setSlidingSize(defaultSlideSize);
    setSudokuSize(defaultSudokuSize);
    loadSliding(defaultSlideSize);
    loadSudoku(defaultSudokuSize);
    loadPattern();
    loadMatchstick();
  }, [difficulty]);

  // --- Sliding Tile Logic ---
  const slideTileAt = useCallback(
    (idx: number) => {
      if (slidingSolved) return;
      const emptyIdx = board.indexOf(0);
      const sz = slidingPuzzle.size;
      const r1 = Math.floor(idx / sz);
      const c1 = idx % sz;
      const r2 = Math.floor(emptyIdx / sz);
      const c2 = emptyIdx % sz;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      const next = [...board];
      [next[emptyIdx], next[idx]] = [next[idx], next[emptyIdx]];
      setBoard(next);
      setSlidingMoves((m) => m + 1);

      if (isSlidingSolved(next)) {
        soundEngine.playSuccess();
        setSlidingSolved(true);
        onSolved('sliding', sz === 4 ? 45 : 25, true);
      } else {
        soundEngine.playPlace();
      }
    },
    [board, slidingPuzzle.size, slidingSolved, onSolved]
  );

  // Keyboard arrow support for sliding puzzle
  useEffect(() => {
    if (subGame !== 'sliding' || slidingSolved) return;
    const onKey = (e: KeyboardEvent) => {
      const emptyIdx = board.indexOf(0);
      const sz = slidingPuzzle.size;
      const r = Math.floor(emptyIdx / sz);
      const c = emptyIdx % sz;
      let targetIdx = -1;
      if (e.key === 'ArrowUp' && r < sz - 1) targetIdx = emptyIdx + sz;
      else if (e.key === 'ArrowDown' && r > 0) targetIdx = emptyIdx - sz;
      else if (e.key === 'ArrowLeft' && c < sz - 1) targetIdx = emptyIdx + 1;
      else if (e.key === 'ArrowRight' && c > 0) targetIdx = emptyIdx - 1;
      if (targetIdx !== -1) {
        e.preventDefault();
        slideTileAt(targetIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subGame, slidingSolved, board, slidingPuzzle.size, slideTileAt]);

  // --- Sudoku Logic ---
  const sudokuConflicts = useMemo(
    () => findSudokuConflicts(sudokuGrid, sudokuPuzzle.boxRows, sudokuPuzzle.boxCols),
    [sudokuGrid, sudokuPuzzle.boxRows, sudokuPuzzle.boxCols]
  );

  const hasAnyConflict = useMemo(
    () => sudokuConflicts.some((row) => row.some(Boolean)),
    [sudokuConflicts]
  );

  const handleSudokuInput = (val: number | null) => {
    if (!selectedCell || sudokuSolved) return;
    const [r, c] = selectedCell;
    if (sudokuPuzzle.puzzle[r][c] !== null) return; // fixed clue

    const next = sudokuGrid.map((row) => [...row]);
    next[r][c] = val;
    setSudokuGrid(next);

    const conflicts = findSudokuConflicts(next, sudokuPuzzle.boxRows, sudokuPuzzle.boxCols);
    const anyConflict = conflicts.some((row) => row.some(Boolean));
    if (anyConflict) {
      soundEngine.playError();
    } else {
      soundEngine.playPlace();
    }

    const allFilled = next.every((row) => row.every((cell) => cell !== null));
    if (allFilled && !anyConflict) {
      soundEngine.playSuccess();
      setSudokuSolved(true);
      onSolved('sudoku', sudokuPuzzle.size === 6 ? 45 : 25, sudokuHintsUsed === 0);
    }
  };

  const handleSudokuHint = () => {
    if (sudokuSolved) return;
    const empties: Array<[number, number]> = [];
    for (let r = 0; r < sudokuPuzzle.size; r++) {
      for (let c = 0; c < sudokuPuzzle.size; c++) {
        if (sudokuGrid[r][c] === null || sudokuGrid[r][c] !== sudokuPuzzle.solution[r][c]) {
          empties.push([r, c]);
        }
      }
    }
    if (empties.length === 0) return;
    soundEngine.playClick();
    const [r, c] = empties[0];
    const next = sudokuGrid.map((row) => [...row]);
    next[r][c] = sudokuPuzzle.solution[r][c];
    setSudokuGrid(next);
    setSelectedCell([r, c]);
    setSudokuHintsUsed((h) => h + 1);

    const conflicts = findSudokuConflicts(next, sudokuPuzzle.boxRows, sudokuPuzzle.boxCols);
    if (next.every((row) => row.every((v) => v !== null)) && !conflicts.some((row) => row.some(Boolean))) {
      soundEngine.playSuccess();
      setSudokuSolved(true);
      onSolved('sudoku', sudokuPuzzle.size === 6 ? 45 : 25, false);
    }
  };

  // --- Pattern Matrix Logic ---
  const handleSelectPatternOption = (idx: number) => {
    if (patternStatus === 'correct') return;
    setSelectedOption(idx);
    if (idx === patternPuzzle.correctIndex) {
      soundEngine.playSuccess();
      setPatternStatus('correct');
      onSolved('pattern', 25, patternAttempts === 0);
    } else {
      soundEngine.playError();
      setPatternStatus('wrong');
      setPatternAttempts((a) => a + 1);
      if (patternAttempts === 0) {
        onLogError(
          createErrorEntry({
            category: 'puzzle',
            subType: 'pattern',
            difficulty,
            promptSummary: `${t.puzzle.tabs.pattern} (${t.difficulties[difficulty]})`,
            userAnswer: `#${idx + 1}`,
            correctAnswer: `#${patternPuzzle.correctIndex + 1}`,
            explanation: patternPuzzle.ruleDescription[lang],
          })
        );
      }
    }
  };

  // --- Matchstick Logic ---
  const matchMovesUsed = useMemo(() => {
    if (matchTokens.length !== initialMatchTokens.length) return 0;
    let removed = 0;
    let added = 0;
    for (let i = 0; i < matchTokens.length; i++) {
      for (let s = 0; s < matchTokens[i].segs.length; s++) {
        if (initialMatchTokens[i].segs[s] && !matchTokens[i].segs[s]) removed++;
        if (!initialMatchTokens[i].segs[s] && matchTokens[i].segs[s]) added++;
      }
    }
    return Math.max(removed, added);
  }, [matchTokens, initialMatchTokens]);

  const matchEval = useMemo(() => evaluateMatchstickBoard(matchTokens), [matchTokens]);

  const handleSegmentClick = (tokenIdx: number, segIdx: number) => {
    if (matchSolved) return;
    const isLit = matchTokens[tokenIdx].segs[segIdx];

    if (!holdingStick) {
      if (!isLit) return;
      // Check if picking up this stick would exceed movesAllowed
      const wasInitiallyLit = initialMatchTokens[tokenIdx].segs[segIdx];
      if (wasInitiallyLit && matchMovesUsed >= matchPuzzle.movesAllowed) {
        soundEngine.playError();
        return;
      }
      soundEngine.playClick();
      setMatchHistory((prev) => [
        ...prev,
        {
          tokens: matchTokens.map((tk) => ({ ...tk, segs: [...tk.segs] })),
          holding: holdingStick,
        },
      ]);
      const next = matchTokens.map((tk, i) =>
        i === tokenIdx
          ? { ...tk, segs: tk.segs.map((v, j) => (j === segIdx ? false : v)) }
          : tk
      );
      setMatchTokens(next);
      setHoldingStick(true);
    } else {
      if (isLit) return;
      soundEngine.playPlace();
      setMatchHistory((prev) => [
        ...prev,
        {
          tokens: matchTokens.map((tk) => ({ ...tk, segs: [...tk.segs] })),
          holding: holdingStick,
        },
      ]);
      const next = matchTokens.map((tk, i) =>
        i === tokenIdx
          ? { ...tk, segs: tk.segs.map((v, j) => (j === segIdx ? true : v)) }
          : tk
      );
      setMatchTokens(next);
      setHoldingStick(false);

      const res = evaluateMatchstickBoard(next);
      if (res.isRecognized && res.isTrue) {
        soundEngine.playSuccess();
        setMatchSolved(true);
        onSolved('matchstick', matchPuzzle.movesAllowed === 2 ? 40 : 25, !matchShowHint);
      }
    }
  };

  const handleMatchUndo = () => {
    if (matchHistory.length === 0 || matchSolved) return;
    soundEngine.playClick();
    const last = matchHistory[matchHistory.length - 1];
    setMatchTokens(last.tokens);
    setHoldingStick(last.holding);
    setMatchHistory((prev) => prev.slice(0, -1));
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t.puzzle.title}</h2>
          <p className="text-sm text-slate-500 mt-1">
            {subGame === 'sliding'
              ? t.puzzle.sliding.rule
              : subGame === 'sudoku'
              ? t.puzzle.sudoku.rule
              : subGame === 'pattern'
              ? t.puzzle.pattern.rule
              : t.puzzle.matchstick.rule}
          </p>
        </div>

        {!hideTabs && (
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
            {(['sliding', 'sudoku', 'pattern', 'matchstick'] as PuzzleSubGame[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSubGame(tab);
                }}
                className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subGame === tab
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.puzzle.tabs[tab]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* 1. SLIDING NUMBER TILE PUZZLE                                     */}
      {/* ================================================================= */}
      {subGame === 'sliding' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-sm text-slate-600 tabular-nums">
              <span>
                {t.common.moves}: <strong className="text-slate-900 font-mono">{slidingMoves}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.common.par}: <strong className="text-slate-900 font-mono">{slidingPuzzle.parMoves}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!hideTabs && (
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {([3, 4] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSlidingSize(sz);
                        loadSliding(sz);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono font-semibold rounded transition-colors cursor-pointer ${
                        slidingSize === sz ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {sz}×{sz}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setBoard([...slidingPuzzle.initialBoard]);
                  setSlidingMoves(0);
                  setSlidingSolved(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t.common.reset}
              </button>
            </div>
          </div>

          <div
            className="mx-auto grid gap-2.5 p-3 rounded-xl bg-slate-100 border border-slate-200 max-w-sm"
            dir="ltr"
            style={{
              gridTemplateColumns: `repeat(${slidingPuzzle.size}, minmax(0, 1fr))`,
            }}
          >
            {board.map((val, idx) => {
              const isCorrectSpot = val !== 0 && val === idx + 1;
              if (val === 0) {
                return (
                  <div
                    key={`empty_${idx}`}
                    className="aspect-square rounded-lg bg-slate-200/60 border border-dashed border-slate-300"
                  />
                );
              }
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => slideTileAt(idx)}
                  className={`aspect-square rounded-lg font-mono text-2xl font-bold tabular-nums transition-transform duration-150 active:scale-95 cursor-pointer border ${
                    slidingSolved
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : isCorrectSpot
                      ? 'bg-purple-50 text-purple-800 border-purple-300 hover:bg-purple-100'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-purple-400 shadow-sm'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>

          {slidingSolved && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>{t.puzzle.sliding.solvedMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (onNextStage) onNextStage();
                  else loadSliding(slidingSize);
                }}
                className="px-5 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                {t.common.nextRound}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. MINI-SUDOKU / LATIN SQUARE                                     */}
      {/* ================================================================= */}
      {subGame === 'sudoku' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {hasAnyConflict && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {t.puzzle.sudoku.conflictWarning}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!hideTabs && (
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {([4, 6] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSudokuSize(sz);
                        loadSudoku(sz);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono font-semibold rounded transition-colors cursor-pointer ${
                        sudokuSize === sz ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {sz}×{sz}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={handleSudokuHint}
                disabled={sudokuSolved}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
              >
                <Lightbulb className="w-4 h-4 text-purple-600" />
                {t.common.hint}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSudokuGrid(sudokuPuzzle.puzzle.map((r) => [...r]));
                  setSudokuSolved(false);
                }}
                disabled={sudokuSolved}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
              >
                <RotateCcw className="w-4 h-4" />
                {t.common.reset}
              </button>
            </div>
          </div>

          {/* Grid */}
          <div
            className="mx-auto grid border-2 border-slate-800 rounded-lg overflow-hidden max-w-sm bg-white"
            dir="ltr"
            style={{
              gridTemplateColumns: `repeat(${sudokuPuzzle.size}, minmax(0, 1fr))`,
            }}
          >
            {sudokuGrid.map((row, r) =>
              row.map((val, c) => {
                const isFixed = sudokuPuzzle.puzzle[r][c] !== null;
                const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
                const isConflict = sudokuConflicts[r][c];
                const thickRight =
                  (c + 1) % sudokuPuzzle.boxCols === 0 && c < sudokuPuzzle.size - 1;
                const thickBottom =
                  (r + 1) % sudokuPuzzle.boxRows === 0 && r < sudokuPuzzle.size - 1;

                return (
                  <button
                    key={`${r}_${c}`}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedCell([r, c]);
                    }}
                    className={`aspect-square flex items-center justify-center font-mono text-xl font-bold tabular-nums transition-colors cursor-pointer border-slate-200 ${
                      thickRight ? 'border-r-2 border-r-slate-800' : 'border-r'
                    } ${
                      thickBottom ? 'border-b-2 border-b-slate-800' : 'border-b'
                    } ${
                      isConflict
                        ? 'bg-red-50 text-red-700 ring-2 ring-inset ring-red-500'
                        : isSelected
                        ? 'bg-purple-100 text-purple-900 ring-2 ring-inset ring-purple-600'
                        : isFixed
                        ? 'bg-slate-100 text-slate-900'
                        : 'bg-white text-purple-700 hover:bg-purple-50/50'
                    }`}
                  >
                    {val ?? ''}
                  </button>
                );
              })
            )}
          </div>

          {/* Number Pad */}
          <div className="flex flex-wrap items-center justify-center gap-2" dir="ltr">
            {Array.from({ length: sudokuPuzzle.size }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                disabled={!selectedCell || sudokuSolved}
                onClick={() => handleSudokuInput(num)}
                className="w-12 h-12 rounded-lg border border-slate-200 bg-white font-mono text-lg font-bold text-slate-900 hover:border-purple-400 hover:bg-purple-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={!selectedCell || sudokuSolved}
              onClick={() => handleSudokuInput(null)}
              className="px-3.5 h-12 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eraser className="w-4 h-4" />
              {t.puzzle.sudoku.clearCell}
            </button>
          </div>

          {sudokuSolved && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>{t.puzzle.sudoku.solvedMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (onNextStage) onNextStage();
                  else loadSudoku(sudokuSize);
                }}
                className="px-5 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                {t.common.nextRound}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. VISUAL PATTERN & SEQUENCE MATRIX                               */}
      {/* ================================================================= */}
      {subGame === 'pattern' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* 3x3 Matrix */}
            <div className="mx-auto grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-100 border border-slate-200 w-full max-w-[300px]" dir="ltr">
              {patternPuzzle.grid.map((row, r) =>
                row.map((cell, c) => (
                  <div
                    key={`${r}_${c}`}
                    className={`aspect-square rounded-lg flex items-center justify-center p-2 ${
                      cell
                        ? 'bg-white border border-slate-200'
                        : 'bg-purple-50 border-2 border-dashed border-purple-400'
                    }`}
                  >
                    {cell ? (
                      <PatternCellGraphic cell={cell} uidPrefix={`g_${r}_${c}`} />
                    ) : patternStatus === 'correct' ? (
                      <PatternCellGraphic
                        cell={patternPuzzle.options[patternPuzzle.correctIndex]}
                        uidPrefix="solved_target"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-purple-600">?</span>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* 4 Options */}
            <div className="space-y-4">
              <div className="text-sm font-semibold text-slate-700">
                {t.puzzle.pattern.chooseMissing}
              </div>
              <div className="grid grid-cols-2 gap-3" dir="ltr">
                {patternPuzzle.options.map((opt, idx) => {
                  const isChosen = selectedOption === idx;
                  const isCorrect = idx === patternPuzzle.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPatternOption(idx)}
                      className={`h-24 rounded-xl p-3 flex items-center justify-center border-2 transition-all cursor-pointer ${
                        patternStatus === 'correct' && isCorrect
                          ? 'bg-emerald-50 border-emerald-500'
                          : patternStatus === 'wrong' && isChosen
                          ? 'bg-red-50 border-red-400'
                          : 'bg-white border-slate-200 hover:border-purple-400 hover:bg-purple-50/40'
                      }`}
                    >
                      <div className="w-16 h-16">
                        <PatternCellGraphic cell={opt} uidPrefix={`opt_${idx}`} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {patternStatus === 'wrong' && (
                <div className="flex items-center gap-2 text-sm text-red-600 font-medium">
                  <XCircle className="w-4 h-4" />
                  <span>{t.common.incorrect} — {t.common.tryAgain}</span>
                </div>
              )}

              {patternStatus === 'correct' && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.common.correct}</span>
                  </div>
                  <p className="text-sm text-slate-700">{patternPuzzle.ruleDescription[lang]}</p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      if (onNextStage) onNextStage();
                      else loadPattern();
                    }}
                    className="mt-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
                  >
                    {t.common.nextRound}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. MATCHSTICK EQUATION PUZZLE                                     */}
      {/* ================================================================= */}
      {subGame === 'matchstick' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-slate-600 tabular-nums">
                {t.puzzle.matchstick.movesRemaining}:{' '}
                <strong className="font-mono text-slate-900">
                  {Math.max(0, matchPuzzle.movesAllowed - matchMovesUsed)} / {matchPuzzle.movesAllowed}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span
                className={`font-medium ${
                  holdingStick ? 'text-amber-700' : 'text-slate-600'
                }`}
              >
                {holdingStick ? t.puzzle.matchstick.trayHolding : t.puzzle.matchstick.trayEmpty}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMatchUndo}
                disabled={matchHistory.length === 0 || matchSolved}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
                {t.common.undo}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  initMatchBoard(matchPuzzle);
                }}
                disabled={matchSolved}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t.common.reset}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMatchShowHint((h) => !h);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                {t.common.hint}
              </button>
            </div>
          </div>

          {/* Interactive SVG Matchstick Canvas (always LTR for math equation reading) */}
          <div
            className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center gap-2 sm:gap-4 overflow-x-auto"
            dir="ltr"
          >
            {matchTokens.map((tok, tIdx) => {
              if (tok.type === 'eq') {
                return (
                  <svg key={tIdx} viewBox="0 0 50 120" className="w-10 sm:w-12 h-24 sm:h-28 shrink-0">
                    <line x1="8" y1="48" x2="42" y2="48" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
                    <line x1="8" y1="72" x2="42" y2="72" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
                  </svg>
                );
              }

              const geom = tok.type === 'op' ? OP_SEG_GEOM : DIGIT_SEG_GEOM;
              const vbWidth = tok.type === 'op' ? 70 : 80;

              return (
                <svg
                  key={tIdx}
                  viewBox={`0 0 ${vbWidth} 120`}
                  className={`${
                    tok.type === 'op' ? 'w-12 sm:w-16' : 'w-14 sm:w-20'
                  } h-24 sm:h-28 shrink-0`}
                >
                  {geom.map((g, sIdx) => {
                    const lit = tok.segs[sIdx];
                    const canPick = !holdingStick && lit && !matchSolved;
                    const canPlace = holdingStick && !lit && !matchSolved;
                    const isHorizontal = g.y1 === g.y2;

                    return (
                      <g
                        key={sIdx}
                        onClick={() => handleSegmentClick(tIdx, sIdx)}
                        className={canPick || canPlace ? 'cursor-pointer' : 'cursor-default'}
                      >
                        {/* Generous hit target */}
                        <line
                          x1={g.x1}
                          y1={g.y1}
                          x2={g.x2}
                          y2={g.y2}
                          stroke="transparent"
                          strokeWidth="22"
                        />
                        {lit ? (
                          <>
                            <line
                              x1={g.x1}
                              y1={g.y1}
                              x2={g.x2}
                              y2={g.y2}
                              stroke="#FBBF24"
                              strokeWidth="7"
                              strokeLinecap="round"
                            />
                            {/* Match head */}
                            <circle
                              cx={isHorizontal ? g.x1 + 2 : g.x1}
                              cy={isHorizontal ? g.y1 : g.y1 + 2}
                              r="4.5"
                              fill="#EF4444"
                            />
                          </>
                        ) : (
                          <line
                            x1={g.x1}
                            y1={g.y1}
                            x2={g.x2}
                            y2={g.y2}
                            stroke={canPlace ? '#A855F7' : '#334155'}
                            strokeWidth={canPlace ? '5' : '3'}
                            strokeDasharray="5 5"
                            strokeLinecap="round"
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              {matchSolved ? (
                <span className="inline-flex items-center gap-2 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  {t.puzzle.matchstick.validEq} ({matchEval.rendered})
                </span>
              ) : (
                <span className="text-slate-600">
                  {holdingStick ? t.puzzle.matchstick.placeHint : t.puzzle.matchstick.pickUpHint}
                </span>
              )}
            </div>

            {matchSolved && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (onNextStage) onNextStage();
                  else loadMatchstick();
                }}
                className="px-5 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 cursor-pointer"
              >
                {t.common.nextRound}
              </button>
            )}
          </div>

          {matchShowHint && (
            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-sm text-purple-900 flex items-start gap-2">
              <HelpCircle className="w-4 h-4 mt-0.5 shrink-0 text-purple-600" />
              <span>{matchPuzzle.hintText[lang]}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
