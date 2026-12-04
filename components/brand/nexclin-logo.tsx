"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { BRAND } from "@/lib/brand";

type LogoVariant = "full" | "compact" | "wordmark";

interface NexclinLogoProps {
  variant?: LogoVariant;
  href?: string | null;
  className?: string;
  priority?: boolean;
  showTagline?: boolean;
  locale?: "ar" | "en";
}

export function NexclinLogo({
  variant = "full",
  href = "/",
  className,
  priority,
  showTagline = false,
  locale = "ar",
}: NexclinLogoProps) {
  const tagline = locale === "ar" ? BRAND.tagline : BRAND.taglineEn;

  const mark = (
    <span
      className={clsx(
        "relative inline-flex shrink-0 overflow-hidden rounded-xl bg-black",
        variant === "full" && "h-auto w-[min(100%,22rem)] sm:w-[26rem]",
        variant === "compact" && "h-11 w-11",
        variant === "wordmark" && "h-12 w-[11.5rem]",
        className,
      )}
    >
      {variant === "compact" ? (
        <Image
          src={BRAND.logo}
          alt={BRAND.name}
          width={88}
          height={88}
          priority={priority}
          className="h-full w-full object-cover object-left"
        />
      ) : (
        <Image
          src={BRAND.logo}
          alt={`${BRAND.name} - ${tagline}`}
          width={variant === "full" ? 520 : 280}
          height={variant === "full" ? 180 : 96}
          priority={priority}
          className="h-auto w-full object-contain"
        />
      )}
    </span>
  );

  const body =
    showTagline && variant !== "full" ? (
      <span className="inline-flex flex-col items-start gap-1">
        {mark}
        <span className="text-[10px] font-medium tracking-wide text-[#5ec8d1]">{tagline}</span>
      </span>
    ) : (
      mark
    );

  if (href === null) return body;

  return (
    <Link href={href} className={clsx("inline-flex rounded-xl outline-none focus-visible:ring-2", "focus-visible:ring-[#00C2CB]")}>
      {body}
    </Link>
  );
}

export function NexclinWordmark({ className, accent = true }: { className?: string; accent?: boolean }) {
  return (
    <span className={clsx("font-black tracking-[0.08em] uppercase", className)} aria-label={BRAND.name}>
      <span className="text-[#0a3a52]">NE</span>
      <span
        className={clsx(
          accent && "bg-gradient-to-br from-[#2de0ea] via-[#00c2cb] to-[#0891a8] bg-clip-text text-transparent",
          !accent && "text-[#00c2cb]",
        )}
      >
        X
      </span>
      <span className="text-[#0a3a52]">CLIN</span>
    </span>
  );
}
