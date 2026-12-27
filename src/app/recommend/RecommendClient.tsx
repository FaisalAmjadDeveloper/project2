"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useCart } from "@/components/CartProvider";
import { formatPkr } from "@/lib/pricing";
import { MOODS, TASTES, type RecLine } from "@/lib/recommend";
import { getRecommendation } from "./actions";

const WITH = [["solo", "Solo", 1], ["couple", "Couple", 2], ["friends", "Friends", 4], ["family", "Family", 4]] as const;
const PRESETS = [500, 1000, 1500, 2000];
const sel = "w-full rounded-lg border border-gold/30 bg-roast px-3 py-2";
const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm ${on ? "border-gold bg-gold text-ink" : "border-gold/30"}`;

type P = { mood: string; taste: string; label: string };
export function RecommendClient() {
  const [who, setWho] = useState<string>("solo");
  const [n, setN] = useState(1);
  const [individual, setIndividual] = useState(false);
  const [people, setPeople] = useState<P[]>([{ mood: "relaxed", taste: "mild", label: "Person 1" }]);
  const [preset, setPreset] = useState<number | "custom">(1000);
  const [custom, setCustom] = useState("");
  const [perPerson, setPerPerson] = useState(false);
  const [lines, setLines] = useState<RecLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { add } = useCart();
  const router = useRouter();

  const count = Math.max(1, Math.min(12, n));
  const budgetInput = preset === "custom" ? Number(custom) : preset;
  const budget = perPerson ? budgetInput * count : budgetInput;
  const rows: P[] = Array.from({ length: count }, (_, i) => people[individual ? i : 0] ?? { mood: "relaxed", taste: "mild", label: "" });
  const setPerson = (i: number, patch: Partial<P>) => setPeople((p) => { const c = [...p]; while (c.length <= i) c.push({ mood: "relaxed", taste: "mild", label: "" }); c[i] = { ...c[i], ...patch }; return c; });

  const total = (lines ?? []).reduce((s, l) => s + l.unitPkr * l.qty, 0);
  function go() {
    setError(null);
    if (!(budgetInput >= 100)) return setError("Enter a budget of at least PKR 100.");
    start(async () => {
      const r = await getRecommendation({ budgetPkr: Math.round(budget), people: rows.map((x, i) => ({ label: individual ? x.label || `Person ${i + 1}` : `Person ${i + 1}`, mood: x.mood, taste: x.taste })) });
      if (r.ok) setLines(r.lines); else { setLines(null); setError(r.error); }
    });
  }
  const setQty = (id: string, q: number) => setLines((l) => l && l.map((x) => (x.productId === id ? { ...x, qty: q } : x)).filter((x) => x.qty > 0));
  function addAll() {
    lines?.forEach((l) => add({ productId: l.productId, optionIds: l.optionIds, qty: l.qty }));
    router.push("/cart");
  }

  return (
    <div className="mt-8 space-y-7">
      <fieldset><legend className="mb-2 text-sm uppercase tracking-wider text-gold">Who are you coming with?</legend>
        <div className="flex flex-wrap gap-2">{WITH.map(([id, name, def]) => (
          <button key={id} type="button" aria-pressed={who === id} onClick={() => { setWho(id); setN(def); setIndividual(id === "friends" || id === "family"); }} className={chip(who === id)}>{name}</button>))}</div>
      </fieldset>
      <label className="block max-w-[10rem] text-sm">Number of people
        <input type="number" min={1} max={12} value={n} onChange={(e) => setN(Number(e.target.value) || 1)} className={sel} /></label>
      {count > 1 && (
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={individual} onChange={(e) => setIndividual(e.target.checked)} />
          Group planner: set a different mood and taste for each person</label>)}
      <div className="space-y-3">
        {(individual ? rows : rows.slice(0, 1)).map((r, i) => (
          <div key={i} className="grid gap-3 rounded-xl border border-gold/20 bg-roast p-4 sm:grid-cols-3">
            {individual ? <label className="text-sm">Name<input value={r.label} placeholder={`Person ${i + 1}`} onChange={(e) => setPerson(i, { label: e.target.value })} className={sel} /></label> : <p className="self-end text-sm text-cream/60">Same for everyone</p>}
            <label className="text-sm">Mood<select value={r.mood} onChange={(e) => setPerson(i, { mood: e.target.value })} className={sel}>{MOODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label className="text-sm">Taste<select value={r.taste} onChange={(e) => setPerson(i, { taste: e.target.value })} className={sel}>{TASTES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          </div>))}
      </div>
      <fieldset><legend className="mb-2 text-sm uppercase tracking-wider text-gold">Budget (PKR)</legend>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => <button key={p} type="button" aria-pressed={preset === p} onClick={() => setPreset(p)} className={chip(preset === p)}>{p.toLocaleString()}</button>)}
          <button type="button" aria-pressed={preset === "custom"} onClick={() => setPreset("custom")} className={chip(preset === "custom")}>Custom</button>
          {preset === "custom" && <input type="number" min={100} aria-label="Custom budget" value={custom} onChange={(e) => setCustom(e.target.value)} className="w-32 rounded-lg border border-gold/30 bg-roast px-3 py-2" />}
        </div>
        <div className="mt-3 flex gap-4 text-sm">
          <label><input type="radio" name="bt" checked={!perPerson} onChange={() => setPerPerson(false)} /> Whole group</label>
          <label><input type="radio" name="bt" checked={perPerson} onChange={() => setPerPerson(true)} /> Per person</label>
        </div>
        {budgetInput > 0 && <p className="mt-2 text-xs text-cream/50">Total budget: {formatPkr(Math.round(budget))}</p>}
      </fieldset>
      <button onClick={go} disabled={pending} className="rounded-full bg-gold px-7 py-3 font-medium text-ink disabled:opacity-50">{pending ? "Finding…" : "Suggest my order"}</button>
      {error && <p role="alert" className="rounded-lg bg-red-900/40 p-3 text-red-200">{error}</p>}

      {lines && (
        <section aria-live="polite" className="rounded-2xl border border-gold/20 bg-roast p-5">
          <h2 className="font-display text-2xl">Your suggestion</h2>
          {lines.length === 0 ? <p className="mt-3 text-cream/60">Nothing selected.</p> : (
            <ul className="mt-4 divide-y divide-gold/15">{lines.map((l) => (
              <li key={l.productId} className="flex items-center gap-4 py-3">
                {l.image ? <Image src={l.image} alt={l.name} width={72} height={72} className="size-16 rounded-lg object-cover" /> : <div className="flex size-16 items-center justify-center rounded-lg bg-espresso text-[10px] text-gold/60">No photo</div>}
                <div className="flex-1"><p className="font-display text-lg">{l.name}</p><p className="text-sm text-cream/60">{l.reason}</p><p className="text-sm text-gold">{formatPkr(l.unitPkr)} each</p></div>
                <div className="flex items-center rounded-full border border-gold/30">
                  <button aria-label={`Decrease ${l.name}`} onClick={() => setQty(l.productId, l.qty - 1)} className="px-3 py-1.5">−</button>
                  <span className="w-6 text-center">{l.qty}</span>
                  <button aria-label={`Increase ${l.name}`} onClick={() => setQty(l.productId, l.qty + 1)} className="px-3 py-1.5">+</button>
                </div>
              </li>))}</ul>)}
          <div className="mt-4 space-y-1 border-t border-gold/20 pt-3 text-sm">
            <p className="flex justify-between"><span>Total ({lines.map((l) => `${l.qty}×${l.unitPkr}`).join(" + ") || "—"})</span><span className="text-lg text-gold">{formatPkr(total)}</span></p>
            <p className="flex justify-between"><span>Budget</span><span>{formatPkr(Math.round(budget))}</span></p>
            {total <= budget ? <p className="flex justify-between"><span>Remaining</span><span>{formatPkr(Math.round(budget) - total)}</span></p>
              : <p role="alert" className="rounded bg-red-900/40 p-2 text-red-200">You are over budget by {formatPkr(total - Math.round(budget))}.</p>}
          </div>
          <p className="mt-2 text-xs text-cream/40">Regular size and default options are used. You can customise each item in the cart by re-adding it from the menu. Delivery fee is added at checkout.</p>
          <button onClick={addAll} disabled={lines.length === 0} className="mt-4 w-full rounded-full bg-gold px-6 py-3 font-medium text-ink disabled:opacity-40">Add all to cart</button>
        </section>)}
    </div>
  );
}
