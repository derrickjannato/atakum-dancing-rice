import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import type { MenuItem } from "@/config";
import { cartCount, cartTotal, type CartLine } from "@/lib/order";

type Action =
  | { type: "add"; item: MenuItem }
  | { type: "dec"; id: string }
  | { type: "clear" }
  | { type: "load"; lines: CartLine[] };

function reducer(lines: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "add": {
      const found = lines.find((l) => l.item.id === action.item.id);
      if (found) return lines.map((l) => (l === found ? { ...l, qty: l.qty + 1 } : l));
      const { id, name, price } = action.item;
      return [...lines, { item: { id, name, price }, qty: 1 }];
    }
    case "dec":
      return lines.flatMap((l) => (l.item.id !== action.id ? [l] : l.qty > 1 ? [{ ...l, qty: l.qty - 1 }] : []));
    case "clear":
      return [];
    case "load":
      return action.lines;
  }
}

type CartCtx = {
  lines: CartLine[];
  count: number;
  total: number;
  add: (item: MenuItem) => void;
  dec: (id: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  qtyOf: (id: string) => number;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "pilavhane-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "load", lines: JSON.parse(raw) as CartLine[] });
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const add = useCallback((item: MenuItem) => dispatch({ type: "add", item }), []);
  const dec = useCallback((id: string) => dispatch({ type: "dec", id }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: cartCount(lines),
      total: cartTotal(lines),
      add,
      dec,
      clear,
      open,
      setOpen,
      qtyOf: (id) => lines.find((l) => l.item.id === id)?.qty ?? 0,
    }),
    [lines, add, dec, clear, open],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
