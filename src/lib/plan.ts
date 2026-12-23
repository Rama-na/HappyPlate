import { BOWLS, type Bowl, type LengthId, type ProteinId } from '../data/bowls';
import { addDays, firstOpenDay, isSunday, toDate, today } from './dates';

/** A subscription a customer has paid for. */
export interface ActivePlan {
  lengthId: LengthId;
  protein: ProteinId;
  bowls: number;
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
 * Every delivery date for the plan. Skipped and paused days don't use up a bowl,
 * so the plan simply runs on until all the paid-for bowls have been sent.
 */
export function deliveries(p: ActivePlan): string[] {
  const out: string[] = [];
  let d = p.start;
  for (let guard = 0; out.length < p.bowls && guard < 1500; guard++, d = addDays(d, 1)) {
    const day = d;
    if (p.pausedFrom && day >= p.pausedFrom) break;
    if (isSunday(day) || p.skipped.includes(day)) continue;
    if (p.pauses.some((x) => day >= x.from && day < x.to)) continue;
    out.push(day);
  }
  return out;
}

export function bowlsLeft(p: ActivePlan): number {
  const t = today();
  return p.bowls - deliveries(p).filter((d) => d < t).length;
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
  const due = deliveries({ ...live, bowls: live.bowls + 1 });
  const open = firstOpenDay();
  const next = due[due.length - 1];
  return next > open ? next : open;
}

/** Add paid-for bowls to the end, so nothing already bought is lost. */
export function renew(p: ActivePlan, lengthId: LengthId, bowls: number): ActivePlan {
  if (bowlsLeft(p) > 0) return { ...p, lengthId, bowls: p.bowls + bowls };
  return { ...p, lengthId, bowls, start: firstOpenDay(), skipped: [], pauses: [], pausedFrom: null };
}

/** Each weekday always has the same bowl. */
export const bowlOn = (day: string): Bowl => BOWLS[toDate(day).getDay() - 1];
