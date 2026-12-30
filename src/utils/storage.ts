import { AppState } from '../types';
import { createInitialSeedState } from '../data/seedData';

const STORAGE_KEY = 'khoabang_edu_admin_state_v3';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedState();
      saveAppState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.classes) || !parsed.students) {
      const seed = createInitialSeedState();
      saveAppState(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createInitialSeedState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAppState(): AppState {
  const seed = createInitialSeedState();
  saveAppState(seed);
  return seed;
}
