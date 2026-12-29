export type GridSize = 3 | 4 | 5;

export type GamePhase = 'intro' | 'confirm' | 'countdown' | 'playing' | 'result';

export type BestRecords = Partial<Record<GridSize, number>>;

export interface RunResult {
  elapsedMs: number;
  misses: number;
  penaltyMs: number;
  isNewBest: boolean;
}

export interface WrongTapFeedback {
  tileNumber: number;
  seq: number;
}
