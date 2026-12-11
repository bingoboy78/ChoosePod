import type { MetadataRoute } from "next";

// "Add to Home Screen" / install: opens full screen, without the browser's address bar.
// start_url "/" lets the proxy pick the remembered interface language.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PodcastPulse",
    short_name: "PodcastPulse",
    description: "Stop scrolling, start listening: 5 popular + 5 rising podcasts per topic, in English, Hebrew and Russian.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f5f1e8",
    theme_color: "#f5f1e8",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
