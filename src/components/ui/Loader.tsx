import { useTranslations } from "next-intl";

// Spinning circle in a yellow box. Announced to screen readers via role="status".
export function Loader() {
  const t = useTranslations("common");
  return (
    <div role="status" className="flex justify-center py-16">
      <div className="shadow-brutal border-4 border-ink bg-sun p-5">
        <div
          aria-hidden="true"
          className="size-12 animate-spin rounded-full border-[6px] border-ink border-t-transparent motion-reduce:animate-none"
        />
      </div>
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}
