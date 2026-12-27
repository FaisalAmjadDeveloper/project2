"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, updateProfile, type FormState } from "@/app/account/actions";

const input = "w-full rounded-lg border border-gold/30 bg-roast px-3 py-2.5 outline-none focus:border-gold";
const btn = "w-full rounded-full bg-gold px-6 py-3 font-medium text-ink disabled:opacity-50";
function Msg({ s }: { s: FormState }) {
  if (!s) return null;
  return s.error ? <p role="alert" className="rounded-lg bg-red-900/40 p-3 text-sm text-red-200">{s.error}</p>
    : <p role="status" className="rounded-lg bg-gold/15 p-3 text-sm text-gold">{s.message}</p>;
}

export function LoginForm() {
  const [s, a, pending] = useActionState(login, null);
  return (
    <form action={a} className="space-y-4">
      <label className="block text-sm">Email<input name="email" type="email" required autoComplete="email" className={input} /></label>
      <label className="block text-sm">Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
      <Msg s={s} /><button disabled={pending} className={btn}>{pending ? "Logging in…" : "Log in"}</button>
      <p className="text-sm text-cream/60">New here? <Link href="/register" className="text-gold underline">Create an account</Link></p>
    </form>
  );
}
export function RegisterForm() {
  const [s, a, pending] = useActionState(register, null);
  return (
    <form action={a} className="space-y-4">
      <label className="block text-sm">Full name<input name="fullName" required minLength={2} autoComplete="name" className={input} /></label>
      <label className="block text-sm">Email<input name="email" type="email" required autoComplete="email" className={input} /></label>
      <label className="block text-sm">Password (8+ characters)<input name="password" type="password" required minLength={8} autoComplete="new-password" className={input} /></label>
      <Msg s={s} /><button disabled={pending} className={btn}>{pending ? "Creating…" : "Create account"}</button>
      <p className="text-sm text-cream/60">Already have an account? <Link href="/login" className="text-gold underline">Log in</Link></p>
    </form>
  );
}
export function ProfileForm({ d }: { d: { fullName: string; phone: string; address: string } }) {
  const [s, a, pending] = useActionState(updateProfile, null);
  return (
    <form action={a} className="space-y-4">
      <label className="block text-sm">Full name<input name="fullName" required defaultValue={d.fullName} className={input} /></label>
      <label className="block text-sm">Mobile number<input name="phone" defaultValue={d.phone} placeholder="03XXXXXXXXX" className={input} /></label>
      <label className="block text-sm">Saved delivery address<textarea name="address" rows={3} defaultValue={d.address} className={input} /></label>
      <Msg s={s} /><button disabled={pending} className={btn}>{pending ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
