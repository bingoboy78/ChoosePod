"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatClock, isResumable } from "@/lib/episodes/clock";

type Props = {
  src: string;
  /** Episode title, for the label and the lock screen */
  title: string;
  /** Podcast title and cover, for the lock screen */
  podcast: string;
  artwork: string | null;
  /**
   * Compact mode: this content sits in one row with a big play button,
   * and the full controls only unfold once the episode is started.
   */
  summary?: ReactNode;
  /** Compact mode: extra text unfolded together with the controls */
  details?: ReactNode;
};

const BACK = 15;
const FORWARD = 30;

// ── Remembered position: kept on this device only (localStorage), no login ──────────────────────

const keyOf = (src: string) => `podcastpulse:position:${src}`;
const listeners = new Set<() => void>();

function readPosition(src: string): number | null {
  try {
    const value = Number(localStorage.getItem(keyOf(src)));
    return isResumable(value) ? value : null;
  } catch {
    return null; // storage blocked (private mode, settings)
  }
}

function writePosition(src: string, seconds: number | null) {
  try {
    if (seconds === null) localStorage.removeItem(keyOf(src));
    else localStorage.setItem(keyOf(src), String(Math.floor(seconds)));
  } catch {
    // nothing to do: the player still works, it just won't remember
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

const notify = () => listeners.forEach((l) => l());

// ── Lock screen / headphones / car (Media Session API) ───────────────────────────────────────────

function seekBy(audio: HTMLAudioElement, delta: number) {
  const end = Number.isFinite(audio.duration) ? audio.duration : Infinity;
  audio.currentTime = Math.min(end, Math.max(0, audio.currentTime + delta));
}

function claimMediaSession(audio: HTMLAudioElement, { title, podcast, artwork }: Pick<Props, "title" | "podcast" | "artwork">) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title,
    artist: podcast,
    artwork: artwork ? [{ src: artwork, sizes: "600x600", type: "image/jpeg" }] : [],
  });
  const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
    ["play", () => void audio.play()],
    ["pause", () => audio.pause()],
    ["seekbackward", (d) => seekBy(audio, -(d.seekOffset ?? BACK))],
    ["seekforward", (d) => seekBy(audio, d.seekOffset ?? FORWARD)],
    ["seekto", (d) => d.seekTime !== undefined && (audio.currentTime = d.seekTime)],
    // Without these the lock screen shows ±15 s instead of track skipping
    ["previoustrack", null],
    ["nexttrack", null],
  ];
  for (const [action, handler] of handlers) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      // action not supported by this browser
    }
  }
}

function updateLockScreenPosition(audio: HTMLAudioElement) {
  if (!("mediaSession" in navigator) || !Number.isFinite(audio.duration)) return;
  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration,
      position: Math.min(audio.currentTime, audio.duration),
      playbackRate: audio.playbackRate,
    });
  } catch {
    // some browsers reject the state mid-seek
  }
}

// ── Player ───────────────────────────────────────────────────────────────────────────────────────

export function EpisodePlayer({ src, title, podcast, artwork, summary, details }: Props) {
  const t = useTranslations("episodes");
  const audioRef = useRef<HTMLAudioElement>(null);
  const lastSaved = useRef(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  // Read only in the browser: the server renders "nothing saved", so hydration always matches
  const saved = useSyncExternalStore(
    subscribe,
    () => readPosition(src),
    () => null,
  );

  function onPlay(e: React.SyntheticEvent<HTMLAudioElement>) {
    const audio = e.currentTarget;
    setPlaying(true);
    // Starting one episode pauses any other one on the page
    document.querySelectorAll("audio").forEach((other) => other !== audio && other.pause());
    claimMediaSession(audio, { title, podcast, artwork });
  }

  // Again once sound actually starts: browsers may reset the session while the first bytes load
  function onPlaying(e: React.SyntheticEvent<HTMLAudioElement>) {
    claimMediaSession(e.currentTarget, { title, podcast, artwork });
  }

  function onLoadedMetadata(e: React.SyntheticEvent<HTMLAudioElement>) {
    const audio = e.currentTarget;
    const position = readPosition(src);
    if (position !== null && isResumable(position, audio.duration) && audio.currentTime < 1) {
      audio.currentTime = position;
    }
  }

  function onTimeUpdate(e: React.SyntheticEvent<HTMLAudioElement>) {
    const audio = e.currentTarget;
    updateLockScreenPosition(audio);
    // Save every 5 s of listening, quietly (no re-render)
    if (Math.abs(audio.currentTime - lastSaved.current) >= 5) {
      lastSaved.current = audio.currentTime;
      if (isResumable(audio.currentTime, audio.duration)) writePosition(src, audio.currentTime);
    }
  }

  function onPause(e: React.SyntheticEvent<HTMLAudioElement>) {
    const audio = e.currentTarget;
    setPlaying(false);
    if (audio.ended) return;
    writePosition(src, isResumable(audio.currentTime, audio.duration) ? audio.currentTime : null);
    notify();
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    setStarted(true);
    if (audio.paused) audio.play().catch(() => {}); // the unfolded controls show the failure
    else audio.pause();
  }

  function onEnded() {
    writePosition(src, null); // finished: next time starts from the top
    notify();
  }

  function skip(delta: number) {
    if (audioRef.current) seekBy(audioRef.current, delta);
  }

  const skipClass =
    "shadow-brutal-sm press inline-flex min-h-10 min-w-14 cursor-pointer items-center justify-center border-[3px] border-ink bg-white px-3 font-black tabular-nums hover:bg-sun";

  const controls = (
    <div className="flex flex-col gap-3">
      <audio
        ref={audioRef}
        controls
        preload="none"
        src={src}
        aria-label={t("play", { title })}
        onPlay={onPlay}
        onPlaying={onPlaying}
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={onTimeUpdate}
        onPause={onPause}
        onEnded={onEnded}
        className="w-full border-[3px] border-ink bg-cream"
      />
      {/* Left-to-right in every language, like the audio timeline above: back on the left, forward on the right */}
      <div dir="ltr" className="flex flex-wrap items-center gap-3">
        <button type="button" className={skipClass} aria-label={t("back", { seconds: BACK })} onClick={() => skip(-BACK)}>
          <bdi>−{BACK}</bdi>
        </button>
        <button type="button" className={skipClass} aria-label={t("forward", { seconds: FORWARD })} onClick={() => skip(FORWARD)}>
          <bdi>+{FORWARD}</bdi>
        </button>
        {saved !== null && (
          <span dir="auto" className="border-2 border-ink bg-lime px-2 py-0.5 text-sm font-bold">
            {/* The clock is isolated left-to-right, so in Hebrew the dash and digits don't swap sides */}
            {t.rich("resumeAt", {
              time: formatClock(saved),
              clock: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
            })}
          </span>
        )}
      </div>
    </div>
  );

  if (!summary) return controls;

  return (
    <div>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">{summary}</div>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t("pause", { title }) : t("play", { title })}
          className="shadow-brutal-sm grid size-14 shrink-0 cursor-pointer place-items-center border-[3px] border-ink bg-tomato transition-transform active:translate-y-0.5 sm:size-16"
        >
          {/* Play points right in every language, like on any player */}
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8" fill="currentColor">
            {playing ? <path d="M5 4h5v16H5zM14 4h5v16h-5z" /> : <path d="M6 3l15 9-15 9z" />}
          </svg>
        </button>
      </div>
      {/* The audio element stays mounted while folded, so the button can start it */}
      <div hidden={!started} className="mt-4">
        {details}
        {controls}
      </div>
    </div>
  );
}
