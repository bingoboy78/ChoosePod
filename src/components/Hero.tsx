import { useTranslations } from "next-intl";
import { Badge } from "./ui/Badge";

export function Hero() {
  const t = useTranslations("hero");
  return (
    <section aria-labelledby="hero-title" className="pb-10 pt-8 sm:pb-14 sm:pt-12">
      <Badge className="bg-bubblegum">{t("badge")}</Badge>
      <h1
        id="hero-title"
        className="mt-6 text-[clamp(2.4rem,10.5vw,6.5rem)] font-black uppercase leading-[0.95] tracking-tighter"
      >
        <span className="block">{t("title1")}</span>
        {/* Highlight block carries the emphasis that capitals give in EN/RU (Hebrew has none) */}
        <span className="shadow-brutal tilt-right mt-3 inline-block border-4 border-ink bg-sun px-3 pb-1">
          {t("title2")}
        </span>
      </h1>
      <p className="mt-8 max-w-2xl text-lg font-medium leading-relaxed sm:text-xl">{t("subtitle")}</p>
    </section>
  );
}
