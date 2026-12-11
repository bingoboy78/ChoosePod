import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { dirOf, routing, type Locale } from "@/i18n/routing";

// Link preview (Telegram, WhatsApp, LinkedIn…), one per interface language.
export const alt = "PodcastPulse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontFile = (subset: string) => readFile(join(process.cwd(), "assets/fonts", `rubik-${subset}-900-normal.woff`));

// The image renderer has no bidi support: Hebrew must be handed over already in visual order.
// Fine for our short, all-Hebrew lines.
function visual(text: string, locale: Locale): string {
  return dirOf(locale) === "rtl" ? [...text].reverse().join("") : text;
}

const TOPIC_COLORS = ["#f04424", "#b9ff66", "#70a7ff", "#ffd84d", "#ff7bac", "#ff8a5b", "#c9a7ff"];

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (routing.locales as readonly string[]).includes(raw) ? (raw as Locale) : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "hero" });
  const rtl = dirOf(locale) === "rtl";
  const [latin, cyrillic, hebrew] = await Promise.all([fontFile("latin"), fontFile("cyrillic"), fontFile("hebrew")]);
  const upper = (s: string) => (locale === "he" ? s : s.toUpperCase());

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: rtl ? "flex-end" : "flex-start",
          background: "#f5f1e8",
          padding: 64,
          fontFamily: "Rubik",
          color: "#000",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              width: 64,
              height: 64,
              background: "#f04424",
              border: "6px solid #000",
              boxShadow: "8px 8px 0 #000",
            }}
          />
          <div style={{ fontSize: 44, letterSpacing: -1 }}>PODCASTPULSE</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start" }}>
          <div style={{ fontSize: 104, lineHeight: 1 }}>{visual(upper(t("title1")), locale)}</div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              padding: "6px 22px 14px",
              fontSize: 104,
              lineHeight: 1,
              background: "#ffd84d",
              border: "8px solid #000",
              boxShadow: `${rtl ? -14 : 14}px 14px 0 #000`,
            }}
          >
            {visual(upper(t("title2")), locale)}
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {TOPIC_COLORS.map((c) => (
            <div key={c} style={{ display: "flex", width: 56, height: 28, background: c, border: "4px solid #000" }} />
          ))}
          <div style={{ display: "flex", marginLeft: 18, fontSize: 30 }}>EN · {visual("עברית", "he")} · РУС</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Rubik", data: latin, weight: 900, style: "normal" },
        { name: "Rubik", data: cyrillic, weight: 900, style: "normal" },
        { name: "Rubik", data: hebrew, weight: 900, style: "normal" },
      ],
    },
  );
}
