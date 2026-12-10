import {
  Difficulty,
  Language,
  MatchstickPuzzle,
  PatternCell,
  PatternFill,
  PatternPuzzle,
  PatternShape,
  SlidingPuzzle,
  SudokuPuzzle,
} from '../types';
import { pickRandom, randInt, shuffleWithRng } from '../utils/rng';

// ============================================================================
// 1. SLIDING NUMBER TILE PUZZLE (3x3 & 4x4, Guaranteed Solvable)
// ============================================================================

export function isSlidingSolved(board: number[]): boolean {
  for (let i = 0; i < board.length - 1; i++) {
    if (board[i] !== i + 1) return false;
  }
  return board[board.length - 1] === 0;
}

function countInversions(board: number[]): number {
  let inv = 0;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === 0) continue;
    for (let j = i + 1; j < board.length; j++) {
      if (board[j] !== 0 && board[i] > board[j]) inv++;
    }
  }
  return inv;
}

export function isSlidingSolvable(board: number[], size: number): boolean {
  const inv = countInversions(board);
  if (size % 2 === 1) {
    return inv % 2 === 0;
  }
  const emptyIndex = board.indexOf(0);
  const emptyRowFromBottom = size - Math.floor(emptyIndex / size);
  return (emptyRowFromBottom % 2 === 0) !== (inv % 2 === 0);
}

export function generateSlidingPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random,
  overrideSize?: 3 | 4
): SlidingPuzzle {
  const size: 3 | 4 = overrideSize ?? (difficulty === 'easy' || difficulty === 'medium' ? 3 : 4);
  const total = size * size;
  const board = Array.from({ length: total }, (_, i) => (i + 1) % total);

  const shuffleSteps =
    size === 3
      ? difficulty === 'easy'
        ? 26
        : 65
      : difficulty === 'hard'
      ? 95
      : 150;

  let emptyIdx = total - 1;
  let prevEmptyIdx = -1;

  for (let step = 0; step < shuffleSteps; step++) {
    const r = Math.floor(emptyIdx / size);
    const c = emptyIdx % size;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(emptyIdx - size);
    if (r < size - 1) neighbors.push(emptyIdx + size);
    if (c > 0) neighbors.push(emptyIdx - 1);
    if (c < size - 1) neighbors.push(emptyIdx + 1);

    const filtered = neighbors.filter((n) => n !== prevEmptyIdx);
    const nextIdx = pickRandom(rng, filtered.length > 0 ? filtered : neighbors);

    [board[emptyIdx], board[nextIdx]] = [board[nextIdx], board[emptyIdx]];
    prevEmptyIdx = emptyIdx;
    emptyIdx = nextIdx;
  }

  // Ensure not accidentally solved
  if (isSlidingSolved(board)) {
    [board[total - 1], board[total - 2]] = [board[total - 2], board[total - 1]];
    [board[total - 2], board[total - 3]] = [board[total - 3], board[total - 2]];
  }

  return {
    id: `sld_${Date.now()}_${Math.floor(rng() * 100000)}`,
    size,
    initialBoard: board,
    parMoves: size === 3 ? (difficulty === 'easy' ? 18 : 28) : 55,
  };
}

// ============================================================================
// 2. MINI-SUDOKU / LATIN SQUARE (4x4 & 6x6 with instant conflict detection)
// ============================================================================

const BASE_4X4 = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1],
];

const BASE_6X6 = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2],
];

export function findSudokuConflicts(
  grid: (number | null)[][],
  boxRows: number,
  boxCols: number
): boolean[][] {
  const size = grid.length;
  const conflicts = Array.from({ length: size }, () => Array(size).fill(false));

  // Row duplicates
  for (let r = 0; r < size; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val !== null) {
        const list = seen.get(val) || [];
        list.push(c);
        seen.set(val, list);
      }
    }
    seen.forEach((cols) => {
      if (cols.length > 1) cols.forEach((c) => (conflicts[r][c] = true));
    });
  }

  // Col duplicates
  for (let c = 0; c < size; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < size; r++) {
      const val = grid[r][c];
      if (val !== null) {
        const list = seen.get(val) || [];
        list.push(r);
        seen.set(val, list);
      }
    }
    seen.forEach((rows) => {
      if (rows.length > 1) rows.forEach((r) => (conflicts[r][c] = true));
    });
  }

  // Box duplicates
  for (let br = 0; br < size; br += boxRows) {
    for (let bc = 0; bc < size; bc += boxCols) {
      const seen = new Map<number, Array<[number, number]>>();
      for (let r = br; r < br + boxRows; r++) {
        for (let c = bc; c < bc + boxCols; c++) {
          const val = grid[r][c];
          if (val !== null) {
            const list = seen.get(val) || [];
            list.push([r, c]);
            seen.set(val, list);
          }
        }
      }
      seen.forEach((cells) => {
        if (cells.length > 1) cells.forEach(([r, c]) => (conflicts[r][c] = true));
      });
    }
  }

  return conflicts;
}

function countSudokuSolutions(
  grid: (number | null)[][],
  size: number,
  boxRows: number,
  boxCols: number,
  limit = 2
): number {
  let emptyR = -1;
  let emptyC = -1;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) {
        emptyR = r;
        emptyC = c;
        break;
      }
    }
    if (emptyR !== -1) break;
  }

  if (emptyR === -1) return 1;

  let count = 0;
  for (let num = 1; num <= size; num++) {
    let ok = true;
    for (let i = 0; i < size; i++) {
      if (grid[emptyR][i] === num || grid[i][emptyC] === num) {
        ok = false;
        break;
      }
    }
    if (ok) {
      const br = Math.floor(emptyR / boxRows) * boxRows;
      const bc = Math.floor(emptyC / boxCols) * boxCols;
      for (let r = br; r < br + boxRows; r++) {
        for (let c = bc; c < bc + boxCols; c++) {
          if (grid[r][c] === num) {
            ok = false;
            break;
          }
        }
        if (!ok) break;
      }
    }

    if (ok) {
      grid[emptyR][emptyC] = num;
      count += countSudokuSolutions(grid, size, boxRows, boxCols, limit);
      grid[emptyR][emptyC] = null;
      if (count >= limit) return count;
    }
  }

  return count;
}

export function generateSudokuPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random,
  overrideSize?: 4 | 6
): SudokuPuzzle {
  const size: 4 | 6 = overrideSize ?? (difficulty === 'easy' || difficulty === 'medium' ? 4 : 6);
  const boxRows = 2;
  const boxCols = size === 4 ? 2 : 3;

  const base = (size === 4 ? BASE_4X4 : BASE_6X6).map((row) => [...row]);

  // Relabel digits randomly
  const digits = shuffleWithRng(
    rng,
    Array.from({ length: size }, (_, i) => i + 1)
  );
  let grid = base.map((row) => row.map((v) => digits[v - 1]));

  // Swap rows inside bands
  for (let b = 0; b < size; b += boxRows) {
    if (rng() > 0.5) {
      [grid[b], grid[b + 1]] = [grid[b + 1], grid[b]];
    }
  }

  // Swap band blocks
  if (size === 4 && rng() > 0.5) {
    [grid[0], grid[2]] = [grid[2], grid[0]];
    [grid[1], grid[3]] = [grid[3], grid[1]];
  } else if (size === 6) {
    const bandIndices = shuffleWithRng(rng, [0, 1, 2]);
    grid = bandIndices.flatMap((bi) => [grid[bi * 2], grid[bi * 2 + 1]]);
  }

  // Swap columns inside stacks
  const colOrder: number[] = [];
  const stackIndices = shuffleWithRng(rng, size === 4 ? [0, 1] : [0, 1]);
  for (const s of stackIndices) {
    const inner = shuffleWithRng(
      rng,
      Array.from({ length: boxCols }, (_, i) => s * boxCols + i)
    );
    colOrder.push(...inner);
  }
  const solution = grid.map((row) => colOrder.map((ci) => row[ci]));

  // Carve clues while preserving unique solution
  const puzzle: (number | null)[][] = solution.map((r) => [...r]);
  const positions = shuffleWithRng(
    rng,
    Array.from({ length: size * size }, (_, idx) => [Math.floor(idx / size), idx % size] as [number, number])
  );

  const targetRemovals =
    size === 4
      ? difficulty === 'easy'
        ? 6
        : 9
      : difficulty === 'hard'
      ? 18
      : 22;

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= targetRemovals) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = null;
    const testCopy = puzzle.map((row) => [...row]);
    if (countSudokuSolutions(testCopy, size, boxRows, boxCols, 2) === 1) {
      removed++;
    } else {
      puzzle[r][c] = backup;
    }
  }

  return {
    id: `sdk_${Date.now()}_${Math.floor(rng() * 100000)}`,
    size,
    boxRows,
    boxCols,
    puzzle,
    solution,
  };
}

// ============================================================================
// 3. VISUAL PATTERN & SEQUENCE MATRIX
// ============================================================================

const SHAPES: PatternShape[] = ['circle', 'triangle', 'square', 'diamond', 'hexagon'];
const FILLS: PatternFill[] = ['solid', 'outline', 'striped'];
const ROTATIONS: Array<0 | 90 | 180 | 270> = [0, 90, 180, 270];

function cellsEqual(a: PatternCell, b: PatternCell): boolean {
  return (
    a.shape === b.shape &&
    a.count === b.count &&
    a.fill === b.fill &&
    a.rotation === b.rotation &&
    a.colorIndex === b.colorIndex
  );
}

export function generatePatternPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random
): PatternPuzzle {
  const chosenShapes = shuffleWithRng(rng, SHAPES).slice(0, 3);
  const chosenFills = shuffleWithRng(rng, FILLS);
  const chosenColors = shuffleWithRng(rng, [0, 1, 2] as const);
  const startCount = randInt(rng, 1, 2);

  // Build 3x3 matrix using clean Latin Square + progressive rule sets
  const grid: PatternCell[][] = [];
  let ruleDescription: Record<Language, string>;

  if (difficulty === 'easy') {
    // Each row has the same shape; columns cycle count 1->2->3
    const rowShapes = chosenShapes;
    const fill = chosenFills[0];
    for (let r = 0; r < 3; r++) {
      const row: PatternCell[] = [];
      for (let c = 0; c < 3; c++) {
        row.push({
          shape: rowShapes[r],
          count: (c + 1) as 1 | 2 | 3,
          fill,
          rotation: 0,
          colorIndex: chosenColors[r],
        });
      }
      grid.push(row);
    }
    ruleDescription = {
      en: 'Each row keeps the same shape and color while the item count increases 1 → 2 → 3 across columns.',
      fr: 'Chaque ligne conserve la même forme et couleur tandis que le nombre d’éléments augmente de 1 → 2 → 3.',
      ar: 'كل صف يحافظ على نفس الشكل واللون بينما يزداد العدد من 1 إلى 2 إلى 3 عبر الأعمدة.',
    };
  } else if (difficulty === 'medium') {
    // Latin square for shape & fill, count = row+1 or col+1
    for (let r = 0; r < 3; r++) {
      const row: PatternCell[] = [];
      for (let c = 0; c < 3; c++) {
        row.push({
          shape: chosenShapes[(r + c) % 3],
          count: ((c + startCount - 1) % 3 + 1) as 1 | 2 | 3,
          fill: chosenFills[(r * 2 + c) % 3],
          rotation: 0,
          colorIndex: chosenColors[0],
        });
      }
      grid.push(row);
    }
    ruleDescription = {
      en: 'Every row and column contains each of the 3 shapes and 3 fill styles once, while count cycles across columns.',
      fr: 'Chaque ligne et colonne contient les 3 formes et 3 remplissages une fois, avec un comptage cyclique.',
      ar: 'يحتوي كل صف وعمود على الأشكال الثلاثة وأنماط التعبئة الثلاثة مرة واحدة مع تغير العدد عبر الأعمدة.',
    };
  } else {
    // Hard / Master: Latin square shapes + rotating directional shapes + cyclic fills + color progression
    const rotShapes: PatternShape[] = ['triangle', 'diamond', 'hexagon'];
    const rShapes = difficulty === 'master' ? rotShapes : chosenShapes;
    for (let r = 0; r < 3; r++) {
      const row: PatternCell[] = [];
      for (let c = 0; c < 3; c++) {
        row.push({
          shape: rShapes[(r + c) % 3],
          count: ((r + c) % 3 + 1) as 1 | 2 | 3,
          fill: chosenFills[(r + 2 * c) % 3],
          rotation: ROTATIONS[(r + c) % 4],
          colorIndex: chosenColors[(r + c) % 3],
        });
      }
      grid.push(row);
    }
    ruleDescription = {
      en: 'Shape, count, fill style, color, and 90° rotation step shift diagonally across the matrix so every row and column stays balanced.',
      fr: 'La forme, le nombre, le remplissage, la couleur et la rotation de 90° progressent diagonalement à travers la matrice.',
      ar: 'يتغير الشكل والعدد ونمط التعبئة واللون والدوران بزاوية 90° قطرياً عبر المصفوفة بتوازن تام في كل صف وعمود.',
    };
  }

  const answer = grid[2][2];
  const puzzleGrid: (PatternCell | null)[][] = grid.map((row, r) =>
    row.map((cell, c) => (r === 2 && c === 2 ? null : cell))
  );

  // Generate 3 distinct plausible distractors
  const distractors: PatternCell[] = [];
  let safety = 0;
  while (distractors.length < 3 && safety < 60) {
    safety++;
    const candidate: PatternCell = {
      shape: rng() < 0.45 ? pickRandom(rng, chosenShapes) : answer.shape,
      count: rng() < 0.45 ? (randInt(rng, 1, 3) as 1 | 2 | 3) : answer.count,
      fill: rng() < 0.45 ? pickRandom(rng, FILLS) : answer.fill,
      rotation: difficulty === 'hard' || difficulty === 'master' ? pickRandom(rng, ROTATIONS) : answer.rotation,
      colorIndex: rng() < 0.4 ? pickRandom(rng, [0, 1, 2] as const) : answer.colorIndex,
    };
    if (
      !cellsEqual(candidate, answer) &&
      !distractors.some((d) => cellsEqual(d, candidate))
    ) {
      distractors.push(candidate);
    }
  }

  const options = shuffleWithRng(rng, [answer, ...distractors]);
  const correctIndex = options.findIndex((o) => cellsEqual(o, answer));

  return {
    id: `pat_${Date.now()}_${Math.floor(rng() * 100000)}`,
    grid: puzzleGrid,
    options,
    correctIndex,
    ruleDescription,
  };
}

// ============================================================================
// 4. MATCHSTICK EQUATION PUZZLE
// ============================================================================

// 7-segment bitmask order: [a(top), b(topRight), c(botRight), d(bot), e(botLeft), f(topLeft), g(mid)]
export const DIGIT_SEGMENTS: Record<string, boolean[]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
};

// Operator segments: '+' uses [horizontal(0), vertical(1)]; '-' uses [horizontal(0)]
export const OP_SEGMENTS: Record<string, boolean[]> = {
  '+': [true, true],
  '-': [true, false],
};

export function segmentsToChar(segs: boolean[], isOp: boolean): string | null {
  if (isOp) {
    if (segs[0] && segs[1]) return '+';
    if (segs[0] && !segs[1]) return '-';
    return null;
  }
  for (const [digit, pattern] of Object.entries(DIGIT_SEGMENTS)) {
    if (pattern.every((v, idx) => v === segs[idx])) return digit;
  }
  return null;
}

export function charToSegments(ch: string): boolean[] {
  if (ch === '+' || ch === '-') return [...OP_SEGMENTS[ch]];
  if (DIGIT_SEGMENTS[ch]) return [...DIGIT_SEGMENTS[ch]];
  return [];
}

export function evaluateMatchstickBoard(tokenSegs: Array<{ type: 'digit' | 'op' | 'eq'; segs: boolean[] }>): {
  isRecognized: boolean;
  isTrue: boolean;
  rendered: string;
} {
  let rendered = '';
  for (const t of tokenSegs) {
    if (t.type === 'eq') {
      rendered += '=';
    } else {
      const ch = segmentsToChar(t.segs, t.type === 'op');
      if (!ch) return { isRecognized: false, isTrue: false, rendered: '?' };
      rendered += ch;
    }
  }

  const eqIdx = rendered.indexOf('=');
  if (eqIdx === -1) return { isRecognized: false, isTrue: false, rendered };

  const lhsStr = rendered.slice(0, eqIdx);
  const rhsStr = rendered.slice(eqIdx + 1);
  const opMatch = lhsStr.match(/^(\d+)([+-])(\d+)$/);
  if (!opMatch || !/^\d+$/.test(rhsStr)) {
    return { isRecognized: false, isTrue: false, rendered };
  }

  const a = parseInt(opMatch[1], 10);
  const op = opMatch[2];
  const b = parseInt(opMatch[3], 10);
  const c = parseInt(rhsStr, 10);

  const lhsVal = op === '+' ? a + b : a - b;
  return {
    isRecognized: true,
    isTrue: lhsVal === c,
    rendered,
  };
}

function countMatchsticksInTokens(tokens: string[]): number {
  let count = 0;
  for (const t of tokens) {
    if (t === '=') continue;
    const segs = charToSegments(t);
    count += segs.filter(Boolean).length;
  }
  return count;
}

function tokenDiffMoves(a: string[], b: string[]): number | null {
  if (a.length !== b.length) return null;
  if (countMatchsticksInTokens(a) !== countMatchsticksInTokens(b)) return null;
  let removed = 0;
  let added = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '=' || b[i] === '=') {
      if (a[i] !== b[i]) return null;
      continue;
    }
    const sa = charToSegments(a[i]);
    const sb = charToSegments(b[i]);
    if (sa.length !== sb.length) return null;
    for (let k = 0; k < sa.length; k++) {
      if (sa[k] && !sb[k]) removed++;
      if (!sa[k] && sb[k]) added++;
    }
  }
  if (removed !== added) return null;
  return removed;
}

export function generateMatchstickPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random
): MatchstickPuzzle {
  const movesAllowed: 1 | 2 = difficulty === 'hard' || difficulty === 'master' ? 2 : 1;

  // Build pool of valid true equations
  const trueEqs: string[][] = [];
  if (difficulty === 'easy' || difficulty === 'medium') {
    for (let a = 0; a <= 9; a++) {
      for (let b = 0; b <= 9; b++) {
        if (a + b <= 9) trueEqs.push([String(a), '+', String(b), '=', String(a + b)]);
        if (a - b >= 0) trueEqs.push([String(a), '-', String(b), '=', String(a - b)]);
      }
    }
  } else {
    // Include 2-digit sums/differences for Hard/Master
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        if (a + b <= 9) trueEqs.push([String(a), '+', String(b), '=', String(a + b)]);
        if (a - b >= 0) trueEqs.push([String(a), '-', String(b), '=', String(a - b)]);
        if (a + b >= 10 && a + b <= 18) {
          const sumStr = String(a + b);
          trueEqs.push([String(a), '+', String(b), '=', sumStr[0], sumStr[1]]);
        }
      }
    }
  }

  const shuffledSolutions = shuffleWithRng(rng, trueEqs);
  const allDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const allOps = ['+', '-'];

  for (const solTokens of shuffledSolutions.slice(0, 60)) {
    // Generate candidate broken equations of exact same token length & matchstick count
    // by trying permutations of digits/ops with exact diff = movesAllowed
    const candidates: string[][] = [];
    for (let attempt = 0; attempt < 90; attempt++) {
      const cand = solTokens.map((t) => {
        if (t === '=') return '=';
        if (t === '+' || t === '-') return rng() < 0.35 ? pickRandom(rng, allOps) : t;
        return rng() < 0.5 ? pickRandom(rng, allDigits) : t;
      });
      const diff = tokenDiffMoves(cand, solTokens);
      if (diff === movesAllowed) {
        const evalRes = evaluateMatchstickBoard(
          cand.map((ch) => ({
            type: ch === '=' ? 'eq' : ch === '+' || ch === '-' ? 'op' : 'digit',
            segs: charToSegments(ch),
          }))
        );
        if (evalRes.isRecognized && !evalRes.isTrue) {
          candidates.push(cand);
        }
      }
    }

    if (candidates.length > 0) {
      const broken = pickRandom(rng, candidates);
      const solDisplay = solTokens.join(' ');
      const brokenDisplay = broken.join(' ');
      return {
        id: `mst_${Date.now()}_${Math.floor(rng() * 100000)}`,
        equationDisplay: brokenDisplay,
        tokens: broken,
        movesAllowed,
        solutionTokens: solTokens,
        solutionDisplay: solDisplay,
        hintText: {
          en: `Try transforming the equation toward ${solDisplay} in ${movesAllowed} matchstick move${movesAllowed > 1 ? 's' : ''}.`,
          fr: `Essayez de transformer l’équation vers ${solDisplay} en ${movesAllowed} déplacement${movesAllowed > 1 ? 's' : ''}.`,
          ar: `حاول تعديل المعادلة لتصبح ${solDisplay} خلال ${movesAllowed === 1 ? 'حركة واحدة' : 'حركتين'}.`,
        },
      };
    }
  }

  // Deterministic fallback
  return {
    id: 'mst_fallback',
    equationDisplay: '6 + 4 = 4',
    tokens: ['6', '+', '4', '=', '4'],
    movesAllowed: 1,
    solutionTokens: ['8', '-', '4', '=', '4'],
    solutionDisplay: '8 - 4 = 4',
    hintText: {
      en: 'Look at the + sign and the first digit: moving 1 stick makes 8 - 4 = 4 (or 5 + 4 = 9).',
      fr: 'Observez le signe + et le premier chiffre : déplacer 1 allumette donne 8 - 4 = 4.',
      ar: 'انظر إلى علامة + والرقم الأول: نقل عود واحد يصنع 8 - 4 = 4.',
    },
  };
}
