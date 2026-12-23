import { useSyncExternalStore } from 'react';
import { DELIVERY_FEE, FREE_DELIVERY_FROM, ITEMS, type Diet } from '../data/menu';
import type { PlanId } from '../data/protein';
import type { ActivePlan } from './plan';

/**
 * Preview storage. Everything lives in this browser; nothing is sent anywhere.
 * When the backend arrives, `placeOrder` and the plan setters are the calls to
 * replace.
 */
export interface Order {
  id: string;
  kind: 'food' | 'plan';
  renewal?: boolean;
  lines: { name: string; qty: number; amount: number }[];
  delivery: number;
  total: number;
  date: string;
  slot: string;
  name: string;
  phone: string;
  address: string;
  paidWith: string;
}

export interface Details { name: string; phone: string; address: string; pincode: string }

interface State {
  cart: Record<string, number>;
  choice: { planId: PlanId; diet: Diet };
  details: Details;
  order: Order | null;
  plan: ActivePlan | null;
}

const KEY = 'hp-preview-v1';
const EMPTY: State = {
  cart: {},
  choice: { planId: 'weekly', diet: 'veg' },
  details: { name: '', phone: '', address: '', pincode: '' },
  order: null,
  plan: null,
};

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<State>;
    const cart = Object.fromEntries(Object.entries(saved.cart ?? {}).filter(([id]) => ITEMS[id]));
    return { ...EMPTY, ...saved, cart };
  } catch {
    return EMPTY;
  }
}

let state = load();
const listeners = new Set<() => void>();

export function set(patch: Partial<State>): void {
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep going in memory */ }
  listeners.forEach((l) => l());
}

export const get = (): State => state;

export function useShop(): State {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    get,
  );
}

export function changeQty(id: string, by: number): void {
  const qty = Math.max(0, Math.min(20, (state.cart[id] ?? 0) + by));
  const cart = { ...state.cart };
  if (qty) cart[id] = qty; else delete cart[id];
  set({ cart });
}

export function cartTotals(cart: Record<string, number>) {
  const lines = Object.entries(cart).map(([id, qty]) => ({ item: ITEMS[id], qty }));
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const food = lines.reduce((n, l) => n + l.qty * l.item.price, 0);
  const delivery = !count || food >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { lines, count, food, delivery, total: food + delivery };
}

export const rupees = (n: number): string => `₹${n.toLocaleString('en-IN')}`;
export const newOrderId = (): string => `HP${Math.floor(1000 + Math.random() * 9000)}`;
