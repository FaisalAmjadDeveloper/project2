import { getCatalog } from "@/lib/catalog";
import { SEED } from "@/lib/seed";
import { currentUser } from "@/lib/supabase/server";
import { serviceClient, serviceConfigured } from "@/lib/supabase/admin";
import { CheckoutForm } from "./CheckoutForm";
export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout — MY PERFECT COFFEE" };
export default async function CheckoutPage() {
  const cat = await getCatalog();
  const user = await currentUser();
  let prefill = { name: "", phone: "", address: "" };
  if (user && serviceConfigured()) {
    const { data } = await serviceClient().from("profiles").select("full_name,phone,address").eq("id", user.id).maybeSingle();
    prefill = { name: data?.full_name ?? "", phone: data?.phone ?? "", address: data?.address ?? "" };
  }
  return <CheckoutForm catalog={cat} deliveryFee={SEED.deliveryFeePkr} prefill={prefill} signedIn={!!user} />;
}
