"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { buttonClasses } from "./ui/button";

export function RetryButton() {
  const t = useTranslations("episodes");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
      className={buttonClasses("primary", "disabled:opacity-60")}
    >
      {pending ? t("retrying") : t("retry")}
    </button>
  );
}
