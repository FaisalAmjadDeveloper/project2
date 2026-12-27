import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { currentUser } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Create account — MY PERFECT COFFEE" };
export default async function Page() {
  if (await currentUser()) redirect("/account");
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="mb-6 font-display text-4xl">Create your account</h1>
      {!supabaseConfigured() && <p className="mb-4 rounded-lg bg-gold/15 p-3 text-sm text-gold">Accounts need the Supabase connection to be configured.</p>}
      <RegisterForm />
    </div>
  );
}
