"use client";

import type { SyntheticEvent } from "react";

// Starting one episode pauses any other one on the page.
function pauseOthers(e: SyntheticEvent<HTMLAudioElement>) {
  document.querySelectorAll("audio").forEach((audio) => {
    if (audio !== e.currentTarget) audio.pause();
  });
}

export function EpisodePlayer({ src, label }: { src: string; label: string }) {
  return (
    <audio
      controls
      preload="none"
      src={src}
      aria-label={label}
      onPlay={pauseOthers}
      className="w-full border-[3px] border-ink bg-cream"
    />
  );
}
