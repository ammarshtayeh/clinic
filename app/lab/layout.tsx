import type { Metadata } from "next";
import { LAB_BRAND } from "@/lib/lab/brand";

export const metadata: Metadata = {
  title: {
    default: `${LAB_BRAND.productName} | ${LAB_BRAND.tagline}`,
    template: `%s | ${LAB_BRAND.productName}`,
  },
  description: LAB_BRAND.description,
};

/** Isolated product root — does not wrap clinic (dashboard) routes. */
export default function LabRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
