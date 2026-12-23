import { useSyncExternalStore } from 'react';
import type { LengthId, ProteinId } from '../data/bowls';
import type { ActivePlan } from './plan';

/**
 * Preview storage. Everything lives in this browser; nothing is sent anywhere.
 * The backend replaces the `order` and `plan` writes, and must work out the
 * price itself rather than trust the browser.
 */
export interface Order {
  id: string;
  what: string;
  bowls: number;
  total: number;
  date: string;
  renewal: boolean;
  name: string;
  phone: string;
  address: string;
  paidWith: string;
}

export interface Details { name: string; phone: string; address: string; pincode: string }

interface State {
  protein: ProteinId;
  length: LengthId;
  details: Details;
  order: Order | null;
  plan: ActivePlan | null;
}

const KEY = 'hp-preview-v2';
const EMPTY: State = {
  protein: 'paneer',
  length: 'week',
  details: { name: '', phone: '', address: '', pincode: '' },
  order: null,
  plan: null,
};

function load(): State {
  try {
    return { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<State>) };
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

export function useStore(): State {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
  );
}

export const rupees = (n: number): string => `₹${n.toLocaleString('en-IN')}`;
export const newOrderId = (): string => `HP${Math.floor(1000 + Math.random() * 9000)}`;
export const plural = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`;

/** Ten digits, however it was typed: +91 98765 43210, 098765-43210 and so on. */
export const cleanPhone = (s: string): string => s.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
export const isPhone = (s: string): boolean => /^[6-9]\d{9}$/.test(cleanPhone(s));
