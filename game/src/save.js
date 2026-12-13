import { initialProgress } from './economy.js';
const KEY='reefhaul.progress.v1';
export function loadProgress() {
  try {
    const p=JSON.parse(localStorage.getItem(KEY));
    if(!p||!Number.isFinite(p.coins)||!Array.isArray(p.owned)||!Array.isArray(p.unlocked))return initialProgress();
    return  {
      ...initialProgress(),...p,rod:Math.max(0,Math.min(8,p.rod)),bait:Math.max(0,Math.min(3,p.bait))
    };
  }
  catch {
    return initialProgress();
  }
}
export function saveProgress(p) {
  try {
    localStorage.setItem(KEY,JSON.stringify(p));
    return true;
  }
  catch {
    return false;
  }
}

