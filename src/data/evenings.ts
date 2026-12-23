/**
 * Community dining evenings. SAMPLE DATES AND PRICES.
 * Past evenings drop off the page by themselves.
 */
export interface Evening {
  date: string;
  time: string;
  price: number;
  /** 0 means full: guests can still join the waitlist */
  seatsLeft: number;
}

export const EVENINGS: Evening[] = [
  { date: '2027-01-15', time: '7:30 PM', price: 1499, seatsLeft: 6 },
  { date: '2027-01-30', time: '7:30 PM', price: 1499, seatsLeft: 3 },
  { date: '2027-02-13', time: '7:30 PM', price: 1499, seatsLeft: 0 },
];

/** Private dinners: SAMPLE limits for the size of the group. */
export const PRIVATE_SEATS = { least: 4, most: 12 };
