"use client";

import { track } from "@vercel/analytics";
import { useLocale } from "next-intl";
import { useEffect } from "react";

interface Props {
  podcastId: string;
  topic: string;
  contentLang: string;
}

// One "episodes_view" event per opened podcast, with the podcast's language and the UI language.
// Page views (/ru/tech-ai/256504435) are counted by <Analytics/> anyway; this adds explicit fields.
export function TrackEpisodesView({ podcastId, topic, contentLang }: Props) {
  const uiLang = useLocale();
  useEffect(() => {
    track("episodes_view", { podcastId, topic, contentLang, uiLang });
  }, [podcastId, topic, contentLang, uiLang]);
  return null;
}
