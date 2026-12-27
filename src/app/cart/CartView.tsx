"use client";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { priceLine, formatPkr } from "@/lib/pricing";
import type { Catalog } from "@/lib/types";

export function useResolvedCart(catalog: Catalog) {
  const { lines, ...rest } = useCart();
  const resolved = lines.flatMap((l) => {
    const product = catalog.products.find((p) => p.id === l.productId);
    if (!product) return [];
    const r = priceLine(catalog, product, l.optionIds);
    return [{ line: l, product, price: "error" in r ? null : r, error: "error" in r ? r.error : null }];
  });
  const subtotal = resolved.reduce((s, r) => s + (r.price ? r.price.unit * r.line.qty : 0), 0);
  return { lines, resolved, subtotal, hasError: resolved.some((r) => r.error), ...rest };
}

export function CartView({ catalog }: { catalog: Catalog; mode: "cart" }) {
  const { resolved, subtotal, hasError, setQty, ready } = useResolvedCart(catalog);
  if (!ready) return <div className="mx-auto max-w-3xl px-4 py-12 text-cream/60">Loading your cart…</div>;
  if (resolved.length === 0)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Your cart is empty</h1>
        <Link href="/menu" className="mt-6 inline-block rounded-full bg-gold px-6 py-3 font-medium text-ink">Browse the menu</Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl">Your cart</h1>
      <ul className="mt-6 divide-y divide-gold/15">
        {resolved.map(({ line, product, price, error }) => (
          <li key={line.key} className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="font-display text-lg">{product.name}</p>
              {price && price.names.length > 0 && <p className="text-sm text-cream/60">{price.names.join(", ")}</p>}
              {error && <p className="text-sm text-red-300">{error} Remove it to continue.</p>}
              {price && <p className="text-sm text-gold">{formatPkr(price.unit)} each</p>}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-gold/30">
                <button aria-label={`Decrease ${product.name}`} onClick={() => setQty(line.key, line.qty - 1)} className="px-3 py-1.5">−</button>
                <span className="w-6 text-center">{line.qty}</span>
                <button aria-label={`Increase ${product.name}`} onClick={() => setQty(line.key, line.qty + 1)} className="px-3 py-1.5">+</button>
              </div>
              <button onClick={() => setQty(line.key, 0)} className="text-sm text-cream/50 underline">Remove</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between border-t border-gold/20 pt-4">
        <span>Subtotal</span><span className="text-xl text-gold">{formatPkr(subtotal)}</span>
      </div>
      <p className="mt-1 text-xs text-cream/40">Delivery fee is added at checkout. The server confirms the final total.</p>
      {hasError ? (
        <button disabled className="mt-6 w-full cursor-not-allowed rounded-full bg-gold/40 px-6 py-3 text-ink">Fix unavailable items to checkout</button>
      ) : (
        <Link href="/checkout" className="mt-6 block rounded-full bg-gold px-6 py-3 text-center font-medium text-ink">Checkout</Link>
      )}
    </div>
  );
}
