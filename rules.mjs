// All IDs are the original breed IDs. Renaming a cat has no effect on its stats.
export const power = Object.freeze({
  bengal: 98, lihua: 95, huangzongzi: 90, black: 88, tuxedo: 85,
  siamese: 82, wangcai: 75, calico: 78, blue: 72, bluewhite: 72, ragdoll: 65
});
export const shiftLimit = 8 * 60 * 60 * 1000;
const shiftKey = 'clack.shift.v1';
const optionKey = 'clack.duels.enabled';

export function chance(defender, challenger, elapsed, holds) {
  if (defender === challenger) return 0;
  if (elapsed >= shiftLimit) return 1;
  const gap = (power[defender] ?? 80) - (power[challenger] ?? 80);
  const base = 1 / (1 + 10 ** (gap / 50));
  // Each successful defense consumes a fraction of the remaining staying power.
  const stamina = defender === 'huangzongzi' ? 0.89 : 0.84;
  const timeLeft = 1 - (Math.max(0, elapsed) / shiftLimit) ** 1.65;
  return Math.min(1 - Number.EPSILON, 1 - (1 - base) * timeLeft * stamina ** Math.max(0, holds));
}

export function duelsEnabled(value) {
  try {
    if (value !== undefined) localStorage.setItem(optionKey, String(value));
    return localStorage.getItem(optionKey) !== 'false';
  } catch { return true; }
}

export function readShift() {
  try {
    const s = JSON.parse(localStorage.getItem(shiftKey));
    if (s && Object.prototype.hasOwnProperty.call(power, s.breed) && Number.isSafeInteger(s.holds) && s.holds >= 0 &&
        Number.isFinite(s.elapsed) && s.elapsed >= 0 && Number.isFinite(s.saved)) return s;
  } catch {}
  return null;
}

export function saveShift(shift, now) {
  try {
    localStorage.setItem(shiftKey, JSON.stringify({
      breed: shift.breed, holds: shift.holds, elapsed: Math.max(0, now - shift.start), saved: now
    }));
  } catch {} // A blocked WebView store should never break animation.
}
