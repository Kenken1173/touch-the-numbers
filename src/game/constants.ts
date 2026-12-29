import type { GridSize } from './types';

export const GRID_SIZES: readonly GridSize[] = [3, 4, 5];

export const DEFAULT_GRID_SIZE: GridSize = 3;

export const PENALTY_MS = 500;

export const COUNTDOWN_STEPS = [3, 2, 1] as const;

export const COUNTDOWN_STEP_MS = 800;

export const WRONG_FEEDBACK_MS = 220;

export const STORAGE_KEYS = {
  bests: 'touch-the-numbers:bests:v1',
  introSeen: 'touch-the-numbers:intro-seen:v1',
} as const;
