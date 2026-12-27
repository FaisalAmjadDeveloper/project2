"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { placeOrder } from "../actions";
import { formatPkr } from "@/lib/pricing";
import { useResolvedCart } from "../cart/CartView";
import type { Catalog } from "@/lib/types";

const input = "w-full rounded-lg border border-gold/30 bg-roast px-3 py-2.5 outline-none focus:border-gold";

export function CheckoutForm({ catalog, deliveryFee, prefill, signedIn }: { catalog: Catalog; deliveryFee: number; prefill: { name: string; phone: string; address: string }; signedIn: boolean }) {
  const { resolved, subtotal, hasError, ready, clear } = useResolvedCart(catalog);
  const router = useRouter();
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const key = useRef(crypto.randomUUID());
  const fee = fulfilment === "delivery" ? deliveryFee : 0;

  if (!ready) return <div className="mx-auto max-w-3xl px-4 py-12 text-cream/60">Loading…</div>;
  if (resolved.length === 0)
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><p>Your cart is empty.</p><Link href="/menu" className="mt-4 inline-block text-gold underline">Browse the menu</Link></div>;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    start(async () => {
      const res = await placeOrder({
        idempotencyKey: key.current, fulfilment,
        paymentMethod: fulfilment === "delivery" ? "cod" : "cash_pickup",
        name: f.get("name"), phone: f.get("phone"), address: f.get("address") || undefined, notes: f.get("notes") || undefined,
        lines: resolved.map((r) => ({ productId: r.line.productId, optionIds: r.line.optionIds, qty: r.line.qty })),
      });
      if (res.ok) { clear(); router.push(`/order/${res.orderId}`); } else setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <h1 className="font-display text-4xl">Checkout</h1>
        {!signedIn && <p className="text-sm text-cream/60"><Link href="/login" className="text-gold underline">Log in</Link> to save this order to your account history.</p>}
        <div className="flex gap-2" role="radiogroup" aria-label="Order type">
          {(["delivery", "pickup"] as const).map((v) => (
            <button type="button" key={v} role="radio" aria-checked={fulfilment === v} onClick={() => setFulfilment(v)}
              className={`rounded-full border px-5 py-2 capitalize ${fulfilment === v ? "border-gold bg-gold text-ink" : "border-gold/30"}`}>{v}</button>
          ))}
        </div>
        <label className="block text-sm">Full name<input name="name" defaultValue={prefill.name} required minLength={2} autoComplete="name" className={input} /></label>
        <label className="block text-sm">Mobile number<input name="phone" defaultValue={prefill.phone} required inputMode="tel" autoComplete="tel" placeholder="03XXXXXXXXX" className={input} /></label>
        {fulfilment === "delivery" && (
          <label className="block text-sm">Delivery address<textarea name="address" defaultValue={prefill.address} required minLength={8} rows={3} autoComplete="street-address" className={input} /></label>
        )}
        <label className="block text-sm">Notes (optional)<textarea name="notes" rows={2} className={input} /></label>
        <p className="text-sm text-cream/60">Payment: <strong className="text-cream">{fulfilment === "delivery" ? "Cash on Delivery" : "Cash at Pickup"}</strong>. Easypaisa, JazzCash and card payments are not available yet.</p>
        {fulfilment === "pickup" && <p className="text-xs text-cream/40">Outlet and pickup time selection will be added once café details are provided.</p>}
      </div>
      <aside className="h-fit rounded-2xl border border-gold/20 bg-roast p-5 text-sm">
        <h2 className="font-display text-xl">Order summary</h2>
        <ul className="mt-3 space-y-2">
          {resolved.map((r) => (
            <li key={r.line.key} className="flex justify-between gap-2"><span>{r.line.qty}× {r.product.name}</span><span>{r.price ? formatPkr(r.price.unit * r.line.qty) : "—"}</span></li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-gold/20 pt-3">
          <p className="flex justify-between"><span>Subtotal</span><span>{formatPkr(subtotal)}</span></p>
          <p className="flex justify-between"><span>Delivery</span><span>{formatPkr(fee)}</span></p>
          <p className="flex justify-between text-lg text-gold"><span>Total</span><span>{formatPkr(subtotal + fee)}</span></p>
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-900/40 p-3 text-red-200">{error}</p>}
        <button disabled={pending || hasError} className="mt-4 w-full rounded-full bg-gold px-6 py-3 font-medium text-ink disabled:cursor-not-allowed disabled:opacity-50">
          {pending ? "Placing order…" : "Place Order"}
        </button>
      </aside>
    </form>
  );
}
