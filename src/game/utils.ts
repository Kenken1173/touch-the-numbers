import { GRID_SIZES, STORAGE_KEYS } from './constants';
import type { BestRecords, GridSize } from './types';

export function createShuffledBoard(size: GridSize, rng: () => number = Math.random): number[] {
  const total = size * size;
  const numbers = Array.from({ length: total }, (_, index) => index + 1);
  for (let i = numbers.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = numbers[i];
    numbers[i] = numbers[j];
    numbers[j] = temp;
  }
  return numbers;
}

export function formatTime(ms: number): string {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const seconds = safeMs / 1000;
  return seconds.toFixed(3).padStart(6, '0');
}

export function formatPenaltySeconds(ms: number): string {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  return (safeMs / 1000).toFixed(2);
}

export function loadBestRecords(): BestRecords {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.bests);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};

    const result: BestRecords = {};
    for (const size of GRID_SIZES) {
      const value = (parsed as Record<string, unknown>)[String(size)];
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        result[size] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveBestRecords(records: BestRecords): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.bests, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private-mode errors gracefully.
  }
}

export function hasSeenIntro(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.introSeen) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.introSeen, '1');
  } catch {
    // Ignore storage errors gracefully.
  }
}
