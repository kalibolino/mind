import {
  ChainOperation,
  ChainPuzzle,
  Difficulty,
  EstimationPuzzle,
  TargetPuzzle,
} from '../types';
import { pickRandom, randInt, shuffleWithRng } from '../utils/rng';

export function generateTargetPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random
): TargetPuzzle {
  const cardCount = difficulty === 'easy' ? 4 : difficulty === 'master' ? 6 : 5;
  const targetRanges: Record<Difficulty, [number, number]> = {
    easy: [14, 48],
    medium: [35, 115],
    hard: [85, 290],
    master: [150, 620],
  };
  const [minTarget, maxTarget] = targetRanges[difficulty];

  for (let attempt = 0; attempt < 120; attempt++) {
    const smallPool = difficulty === 'easy' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7, 8, 9, 10];
    const largePool = difficulty === 'easy' ? [10, 12, 15, 20] : [15, 20, 25, 50, 75, 100];

    const largeCount = difficulty === 'easy' ? 1 : difficulty === 'medium' ? randInt(rng, 1, 2) : 2;
    const cards: number[] = [];
    for (let i = 0; i < largeCount; i++) {
      cards.push(pickRandom(rng, largePool));
    }
    while (cards.length < cardCount) {
      cards.push(pickRandom(rng, smallPool));
    }

    // Build a guaranteed solvable expression from a random subset of cards
    const shuffled = shuffleWithRng(rng, cards);
    const useCount = difficulty === 'easy' ? randInt(rng, 3, 4) : randInt(rng, 3, cardCount);
    const working = shuffled.slice(0, useCount);
    const steps: string[] = [];

    let valid = true;
    while (working.length > 1) {
      const idxA = randInt(rng, 0, working.length - 1);
      let idxB = randInt(rng, 0, working.length - 1);
      if (idxA === idxB) idxB = (idxA + 1) % working.length;

      const a = working[idxA];
      const b = working[idxB];

      // Choose valid ops
      const candidates: Array<{ op: string; res: number; text: string }> = [];
      candidates.push({ op: '+', res: a + b, text: `${a} + ${b} = ${a + b}` });
      if (a > b && a - b > 0) {
        candidates.push({ op: '-', res: a - b, text: `${a} − ${b} = ${a - b}` });
      } else if (b > a && b - a > 0) {
        candidates.push({ op: '-', res: b - a, text: `${b} − ${a} = ${b - a}` });
      }
      if (a > 1 && b > 1 && a * b <= maxTarget * 2) {
        candidates.push({ op: '×', res: a * b, text: `${a} × ${b} = ${a * b}` });
      }
      if (b > 1 && a % b === 0) {
        candidates.push({ op: '÷', res: a / b, text: `${a} ÷ ${b} = ${a / b}` });
      } else if (a > 1 && b % a === 0) {
        candidates.push({ op: '÷', res: b / a, text: `${b} ÷ ${a} = ${b / a}` });
      }

      if (candidates.length === 0) {
        valid = false;
        break;
      }

      // Bias slightly toward × and ÷ on harder difficulties
      const weighted =
        difficulty === 'hard' || difficulty === 'master'
          ? [...candidates, ...candidates.filter((c) => c.op === '×' || c.op === '÷')]
          : candidates;
      const chosen = pickRandom(rng, weighted);

      const maxIdx = Math.max(idxA, idxB);
      const minIdx = Math.min(idxA, idxB);
      working.splice(maxIdx, 1);
      working.splice(minIdx, 1);
      working.push(chosen.res);
      steps.push(chosen.text);
    }

    const target = working[0];
    if (
      valid &&
      target >= minTarget &&
      target <= maxTarget &&
      !cards.includes(target) &&
      steps.length >= 2
    ) {
      return {
        id: `tgt_${Date.now()}_${Math.floor(rng() * 100000)}`,
        cards: shuffleWithRng(rng, cards),
        target,
        solutionSteps: steps,
      };
    }
  }

  // Fallback guaranteed puzzle
  return {
    id: `tgt_fb_${Math.floor(rng() * 100000)}`,
    cards: [25, 8, 4, 3, 2].slice(0, cardCount),
    target: 77,
    solutionSteps: ['25 × 3 = 75', '8 ÷ 4 = 2', '75 + 2 = 77'],
  };
}

export function generateChainPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random
): ChainPuzzle {
  const stepCount =
    difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : difficulty === 'hard' ? 5 : 6;
  const start =
    difficulty === 'easy'
      ? randInt(rng, 4, 18)
      : difficulty === 'medium'
      ? randInt(rng, 8, 35)
      : randInt(rng, 12, 65);

  let current = start;
  const steps: ChainOperation[] = [];
  const intermediateValues: number[] = [start];

  for (let i = 0; i < stepCount; i++) {
    const possible: ChainOperation[] = [];

    // Addition
    const addMax = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 28 : 55;
    possible.push({ op: '+', value: randInt(rng, 3, addMax) });

    // Subtraction (keep positive)
    if (current > 6) {
      const subMax = Math.min(current - 2, difficulty === 'easy' ? 14 : 38);
      if (subMax >= 2) {
        possible.push({ op: '-', value: randInt(rng, 2, subMax) });
      }
    }

    // Multiplication (keep manageable)
    if (current <= (difficulty === 'easy' ? 20 : difficulty === 'medium' ? 40 : 80)) {
      const multMax = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 9;
      possible.push({ op: '×', value: randInt(rng, 2, multMax) });
    }

    // Exact division
    const divisors: number[] = [];
    for (let d = 2; d <= 12; d++) {
      if (current % d === 0 && current / d >= 2) {
        divisors.push(d);
      }
    }
    if (divisors.length > 0) {
      possible.push({ op: '÷', value: pickRandom(rng, divisors) });
      // Give division extra weight when available
      possible.push({ op: '÷', value: pickRandom(rng, divisors) });
    }

    // Avoid repeating same op twice in a row if possible
    const prevOp = steps.length > 0 ? steps[steps.length - 1].op : null;
    const filtered = possible.filter((p) => p.op !== prevOp);
    const chosen = pickRandom(rng, filtered.length > 0 ? filtered : possible);

    if (chosen.op === '+') current += chosen.value;
    else if (chosen.op === '-') current -= chosen.value;
    else if (chosen.op === '×') current *= chosen.value;
    else if (chosen.op === '÷') current = current / chosen.value;

    steps.push(chosen);
    intermediateValues.push(current);
  }

  return {
    id: `chn_${Date.now()}_${Math.floor(rng() * 100000)}`,
    start,
    steps,
    answer: current,
    intermediateValues,
  };
}

export function generateEstimationPuzzle(
  difficulty: Difficulty,
  rng: () => number = Math.random
): EstimationPuzzle {
  const toleranceMap: Record<Difficulty, number> = {
    easy: 15,
    medium: 10,
    hard: 7,
    master: 4,
  };
  const tolerancePercent = toleranceMap[difficulty];
  const typeRoll = rng();

  if (typeRoll < 0.45) {
    // Multiplication estimation
    const a =
      difficulty === 'easy'
        ? randInt(rng, 21, 89)
        : difficulty === 'medium'
        ? randInt(rng, 112, 489)
        : randInt(rng, 240, 890);
    const b =
      difficulty === 'easy'
        ? randInt(rng, 11, 29)
        : difficulty === 'medium'
        ? randInt(rng, 18, 69)
        : randInt(rng, 32, 148);
    const roundA = Math.round(a / 10) * 10;
    const roundB = Math.round(b / 10) * 10;
    return {
      id: `est_${Date.now()}_${Math.floor(rng() * 100000)}`,
      expression: `${a.toLocaleString('en-US')} × ${b.toLocaleString('en-US')}`,
      exactAnswer: a * b,
      tolerancePercent,
      hintFormula: `${roundA} × ${roundB} = ${(roundA * roundB).toLocaleString('en-US')}`,
    };
  }

  if (typeRoll < 0.8) {
    // Division estimation
    const divisor =
      difficulty === 'easy'
        ? randInt(rng, 12, 29)
        : difficulty === 'medium'
        ? randInt(rng, 23, 79)
        : randInt(rng, 41, 129);
    const quotient =
      difficulty === 'easy'
        ? randInt(rng, 15, 65)
        : difficulty === 'medium'
        ? randInt(rng, 45, 160)
        : randInt(rng, 85, 340);
    const dividend = divisor * quotient + randInt(rng, -Math.floor(divisor / 2), Math.floor(divisor / 2));
    const exactAnswer = Math.round((dividend / divisor) * 10) / 10;
    const roundDiv = Math.round(divisor / 10) * 10 || divisor;
    const roundNum = Math.round(dividend / 100) * 100;
    return {
      id: `est_${Date.now()}_${Math.floor(rng() * 100000)}`,
      expression: `${dividend.toLocaleString('en-US')} ÷ ${divisor}`,
      exactAnswer,
      tolerancePercent,
      hintFormula: `${roundNum} ÷ ${roundDiv} ≈ ${Math.round(roundNum / roundDiv)}`,
    };
  }

  // Percentage estimation
  const pct =
    difficulty === 'easy'
      ? pickRandom(rng, [19, 21, 24, 26, 48, 52])
      : randInt(rng, 14, 78);
  const base =
    difficulty === 'easy'
      ? randInt(rng, 120, 480)
      : difficulty === 'medium'
      ? randInt(rng, 240, 1250)
      : randInt(rng, 450, 3800);
  const exactAnswer = Math.round(((pct * base) / 100) * 10) / 10;
  const roundPct = Math.round(pct / 5) * 5;
  const roundBase = Math.round(base / 50) * 50;
  return {
    id: `est_${Date.now()}_${Math.floor(rng() * 100000)}`,
    expression: `${pct}% × ${base.toLocaleString('en-US')}`,
    exactAnswer,
    tolerancePercent,
    hintFormula: `${roundPct}% × ${roundBase} = ${(roundPct * roundBase) / 100}`,
  };
}
