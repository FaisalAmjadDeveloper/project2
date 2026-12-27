import { getCatalog } from "@/lib/catalog";
import { CartView } from "./CartView";
export const dynamic = "force-dynamic";
export const metadata = { title: "Cart — MY PERFECT COFFEE" };
export default async function CartPage() {
  const cat = await getCatalog();
  return <CartView catalog={cat} mode="cart" />;
}
