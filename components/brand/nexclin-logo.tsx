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
  /** Soft plate behind transparent logo so navy wordmark stays readable */
  plate?: "light" | "none";
}

const PLATE =
  "bg-gradient-to-br from-white via-[#f3fbfc] to-[#dff3f5] ring-1 ring-[#00C2CB]/25 shadow-[0_8px_28px_-16px_rgba(0,194,203,0.45)]";

export function NexclinLogo({
  variant = "full",
  href = "/",
  className,
  priority,
  showTagline = false,
  locale = "ar",
  plate = "light",
}: NexclinLogoProps) {
  const tagline = locale === "ar" ? BRAND.tagline : BRAND.taglineEn;
  const withPlate = plate !== "none";

  const mark = (
    <span
      className={clsx(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden",
        withPlate && PLATE,
        withPlate ? "rounded-2xl" : "rounded-xl",
        variant === "full" && "h-auto w-[min(100%,22rem)] px-3 py-2.5 sm:w-[26rem] sm:px-4 sm:py-3",
        variant === "compact" && "h-11 w-11 p-1.5",
        variant === "wordmark" && "h-12 w-[12rem] px-2.5 py-1.5",
        className,
      )}
    >
      {variant === "compact" ? (
        <Image
          src={BRAND.markLogo}
          alt={BRAND.name}
          width={88}
          height={88}
          priority={priority}
          className="h-full w-full object-contain"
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
    <Link
      href={href}
      className={clsx("inline-flex rounded-2xl outline-none focus-visible:ring-2", "focus-visible:ring-[#00C2CB]")}
    >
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
