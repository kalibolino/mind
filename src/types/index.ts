export type Language = 'ar' | 'fr' | 'en';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'master';

export type GameMode = 'daily' | 'arcade' | 'zen';

export type Category = 'math' | 'puzzle' | 'word';

export type ActiveTab = 'hub' | 'math' | 'puzzle' | 'word' | 'review';

export type MathSubGame = 'target' | 'chain' | 'estimation';

export type PuzzleSubGame = 'sliding' | 'sudoku' | 'pattern' | 'matchstick';

export type WordDomain = 'shopping' | 'distance' | 'sharing' | 'ratios' | 'geometry';

export type SubGameType = MathSubGame | PuzzleSubGame | WordDomain;

export interface ErrorEntry {
  id: string;
  timestamp: number;
  category: Category;
  subType: SubGameType;
  difficulty: Difficulty;
  promptSummary: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  resolved: boolean;
}

export interface DailyProgress {
  completedStages: string[];
  score: number;
  finished: boolean;
}

export interface UserProgress {
  xp: number;
  streakCount: number;
  lastCompletedDate: string | null;
  dailyHistory: Record<string, DailyProgress>;
  arcadeHighScore: number;
  totalSolved: number;
  solvedByCategory: Record<Category, number>;
  performanceScore: number; // 0..100 adaptive skill tracker
  errorLog: ErrorEntry[];
  language: Language;
  muted: boolean;
}

export interface TargetPuzzle {
  id: string;
  cards: number[];
  target: number;
  solutionSteps: string[];
}

export interface ChainOperation {
  op: '+' | '-' | '×' | '÷';
  value: number;
}

export interface ChainPuzzle {
  id: string;
  start: number;
  steps: ChainOperation[];
  answer: number;
  intermediateValues: number[];
}

export interface EstimationPuzzle {
  id: string;
  expression: string;
  exactAnswer: number;
  tolerancePercent: number;
  hintFormula: string;
}

export interface SlidingPuzzle {
  id: string;
  size: 3 | 4;
  initialBoard: number[]; // 0 represents empty tile
  parMoves: number;
}

export interface SudokuPuzzle {
  id: string;
  size: 4 | 6;
  boxRows: number;
  boxCols: number;
  puzzle: (number | null)[][];
  solution: number[][];
}

export type PatternShape = 'circle' | 'triangle' | 'square' | 'diamond' | 'hexagon';
export type PatternFill = 'solid' | 'outline' | 'striped';

export interface PatternCell {
  shape: PatternShape;
  count: 1 | 2 | 3 | 4;
  fill: PatternFill;
  rotation: 0 | 90 | 180 | 270;
  colorIndex: 0 | 1 | 2;
}

export interface PatternPuzzle {
  id: string;
  grid: (PatternCell | null)[][]; // 3x3 with (2,2) null
  options: PatternCell[];
  correctIndex: number;
  ruleDescription: Record<Language, string>;
}

export interface MatchstickPuzzle {
  id: string;
  equationDisplay: string; // e.g. "6+4=4"
  tokens: string[]; // e.g. ['6', '+', '4', '=', '4']
  movesAllowed: 1 | 2;
  solutionTokens: string[];
  solutionDisplay: string;
  hintText: Record<Language, string>;
}

export interface WordProblem {
  id: string;
  domain: WordDomain;
  difficulty: Difficulty;
  title: Record<Language, string>;
  story: Record<Language, string>;
  question: Record<Language, string>;
  unit: Record<Language, string>;
  answer: number;
  tolerance: number;
  hints: [Record<Language, string>, Record<Language, string>];
  explanation: Record<Language, string[]>;
}
