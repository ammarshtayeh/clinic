import type { Metadata } from "next";
import { PHARM_BRAND } from "@/lib/pharmacy/brand";

export const metadata: Metadata = {
  title: {
    default: `${PHARM_BRAND.productNameAr} | ${PHARM_BRAND.tagline}`,
    template: `%s | ${PHARM_BRAND.productNameAr}`,
  },
  description: PHARM_BRAND.description,
};

/** Isolated pharmacy product root — no clinic/lab wrapping. */
export default function PharmacyRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
