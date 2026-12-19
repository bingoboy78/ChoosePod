"use server";

import { cookies } from "next/headers";
import { hasLocale } from "next-intl";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { CONTENT_LANGS_COOKIE, parseContentLangs } from "./catalog/select";
import { MY_TOPICS_COOKIE, ONE_YEAR, parseTopics } from "./choice";

/**
 * The picker's "Done": remember the topics and podcast languages on this device for a year,
 * then go to the home screen, which now shows only these topics.
 * Everything is re-checked here: the form could have been tampered with.
 */
export async function saveChoice(formData: FormData) {
  const topics = parseTopics(formData.getAll("topic").map(String));
  const langs = parseContentLangs(formData.getAll("lang").map(String));
  // The form sends its interface language: Server Actions have no route, so no locale from the URL
  const sent = String(formData.get("locale"));
  const locale = hasLocale(routing.locales, sent) ? sent : routing.defaultLocale;
  if (topics.length === 0) redirect({ href: "/choose", locale });

  const store = await cookies();
  const options = { path: "/", maxAge: ONE_YEAR, sameSite: "lax" as const };
  store.set(MY_TOPICS_COOKIE, topics.join(","), options);
  if (langs.length) store.set(CONTENT_LANGS_COOKIE, langs.join(","), options);

  redirect({ href: "/", locale });
}
