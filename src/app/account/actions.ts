"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { currentUser, userClient } from "@/lib/supabase/server";
import { serviceClient, serviceConfigured, supabaseConfigured } from "@/lib/supabase/admin";

export type FormState = { error?: string; message?: string } | null;
const NOT_CONFIGURED = "Accounts are not available yet: the Supabase connection is not configured.";

const email = z.string().trim().toLowerCase().email("Enter a valid email address");
const password = z.string().min(8, "Password must be at least 8 characters").max(72);

export async function register(_: FormState, f: FormData): Promise<FormState> {
  if (!supabaseConfigured()) return { error: NOT_CONFIGURED };
  const p = z.object({ fullName: z.string().trim().min(2, "Enter your name").max(80), email, password }).safeParse(Object.fromEntries(f));
  if (!p.success) return { error: p.error.issues[0].message };
  const { data, error } = await (await userClient()).auth.signUp({
    email: p.data.email, password: p.data.password, options: { data: { full_name: p.data.fullName } },
  });
  if (error) return { error: error.message };
  if (!data.session) return { message: "Account created. Check your email to confirm it, then log in." };
  redirect("/account");
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  if (!supabaseConfigured()) return { error: NOT_CONFIGURED };
  const p = z.object({ email, password: z.string().min(1, "Enter your password") }).safeParse(Object.fromEntries(f));
  if (!p.success) return { error: p.error.issues[0].message };
  const { error } = await (await userClient()).auth.signInWithPassword(p.data);
  if (error) return { error: "Incorrect email or password." };
  redirect("/account");
}

export async function logout() {
  if (supabaseConfigured()) await (await userClient()).auth.signOut();
  redirect("/");
}

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!serviceConfigured()) return { error: NOT_CONFIGURED };
  const p = z.object({
    fullName: z.string().trim().min(2).max(80),
    phone: z.string().trim().regex(/^(\+92|0)?3\d{9}$/, "Enter a valid Pakistani mobile number").or(z.literal("")),
    address: z.string().trim().max(300),
  }).safeParse(Object.fromEntries(f));
  if (!p.success) return { error: p.error.issues[0].message };
  const { error } = await serviceClient().from("profiles").update({ full_name: p.data.fullName, phone: p.data.phone || null, address: p.data.address || null }).eq("id", user.id);
  return error ? { error: "Could not save your profile." } : { message: "Profile saved." };
}
