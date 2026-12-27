import type { Catalog, Product } from "./types";

export const formatPkr = (n: number) => "PKR " + n.toLocaleString("en-PK");

/** Validates selections against the catalog and returns the unit price. Used on server for real totals. */
export function priceLine(cat: Catalog, product: Product, optionIds: string[]) {
  if (!product.available) return { error: `${product.name} is currently unavailable.` } as const;
  const groups = cat.groups.filter((g) => g.categoryId === product.categoryId);
  const chosen = new Set(optionIds);
  let unit = product.pricePkr;
  const names: string[] = [];
  for (const g of groups) {
    const picked = g.options.filter((o) => chosen.has(o.id));
    if (picked.some((o) => !o.available)) return { error: `An option for ${product.name} is unavailable.` } as const;
    if (g.kind === "single" && picked.length > 1) return { error: `Choose only one ${g.name}.` } as const;
    if (g.required && picked.length === 0) return { error: `Choose a ${g.name} for ${product.name}.` } as const;
    for (const o of picked) { unit += o.priceDeltaPkr; names.push(o.name); chosen.delete(o.id); }
  }
  if (chosen.size) return { error: "Invalid option selected." } as const;
  return { unit, names } as const;
}
