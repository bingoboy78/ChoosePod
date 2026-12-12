"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { buttonClasses } from "./ui/button";

/** Re-renders the page on the server, which draws a new random episode. The list itself stays as is. */
export function ShuffleButton() {
  const t = useTranslations("lucky");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending}
      onClick={() => startTransition(() => router.refresh())}
      className={buttonClasses("secondary", "disabled:opacity-60")}
    >
      <span aria-hidden="true">🎲</span>
      {pending ? t("shuffling") : t("another")}
    </button>
  );
}
