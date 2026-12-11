import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="py-16">
      <div className="shadow-brutal-lg border-4 border-ink bg-bubblegum p-8 sm:p-12">
        <p aria-hidden="true" className="text-6xl font-black">
          404
        </p>
        <h1 className="mt-4 text-3xl font-black uppercase tracking-tight sm:text-5xl">{t("title")}</h1>
        <p className="mt-3 text-lg font-medium">{t("text")}</p>
        <Link href="/" className={buttonClasses("primary", "mt-8")}>
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
