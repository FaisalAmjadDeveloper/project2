import { priceLine } from "./pricing";
import type { Catalog, Product } from "./types";

export const MOODS = [["happy", "Happy"], ["romantic", "Romantic"], ["relaxed", "Relaxed"], ["energetic", "Energetic"], ["work", "Work Mode"], ["sweet", "Feeling Sweet"], ["special", "Something Special"]] as const;
export const TASTES = [["strong", "Strong"], ["mild", "Mild"], ["sweet", "Sweet"], ["lesssugar", "Less Sugar"], ["iced", "Iced"], ["hot", "Hot"], ["matcha", "Matcha"], ["chocolate", "Chocolate"], ["dessert", "Desserts"], ["new", "Something New"]] as const;
const label = (list: readonly (readonly [string, string])[], id: string) => list.find((x) => x[0] === id)?.[1] ?? id;

export type Person = { label: string; mood: string; taste: string };
export type RecLine = { productId: string; name: string; image: string | null; qty: number; unitPkr: number; optionIds: string[]; reason: string };
export type RecResult = { ok: true; lines: RecLine[] } | { ok: false; error: string };

/** Default selection = first option of every required group (the "regular" version). */
export function defaults(cat: Catalog, p: Product) {
  const optionIds = cat.groups.filter((g) => g.categoryId === p.categoryId && g.required).flatMap((g) => g.options.filter((o) => o.available).slice(0, 1).map((o) => o.id));
  const r = priceLine(cat, p, optionIds);
  return "error" in r ? null : { optionIds, unit: r.unit };
}

export function recommend(cat: Catalog, people: Person[], budgetPkr: number): RecResult {
  const pool = cat.products.filter((p) => p.available).map((p) => ({ p, d: defaults(cat, p) })).filter((x): x is { p: Product; d: { optionIds: string[]; unit: number } } => !!x.d);
  const drinks = pool.filter((x) => x.p.categoryId !== "bakery");
  const food = pool.filter((x) => x.p.categoryId === "bakery");
  if (!drinks.length) return { ok: false, error: "No drinks are available right now." };
  const cheapest = Math.min(...drinks.map((x) => x.d.unit));
  if (cheapest * people.length > budgetPkr)
    return { ok: false, error: `This budget is too low for ${people.length} drink${people.length > 1 ? "s" : ""}. The cheapest drink is PKR ${cheapest}.` };

  const picked = new Map<string, RecLine>();
  let spent = 0;
  const score = (x: { p: Product }, per: Person) => (x.p.tags.includes(per.taste) ? 3 : 0) + (x.p.tags.includes(per.mood) ? 2 : 0) - (picked.get(x.p.id)?.qty ?? 0) * 1.5;
  const reason = (p: Product, per: Person) => {
    const m: string[] = [];
    if (p.tags.includes(per.taste)) m.push(`your ${label(TASTES, per.taste).toLowerCase()} taste`);
    if (p.tags.includes(per.mood)) m.push(`${label(MOODS, per.mood).toLowerCase()} mood`);
    return m.length ? `Fits ${m.join(" and ")}${people.length > 1 ? ` (${per.label})` : ""}.` : `A popular all-rounder${people.length > 1 ? ` for ${per.label}` : ""}.`;
  };
  const take = (x: { p: Product; d: { optionIds: string[]; unit: number } }, why: string) => {
    const cur = picked.get(x.p.id);
    if (cur) { cur.qty++; if (!cur.reason.includes(why)) cur.reason += " " + why; }
    else picked.set(x.p.id, { productId: x.p.id, name: x.p.name, image: x.p.image, qty: 1, unitPkr: x.d.unit, optionIds: x.d.optionIds, reason: why });
    spent += x.d.unit;
  };

  people.forEach((per, i) => {
    const reserve = cheapest * (people.length - i - 1);
    const fits = drinks.filter((x) => spent + x.d.unit + reserve <= budgetPkr);
    const best = [...fits].sort((a, b) => score(b, per) - score(a, per) || a.p.sort - b.p.sort)[0];
    take(best, reason(best.p, per));
  });

  // Food: one per person for dessert lovers, otherwise one per two people when the mood/taste is sweet or special.
  const sweetTooth = (per: Person) => per.taste === "dessert" || ["sweet", "chocolate"].includes(per.taste) || ["sweet", "special"].includes(per.mood);
  const foodCount = people.some((p) => p.taste === "dessert") ? people.length : people.filter(sweetTooth).length ? Math.ceil(people.filter(sweetTooth).length / 2) : 0;
  const lead = people.find(sweetTooth) ?? people[0];
  for (let i = 0; i < foodCount; i++) {
    const fits = food.filter((x) => spent + x.d.unit <= budgetPkr);
    if (!fits.length) break;
    const best = [...fits].sort((a, b) => score(b, lead) - score(a, lead) || a.p.sort - b.p.sort)[0];
    take(best, "Something sweet to share.");
  }
  return { ok: true, lines: [...picked.values()] };
}
