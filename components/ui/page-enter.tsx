"use client";

import clsx from "clsx";
import type { ReactNode } from "react";

/** Subtle page entrance — under 400ms, premium feel */
export function PageEnter({
  children,
  className,
  stagger = false,
}: {
  children: ReactNode;
  className?: string;
  stagger?: boolean;
}) {
  return (
    <div className={clsx("page-enter", stagger && "page-enter-stagger", className)}>
      {children}
    </div>
  );
}
