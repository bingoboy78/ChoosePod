"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { formatClock } from "@/lib/episodes/clock";
import { BACK, changeRate, close, FORWARD, restore, seekTo, skip, toggle, usePlayer } from "@/lib/player/store";
import { PodcastArtwork } from "./PodcastArtwork";
import { PlayIcon } from "./ui/PlayIcon";

/** Tells other sticky bars (the picker's "Done") how tall the player is right now: it unfolds. */
function trackHeight(el: HTMLElement | null) {
  if (!el) return;
  const root = document.documentElement.style;
  const observer = new ResizeObserver(() => root.setProperty("--player-height", `${el.offsetHeight}px`));
  observer.observe(el);
  return () => {
    observer.disconnect();
    root.removeProperty("--player-height");
  };
}

/**
 * The player's controls, stuck to the bottom of every page while an episode is in the player.
 * It is the last thing in the page's flow (sticky, not fixed), so it never hides the page's end.
 */
export function MiniPlayer() {
  const t = useTranslations("player");
  const te = useTranslations("episodes");
  const track = usePlayer((s) => s.track);
  const playing = usePlayer((s) => s.playing);
  const buffering = usePlayer((s) => s.buffering);
  const failed = usePlayer((s) => s.failed);
  const rate = usePlayer((s) => s.rate);
  const [open, setOpen] = useState(false);

  useEffect(restore, []);

  if (!track) return null;

  const skipClass = "grid size-11 shrink-0 cursor-pointer place-items-center font-black tabular-nums hover:bg-white hover:text-ink";

  return (
    <section
      ref={trackHeight}
      aria-label={t("label")}
      data-mini-player=""
      className="sticky bottom-0 z-20 border-t-4 border-ink bg-ink text-white"
    >
      <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6">
        <SeekBar />
        {failed && (
          <p role="alert" className="mb-2 bg-sun px-2 py-1 text-sm font-bold text-ink">
            {t("failed")}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? t("less") : t("more")}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-start"
          >
            <span className="relative shrink-0">
              <PodcastArtwork src={track.artwork ?? ""} size={48} />
              {/* The hint that there is more to unfold */}
              <span aria-hidden="true" className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center border-2 border-ink bg-sun text-ink">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={5} className={`size-3 ${open ? "rotate-180" : ""}`}>
                  <path d="M4 16l8-8 8 8" />
                </svg>
              </span>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-black leading-tight" dir="auto">
                {track.title}
              </span>
              <span className="block truncate text-sm font-medium" dir="auto">
                {track.podcast}
              </span>
            </span>
          </button>

          {/* Left-to-right in every language, like the timeline: back on the left, forward on the right */}
          <div dir="ltr" className="flex items-center">
            <button type="button" className={skipClass} aria-label={te("back", { seconds: BACK })} onClick={() => skip(-BACK)}>
              −{BACK}
            </button>
            <button
              type="button"
              onClick={() => toggle(track)}
              aria-label={playing ? te("pause", { title: track.title }) : te("play", { title: track.title })}
              aria-busy={buffering}
              className="mx-1 grid size-12 shrink-0 cursor-pointer place-items-center bg-tomato text-ink"
            >
              <PlayIcon playing={playing} className={`size-7 ${buffering ? "animate-pulse" : ""}`} />
            </button>
            <button type="button" className={skipClass} aria-label={te("forward", { seconds: FORWARD })} onClick={() => skip(FORWARD)}>
              +{FORWARD}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-3 border-t-2 border-white/40 pt-3">
            <p className="line-clamp-3 font-black leading-tight" dir="auto">
              {track.title}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-black">
              <button
                type="button"
                onClick={changeRate}
                aria-label={t("speed", { rate })}
                className="min-h-11 min-w-14 cursor-pointer border-2 border-white px-3 tabular-nums hover:bg-white hover:text-ink"
              >
                <bdi dir="ltr">{rate}×</bdi>
              </button>
              <Link
                href={track.href}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center border-2 border-white px-3 hover:bg-white hover:text-ink"
              >
                {t("toPodcast")}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  close();
                }}
                className="ms-auto min-h-11 cursor-pointer border-2 border-white px-3 hover:bg-white hover:text-ink"
              >
                {t("close")}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Its own component: it changes several times a second, the rest of the player doesn't. */
function SeekBar() {
  const t = useTranslations("player");
  const time = usePlayer((s) => Math.floor(s.time));
  const duration = usePlayer((s) => (s.duration === null ? null : Math.floor(s.duration)));
  // While dragging only the handle moves; the audio jumps once, on release
  const [drag, setDrag] = useState<number | null>(null);
  const shown = drag ?? time;
  const percent = duration ? Math.min(100, (shown / duration) * 100) : 0;

  function commit() {
    if (drag === null) return;
    seekTo(drag);
    setDrag(null);
  }

  return (
    <div dir="ltr" className="flex items-center gap-3 text-xs font-bold tabular-nums">
      <span className="min-w-9">{formatClock(shown)}</span>
      <input
        type="range"
        min={0}
        max={duration ?? 1}
        step={1}
        value={duration ? shown : 0}
        disabled={!duration}
        aria-label={t("position")}
        aria-valuetext={duration ? `${formatClock(shown)} / ${formatClock(duration)}` : undefined}
        onChange={(e) => setDrag(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        className="seek min-w-0 flex-1"
        style={{ "--played": `${percent}%` } as CSSProperties}
      />
      <span className="min-w-9 text-end">{duration ? formatClock(duration) : "–:––"}</span>
    </div>
  );
}
