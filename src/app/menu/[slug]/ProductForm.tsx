"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { formatPkr } from "@/lib/pricing";
import type { OptionGroup, Product } from "@/lib/types";

export function ProductForm({ product, groups }: { product: Product; groups: OptionGroup[] }) {
  const { add } = useCart();
  const router = useRouter();
  const [sel, setSel] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(groups.map((g) => [g.id, g.required && g.options[0] ? [g.options[0].id] : []])));
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const chosen = useMemo(() => groups.flatMap((g) => g.options.filter((o) => sel[g.id]?.includes(o.id))), [groups, sel]);
  const unit = product.pricePkr + chosen.reduce((s, o) => s + o.priceDeltaPkr, 0);

  const toggle = (g: OptionGroup, id: string) =>
    setSel((s) => ({ ...s, [g.id]: g.kind === "single" ? [id] : s[g.id].includes(id) ? s[g.id].filter((x) => x !== id) : [...s[g.id], id] }));

  return (
    <div className="mt-6 space-y-6">
      {groups.map((g) => (
        <fieldset key={g.id}>
          <legend className="mb-2 text-sm uppercase tracking-wider text-gold">{g.name}{g.required ? "" : " (optional)"}</legend>
          <div className="flex flex-wrap gap-2">
            {g.options.map((o) => {
              const on = sel[g.id]?.includes(o.id);
              return (
                <label key={o.id} className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${o.available ? "" : "opacity-40"} ${on ? "border-gold bg-gold text-ink" : "border-gold/30"}`}>
                  <input type={g.kind === "single" ? "radio" : "checkbox"} name={g.id} className="sr-only" disabled={!o.available}
                    checked={!!on} onChange={() => toggle(g, o.id)} />
                  {o.name}{o.priceDeltaPkr > 0 && ` +${o.priceDeltaPkr}`}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="rounded-xl border border-gold/20 bg-roast p-4 text-sm">
        <p className="text-cream/60">Your selection</p>
        <p>{product.name}{chosen.length > 0 && " — " + chosen.map((o) => o.name).join(", ")}</p>
        <p className="mt-1 text-gold">{formatPkr(unit)} each · {formatPkr(unit * qty)} total</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-full border border-gold/30">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2">−</button>
          <span className="w-8 text-center" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(50, q + 1))} className="px-4 py-2">+</button>
        </div>
        <button disabled={!product.available} onClick={() => { add({ productId: product.id, optionIds: Object.values(sel).flat(), qty }); setAdded(true); }}
          className="flex-1 rounded-full bg-gold px-6 py-3 font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40">
          {product.available ? "Add to Cart" : "Unavailable"}
        </button>
      </div>
      {added && (
        <p role="status" className="text-sm text-gold">Added to cart. <button className="underline" onClick={() => router.push("/cart")}>View cart</button></p>
      )}
      <p className="text-xs text-cream/40">The final price is confirmed by our server when you place the order.</p>
    </div>
  );
}
