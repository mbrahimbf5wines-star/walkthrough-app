import type { Walkthrough } from './types';

const STORAGE_KEY = 'walkthroughs';
const INSPECTOR_KEY = 'inspectorName';

export function getWalkthroughs(): Walkthrough[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getWalkthrough(id: string): Walkthrough | null {
  const all = getWalkthroughs();
  return all.find((w) => w.id === id) ?? null;
}

export function saveWalkthrough(walkthrough: Walkthrough): void {
  const all = getWalkthroughs();
  const idx = all.findIndex((w) => w.id === walkthrough.id);
  if (idx >= 0) {
    all[idx] = walkthrough;
  } else {
    all.unshift(walkthrough);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function getSavedInspectorName(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(INSPECTOR_KEY) ?? '';
}

export function saveInspectorName(name: string): void {
  localStorage.setItem(INSPECTOR_KEY, name);
}
