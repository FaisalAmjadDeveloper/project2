"use server";
import { z } from "zod";
import { getCatalog } from "@/lib/catalog";
import { priceLine } from "@/lib/pricing";
import { SEED } from "@/lib/seed";
import { serviceClient, serviceConfigured } from "@/lib/supabase/admin";
import { currentUser } from "@/lib/supabase/server";

const schema = z.object({
  idempotencyKey: z.string().min(8).max(64),
  fulfilment: z.enum(["delivery", "pickup"]),
  paymentMethod: z.enum(["cod", "cash_pickup"]),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^(\+92|0)?3\d{9}$/, "Enter a valid Pakistani mobile number"),
  address: z.string().trim().max(300).optional(),
  notes: z.string().trim().max(300).optional(),
  lines: z.array(z.object({
    productId: z.string(), optionIds: z.array(z.string()).max(20), qty: z.number().int().min(1).max(50),
  })).min(1).max(40),
});

export type PlaceOrderResult = { ok: true; orderId: string } | { ok: false; error: string };

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid order." };
  const d = parsed.data;
  if (d.fulfilment === "delivery" && (!d.address || d.address.length < 8)) return { ok: false, error: "Enter a delivery address." };
  if (d.fulfilment === "delivery" && d.paymentMethod !== "cod") return { ok: false, error: "Delivery orders use Cash on Delivery." };
  if (d.fulfilment === "pickup" && d.paymentMethod !== "cash_pickup") return { ok: false, error: "Pickup orders use Cash at Pickup." };

  if (!serviceConfigured()) {
    return { ok: false, error: "Ordering is not connected to the database yet, so no order was placed. Set the Supabase environment variables." };
  }
  const catalog = await getCatalog(true);
  let subtotal = 0;
  const items = [];
  for (const l of d.lines) {
    const product = catalog.products.find((p) => p.id === l.productId);
    if (!product) return { ok: false, error: "An item in your cart no longer exists." };
    const r = priceLine(catalog, product, l.optionIds);
    if ("error" in r) return { ok: false, error: String(r.error) };
    subtotal += r.unit * l.qty;
    items.push({ product_id: product.id, name_snapshot: product.name, unit_price_pkr: r.unit, qty: l.qty, options_snapshot: r.names });
  }
  const fee = d.fulfilment === "delivery" ? SEED.deliveryFeePkr : 0;
  const db = serviceClient();
  const user = await currentUser();

  const existing = await db.from("orders").select("id").eq("idempotency_key", d.idempotencyKey).maybeSingle();
  if (existing.data) return { ok: true, orderId: existing.data.id };

  const o = await db.from("orders").insert({
    user_id: user?.id ?? null, idempotency_key: d.idempotencyKey, fulfilment: d.fulfilment, payment_method: d.paymentMethod,
    customer_name: d.name, phone: d.phone, address: d.address ?? null, notes: d.notes ?? null,
    subtotal_pkr: subtotal, delivery_fee_pkr: fee, total_pkr: subtotal + fee,
  }).select("id").single();
  if (o.error || !o.data) return { ok: false, error: "We could not save your order. Please try again." };
  const ins = await db.from("order_items").insert(items.map((i) => ({ ...i, order_id: o.data.id })));
  if (ins.error) {
    await db.from("orders").delete().eq("id", o.data.id);
    return { ok: false, error: "We could not save your order. Please try again." };
  }
  await db.from("order_events").insert({ order_id: o.data.id, status: "received" });
  return { ok: true, orderId: o.data.id };
}
