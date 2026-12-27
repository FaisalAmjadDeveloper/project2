import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supports both the new key names (publishable/secret) and the legacy ones (anon/service_role).
const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
export const publicKey = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const secretKey = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseConfigured = () => !!url() && !!publicKey();
export const serviceConfigured = () => supabaseConfigured() && !!secretKey();

export function anonClient() {
  return createClient(url()!, publicKey()!, { auth: { persistSession: false } });
}
export function serviceClient() {
  return createClient(url()!, secretKey()!, { auth: { persistSession: false } });
}
