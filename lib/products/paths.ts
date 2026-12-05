import type { ProductLine } from "@/lib/products/types";

export const PRODUCT_ROOT: Record<ProductLine, string> = {
  clinic: "",
  lab: "/lab",
};

export function productHref(product: ProductLine, path = "/"): string {
  const root = PRODUCT_ROOT[product];
  if (!path || path === "/") return root || "/";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${root}${normalized}`;
}

export function isLabPath(pathname: string): boolean {
  return pathname === "/lab" || pathname.startsWith("/lab/");
}
