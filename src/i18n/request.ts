import { locale as rootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

// The locale comes from the [locale] root segment via next/root-params,
// so pages don't need to await params or call setRequestLocale.
export default getRequestConfig(async ({ locale: override }) => {
  const requested = override ?? (await rootLocale());
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    // Dates are shown to the day; a fixed zone keeps server and browser output identical
    timeZone: "UTC",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
