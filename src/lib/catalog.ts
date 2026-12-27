import "server-only";
import { SEED } from "./seed";
import { anonClient, serviceClient, serviceConfigured, supabaseConfigured } from "./supabase/admin";
import type { Catalog } from "./types";

export async function getCatalog(privileged = false): Promise<Catalog> {
  if (!supabaseConfigured()) return { ...SEED, source: "sample" };
  const db = privileged && serviceConfigured() ? serviceClient() : anonClient();
  const [c, p, g, o] = await Promise.all([
    db.from("categories").select("*").eq("active", true).order("sort"),
    db.from("products").select("*").order("sort"),
    db.from("option_groups").select("*").order("sort"),
    db.from("options").select("*").order("sort"),
  ]);
  if (c.error || p.error || g.error || o.error) {
    throw new Error("Could not load the menu: " + (c.error ?? p.error ?? g.error ?? o.error)!.message);
  }
  return {
    source: "supabase",
    categories: c.data!.map((r) => ({ id: r.id, name: r.name, sort: r.sort })),
    products: p.data!.map((r) => ({
      id: r.id, categoryId: r.category_id, name: r.name, description: r.description, pricePkr: r.price_pkr,
      image: r.image, tags: r.tags ?? [], available: r.available, sample: r.sample, sort: r.sort,
    })),
    groups: g.data!.map((r) => ({
      id: r.id, categoryId: r.category_id, name: r.name, kind: r.kind, required: r.required,
      options: o.data!.filter((x) => x.group_id === r.id).map((x) => ({
        id: x.id, name: x.name, priceDeltaPkr: x.price_delta_pkr, available: x.available,
      })),
    })),
  };
}
