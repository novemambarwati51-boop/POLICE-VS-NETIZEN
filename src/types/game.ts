export type GameScreen = 'title' | 'dashboard' | 'playing' | 'results';

export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit';

export type MathOperation = '+' | '-' | '×' | '÷' | 'campuran';

export interface MathQuestion {
  id: string;
  prompt: string;
  expression: string;
  options: number[];
  correctIndex: number;
  correctValue: number;
  explanation: string;
  operation: MathOperation;
}

export interface GameSettings {
  soundEnabled: boolean;
  steerSensitivity: 'normal' | 'cepat';
  cameraDynamic: boolean;
}

export interface QuestionFeedback {
  correct: boolean;
  headline: string;
  explanation: string;
  deltaSpeed: number;
  pointsEarned: number;
  timestamp: number;
}

export interface LiveHudState {
  score: number;
  elapsedSeconds: number;
  targetSeconds: number;
  playerSpeedKmh: number;
  policeSpeedKmh: number;
  policeDistanceM: number;
  health: number;
  maxHealth: number;
  streak: number;
  questionsAnswered: number;
  questionsCorrect: number;
  activeQuestion: MathQuestion | null;
  boxQueued: boolean;
  lastFeedback: QuestionFeedback | null;
  collisionFlash: number;
  boostTimer: number;
  isPaused: boolean;
}

export interface GameResults {
  score: number;
  elapsedSeconds: number;
  difficulty: DifficultyLevel;
  questionsTotal: number;
  questionsCorrect: number;
  maxStreak: number;
  topSpeedKmh: number;
  collisions: number;
  outcome: 'escaped' | 'busted';
  stars: 1 | 2 | 3;
  isNewBest: boolean;
}
