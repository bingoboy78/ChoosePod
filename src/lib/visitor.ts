// What this visitor chose, read from their cookies on the server. No login: it lives on the device.

import "server-only";
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { CONTENT_LANGS_COOKIE, parseContentLangs } from "./catalog/select";
import type { ContentLang } from "./catalog/types";
import { MY_TOPICS_COOKIE, parseTopics } from "./choice";

/** The visitor's topics (0 to 5). Empty means they haven't chosen yet: show the picker. */
export async function getMyTopics(): Promise<string[]> {
  return parseTopics((await cookies()).get(MY_TOPICS_COOKIE)?.value);
}

/** Podcast languages: URL ?langs= first, then the remembered choice, then the interface language. */
export async function getContentLangs(langsParam?: string | string[]): Promise<ContentLang[]> {
  const fromUrl = parseContentLangs(langsParam);
  if (fromUrl.length) return fromUrl;
  const fromCookie = parseContentLangs((await cookies()).get(CONTENT_LANGS_COOKIE)?.value);
  if (fromCookie.length) return fromCookie;
  return [(await getLocale()) as ContentLang];
}
