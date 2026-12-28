import { STORAGE_KEYS, TOTAL_LEVELS } from './constants';
import type { ProgressState } from './types';

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in restricted WebViews.
  }
}

export function loadProgress(): ProgressState {
  const rawUnlocked = safeGetItem(STORAGE_KEYS.unlockedLevel);
  const parsedUnlocked = rawUnlocked ? Number.parseInt(rawUnlocked, 10) : 1;
  const unlockedLevel = Number.isFinite(parsedUnlocked)
    ? Math.max(1, Math.min(TOTAL_LEVELS, parsedUnlocked))
    : 1;

  let starsByLevel: Record<number, number> = {};
  const rawStars = safeGetItem(STORAGE_KEYS.starsByLevel);
  if (rawStars) {
    try {
      const parsed = JSON.parse(rawStars);
      if (parsed && typeof parsed === 'object') {
        const clean: Record<number, number> = {};
        for (const [k, v] of Object.entries(parsed)) {
          const id = Number.parseInt(k, 10);
          const s = Number(v);
          if (id >= 1 && id <= TOTAL_LEVELS && Number.isFinite(s) && s >= 1) {
            clean[id] = Math.min(3, Math.floor(s));
          }
        }
        starsByLevel = clean;
      }
    } catch {
      starsByLevel = {};
    }
  }

  return { unlockedLevel, starsByLevel };
}

export function saveProgress(state: ProgressState): void {
  safeSetItem(STORAGE_KEYS.unlockedLevel, String(state.unlockedLevel));
  safeSetItem(STORAGE_KEYS.starsByLevel, JSON.stringify(state.starsByLevel));
}

export function recordLevelClear(
  current: ProgressState,
  levelId: number,
  stars: number
): ProgressState {
  const clampedStars = Math.max(1, Math.min(3, Math.floor(stars)));
  const prevStars = current.starsByLevel[levelId] ?? 0;
  const nextStarsByLevel = {
    ...current.starsByLevel,
    [levelId]: Math.max(prevStars, clampedStars),
  };
  const nextUnlocked = Math.min(TOTAL_LEVELS, Math.max(current.unlockedLevel, levelId + 1));

  const next: ProgressState = {
    unlockedLevel: nextUnlocked,
    starsByLevel: nextStarsByLevel,
  };
  saveProgress(next);
  return next;
}

export function getTotalStars(starsByLevel: Record<number, number>): number {
  let total = 0;
  for (const val of Object.values(starsByLevel)) {
    total += val;
  }
  return total;
}

export function loadMuted(): boolean {
  return safeGetItem(STORAGE_KEYS.muted) === '1';
}

export function saveMuted(muted: boolean): void {
  safeSetItem(STORAGE_KEYS.muted, muted ? '1' : '0');
}
