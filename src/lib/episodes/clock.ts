/** Seconds → "4:05" or "1:02:09", the way audio players show time. */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Is a saved position worth resuming from? Skips the first seconds and the very end. */
export function isResumable(position: number, duration?: number): boolean {
  if (!Number.isFinite(position) || position < 15) return false;
  if (duration !== undefined && Number.isFinite(duration) && position > duration - 30) return false;
  return true;
}
