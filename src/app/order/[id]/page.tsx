import { notFound } from "next/navigation";
import Link from "next/link";
import { serviceClient, serviceConfigured } from "@/lib/supabase/admin";
import { formatPkr } from "@/lib/pricing";

export const dynamic = "force-dynamic";
const LABEL: Record<string, string> = {
  received: "Order Received", confirmed: "Confirmed", preparing: "Preparing", ready: "Ready for Pickup",
  out_for_delivery: "Out for Delivery", delivered: "Delivered", cancelled: "Cancelled",
};

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!serviceConfigured() || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = serviceClient();
  const [o, items, events] = await Promise.all([
    db.from("orders").select("*").eq("id", id).maybeSingle(),
    db.from("order_items").select("*").eq("order_id", id),
    db.from("order_events").select("*").eq("order_id", id).order("created_at"),
  ]);
  if (!o.data) notFound();
  const order = o.data;
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-4xl">Thank you, {order.customer_name}</h1>
      <p className="mt-2 text-cream/70">Your order has been recorded. Order reference: <span className="text-gold">{id.slice(0, 8).toUpperCase()}</span></p>
      <h2 className="mt-8 font-display text-xl">Status</h2>
      <ol className="mt-3 space-y-2">
        {events.data?.map((e) => (
          <li key={e.id} className="flex justify-between rounded-lg bg-roast px-4 py-2"><span>{LABEL[e.status] ?? e.status}</span><time className="text-sm text-cream/50">{new Date(e.created_at).toLocaleString("en-PK")}</time></li>
        ))}
      </ol>
      <h2 className="mt-8 font-display text-xl">Items</h2>
      <ul className="mt-3 space-y-1 text-sm">
        {items.data?.map((i) => (
          <li key={i.id} className="flex justify-between"><span>{i.qty}× {i.name_snapshot}{(i.options_snapshot as string[]).length > 0 && ` (${(i.options_snapshot as string[]).join(", ")})`}</span><span>{formatPkr(i.unit_price_pkr * i.qty)}</span></li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between border-t border-gold/20 pt-3"><span>Total ({order.payment_method === "cod" ? "Cash on Delivery" : "Cash at Pickup"})</span><span className="text-gold">{formatPkr(order.total_pkr)}</span></p>
      <Link href="/menu" className="mt-8 inline-block text-gold underline">Back to the menu</Link>
    </div>
  );
}
