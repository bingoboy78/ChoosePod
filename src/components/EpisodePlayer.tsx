"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { formatClock } from "@/lib/episodes/clock";
import { toggle, usePlayer, useSavedPosition } from "@/lib/player/store";
import type { Track } from "@/lib/player/track";
import { PlayIcon } from "./ui/PlayIcon";

interface Props {
  track: Track;
  /** Compact mode: this content shares a row with a square play button */
  summary?: ReactNode;
  /** Compact mode: extra text that unfolds while this episode is in the player */
  details?: ReactNode;
}

/** An episode's play button. Everything else (progress, skipping, speed) is in the MiniPlayer. */
export function EpisodePlayer({ track, summary, details }: Props) {
  const t = useTranslations("episodes");
  const current = usePlayer((s) => s.track?.src === track.src);
  const playing = usePlayer((s) => s.track?.src === track.src && s.playing);
  const saved = useSavedPosition(track.src);

  const label = playing ? t("pause", { title: track.title }) : t("play", { title: track.title });
  const look = "shadow-brutal-sm cursor-pointer border-[3px] border-ink bg-tomato transition-transform active:translate-y-0.5";
  // The clock is isolated left-to-right, so in Hebrew the dash and digits don't swap sides
  const resume = saved !== null && !current && (
    <span dir="auto" className="border-2 border-ink bg-lime px-2 py-0.5 text-sm font-bold">
      {t.rich("resumeAt", { time: formatClock(saved), clock: (chunks) => <bdi dir="ltr">{chunks}</bdi> })}
    </span>
  );

  if (!summary) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => toggle(track)}
          aria-label={label}
          className={`${look} inline-flex min-h-12 items-center gap-2 px-5 font-black uppercase`}
        >
          <PlayIcon playing={playing} className="size-6" />
          {playing ? t("pauseShort") : t("playShort")}
        </button>
        {resume}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">{summary}</div>
        <button
          type="button"
          onClick={() => toggle(track)}
          aria-label={label}
          className={`${look} grid size-14 shrink-0 place-items-center sm:size-16`}
        >
          <PlayIcon playing={playing} />
        </button>
      </div>
      {resume && <p className="mt-3">{resume}</p>}
      {current && details && <div className="mt-3">{details}</div>}
    </div>
  );
}
