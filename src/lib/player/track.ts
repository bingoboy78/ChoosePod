// What the player plays, and the pure rules around it (no browser APIs here, so it is unit-tested).

export interface Track {
  src: string;
  /** Episode title */
  title: string;
  podcast: string;
  artwork: string | null;
  /** The podcast's page, without the interface language: "/history/1537788786" */
  href: string;
}

export interface LastPlayed {
  track: Track;
  duration: number | null;
}

export const RATES = [1, 1.25, 1.5, 2] as const;

/** The next speed in the circle; anything unknown goes back to normal speed. */
export function nextRate(rate: number): number {
  const i = RATES.findIndex((r) => r === rate);
  return i === -1 ? RATES[0] : RATES[(i + 1) % RATES.length];
}

export function parseRate(raw: string | null): number {
  const rate = Number(raw);
  return RATES.some((r) => r === rate) ? rate : 1;
}

const isText = (x: unknown): x is string => typeof x === "string" && x.length > 0;

/** The remembered episode from localStorage; null for anything that isn't exactly what we wrote. */
export function parseLastPlayed(raw: string | null): LastPlayed | null {
  if (!raw) return null;
  try {
    const { track, duration } = JSON.parse(raw) as { track?: Partial<Track>; duration?: unknown };
    if (!track || !isText(track.title) || !isText(track.podcast)) return null;
    if (!isText(track.src) || !/^https?:\/\//.test(track.src)) return null;
    if (!isText(track.href) || !/^\/[^/\\]/.test(track.href)) return null; // our own pages only
    const { src, title, podcast, href } = track;
    return {
      track: { src, title, podcast, href, artwork: isText(track.artwork) ? track.artwork : null },
      duration: typeof duration === "number" && duration > 0 ? duration : null,
    };
  } catch {
    return null;
  }
}
