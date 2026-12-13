// Storage failure must never prevent fishing. Old saves inherit new field defaults.
import { initialProgress as freshProgress } from './economy.js';
const storageSlot = 'reefhaul.progress.v1';
export function loadProgress() {
  try {
    const restored = JSON.parse(window.localStorage.getItem(storageSlot));
    if (!restored || !Number.isFinite(restored.coins) || !Array.isArray(restored.owned) || !Array.isArray(restored.unlocked)) return freshProgress();
    return {
      ...freshProgress(), ...restored,
      rod: Math.min(8, Math.max(0, Number(restored.rod) || 0)),
      bait: Math.min(3, Math.max(0, Number(restored.bait) || 0))
    };
  } catch { return freshProgress(); }
}
export function saveProgress(progress) {
  try { window.localStorage.setItem(storageSlot, JSON.stringify(progress)); return true; }
  catch { return false; }
}
