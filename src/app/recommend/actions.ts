"use server";
import { z } from "zod";
import { getCatalog } from "@/lib/catalog";
import { MOODS, TASTES, recommend, type RecResult } from "@/lib/recommend";

const ids = (l: readonly (readonly [string, string])[]) => z.enum(l.map((x) => x[0]) as [string, ...string[]]);
const schema = z.object({
  people: z.array(z.object({ label: z.string().max(40), mood: ids(MOODS), taste: ids(TASTES) })).min(1).max(12),
  budgetPkr: z.number().int().min(100).max(200000),
});
export async function getRecommendation(input: unknown): Promise<RecResult> {
  const p = schema.safeParse(input);
  if (!p.success) return { ok: false, error: "Please complete all choices and enter a valid budget." };
  return recommend(await getCatalog(), p.data.people, p.data.budgetPkr);
}
