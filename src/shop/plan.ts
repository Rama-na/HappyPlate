import type { Diet } from '../data/menu';
import type { PlanId } from '../data/protein';
import { addDays, firstOpenDay, isSunday, today } from './dates';

/** A subscription a customer has paid for. */
export interface ActivePlan {
  planId: PlanId;
  diet: Diet;
  meals: number;
  start: string;
  name: string;
  phone: string;
  address: string;
  skipped: string[];
  /** finished pauses: no deliveries from `from` up to, not including, `to` */
  pauses: { from: string; to: string }[];
  /** set while paused */
  pausedFrom: string | null;
}

/**
 * Every delivery date for the plan. Skipped and paused days don't use up a meal,
 * so the plan simply runs on until all the paid-for meals have been sent.
 */
export function deliveries(p: ActivePlan): string[] {
  const out: string[] = [];
  let d = p.start;
  for (let guard = 0; out.length < p.meals && guard < 1500; guard++, d = addDays(d, 1)) {
    const day = d;
    if (p.pausedFrom && day >= p.pausedFrom) break;
    if (isSunday(day) || p.skipped.includes(day)) continue;
    if (p.pauses.some((x) => day >= x.from && day < x.to)) continue;
    out.push(day);
  }
  return out;
}

export function mealsLeft(p: ActivePlan): number {
  const t = today();
  return p.meals - deliveries(p).filter((d) => d < t).length;
}

export const skip = (p: ActivePlan, day: string): ActivePlan =>
  p.skipped.includes(day) ? p : { ...p, skipped: [...p.skipped, day] };

export const unskip = (p: ActivePlan, day: string): ActivePlan =>
  ({ ...p, skipped: p.skipped.filter((d) => d !== day) });

export const pause = (p: ActivePlan): ActivePlan => {
  const open = firstOpenDay();
  return { ...p, pausedFrom: p.start > open ? p.start : open };
};

export const resume = (p: ActivePlan): ActivePlan => {
  if (!p.pausedFrom) return p;
  const to = firstOpenDay();
  const pauses = p.pausedFrom < to ? [...p.pauses, { from: p.pausedFrom, to }] : p.pauses;
  return { ...p, pauses, pausedFrom: null };
};

/** The first delivery day after everything already paid for. A paused plan counts as resumed. */
export function nextAfter(p: ActivePlan): string {
  const live = resume(p);
  const due = deliveries({ ...live, meals: live.meals + 1 });
  const open = firstOpenDay();
  const next = due[due.length - 1];
  return next > open ? next : open;
}

/** Add paid-for meals to the end, so nothing already bought is lost. */
export function renew(p: ActivePlan, planId: PlanId, meals: number): ActivePlan {
  if (mealsLeft(p) > 0) return { ...p, planId, meals: p.meals + meals };
  return { ...p, planId, meals, start: firstOpenDay(), skipped: [], pauses: [], pausedFrom: null };
}
