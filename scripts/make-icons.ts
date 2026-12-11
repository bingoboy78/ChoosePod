// One-off: draws the PNG app icons (home screen, install prompt) from the same design as src/app/icon.svg.
// Run: node scripts/make-icons.ts — the output is committed, the site does not run this.
import { mkdir, writeFile } from "node:fs/promises";
import { createElement as h } from "react";
// next has no "exports" map, so plain Node needs the file name
import { ImageResponse } from "next/og.js";

const RED = "#f04424";
const INK = "#000";
const CREAM = "#f5f1e8";

/**
 * The logo on a cream square.
 * `safe` shrinks it into the central 80% circle, so Android's round and squircle masks don't cut it.
 */
function logo(size: number, safe: boolean) {
  const box = Math.round(size * (safe ? 0.52 : 0.66));
  const border = Math.max(4, Math.round(box * 0.08));
  const shadow = Math.round(box * 0.11);
  const tri = Math.round(box * 0.42);
  return h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: CREAM,
      },
    },
    h(
      "div",
      {
        style: {
          width: box,
          height: box,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: RED,
          border: `${border}px solid ${INK}`,
          boxShadow: `${shadow}px ${shadow}px 0 ${INK}`,
          marginRight: shadow / 2,
          marginBottom: shadow / 2,
        },
      },
      // Play triangle, nudged right so it looks centred
      h(
        "svg",
        { width: tri, height: tri, viewBox: "0 0 10 10", style: { marginLeft: Math.round(tri * 0.18) } },
        h("path", { d: "M1 0 L10 5 L1 10 Z", fill: INK }),
      ),
    ),
  );
}

async function draw(path: string, size: number, safe = false) {
  const png = await new ImageResponse(logo(size, safe), { width: size, height: size }).arrayBuffer();
  await writeFile(path, Buffer.from(png));
  console.log(`${path} (${size}px)`);
}

await mkdir("public/icons", { recursive: true });
await draw("src/app/apple-icon.png", 180);
await draw("public/icons/icon-192.png", 192);
await draw("public/icons/icon-512.png", 512);
await draw("public/icons/icon-maskable-512.png", 512, true);
