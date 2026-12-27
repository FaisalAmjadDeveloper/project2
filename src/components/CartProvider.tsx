"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CartLine } from "@/lib/types";

type Ctx = {
  lines: CartLine[]; ready: boolean; count: number;
  add: (l: Omit<CartLine, "key">) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};
const C = createContext<Ctx | null>(null);
const KEY = "mpc-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Hydrate from localStorage after mount (avoids SSR mismatch)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setLines(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines, ready]);
  const add = useCallback((l: Omit<CartLine, "key">) => {
    const key = l.productId + "|" + [...l.optionIds].sort().join(",");
    setLines((p) => p.some((x) => x.key === key)
      ? p.map((x) => (x.key === key ? { ...x, qty: Math.min(50, x.qty + l.qty) } : x))
      : [...p, { ...l, key }]);
  }, []);
  const setQty = useCallback((key: string, qty: number) =>
    setLines((p) => (qty <= 0 ? p.filter((x) => x.key !== key) : p.map((x) => (x.key === key ? { ...x, qty: Math.min(50, qty) } : x)))), []);
  const clear = useCallback(() => setLines([]), []);
  return <C.Provider value={{ lines, ready, count: lines.reduce((s, l) => s + l.qty, 0), add, setQty, clear }}>{children}</C.Provider>;
}
export const useCart = () => {
  const c = useContext(C);
  if (!c) throw new Error("CartProvider missing");
  return c;
};
