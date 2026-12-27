import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicKey, supabaseConfigured } from "./admin";

export async function userClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, publicKey()!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a Server Component; proxy refreshes sessions */ }
      },
    },
  });
}

/** Verified user (validated with the auth server, not just the cookie). */
export async function currentUser() {
  if (!supabaseConfigured()) return null;
  const { data } = await (await userClient()).auth.getUser();
  return data.user;
}
