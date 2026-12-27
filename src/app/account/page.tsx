import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import { serviceClient, serviceConfigured } from "@/lib/supabase/admin";
import { formatPkr } from "@/lib/pricing";
import { ProfileForm } from "@/components/AuthForms";
import { logout } from "./actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "My account — MY PERFECT COFFEE" };

export default async function Account() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const db = serviceConfigured() ? serviceClient() : null;
  const [prof, orders] = db ? await Promise.all([
    db.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    db.from("orders").select("id,total_pkr,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]) : [null, null];
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2">
      <div>
        <h1 className="font-display text-4xl">My account</h1>
        <p className="mt-1 text-sm text-cream/60">{user.email}</p>
        <div className="mt-6">
          <ProfileForm d={{ fullName: prof?.data?.full_name ?? "", phone: prof?.data?.phone ?? "", address: prof?.data?.address ?? "" }} />
        </div>
        <form action={logout} className="mt-6"><button className="text-sm text-cream/60 underline">Log out</button></form>
      </div>
      <div>
        <h2 className="font-display text-2xl">Order history</h2>
        {!orders?.data?.length ? <p className="mt-3 text-cream/60">No orders yet. <Link href="/menu" className="text-gold underline">Browse the menu</Link></p> : (
          <ul className="mt-4 space-y-2">
            {orders.data.map((o) => (
              <li key={o.id}><Link href={`/order/${o.id}`} className="flex justify-between rounded-lg bg-roast px-4 py-3 hover:bg-espresso">
                <span>{new Date(o.created_at).toLocaleDateString("en-PK")} · <span className="capitalize">{o.status.replaceAll("_", " ")}</span></span>
                <span className="text-gold">{formatPkr(o.total_pkr)}</span></Link></li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-xs text-cream/40">Loyalty points, favourites and subscriptions are planned for a later release.</p>
      </div>
    </div>
  );
}
