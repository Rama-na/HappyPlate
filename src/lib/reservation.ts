/**
 * Table reservations go to a Google Sheet through Code.gs.
 *
 * PASTE YOUR APPS SCRIPT WEB APP URL HERE. Until then the page behaves as a
 * preview: it shows the confirmation and says nothing was sent.
 */
export const ENDPOINT = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

export const isConnected = /^https:\/\/script\.google\.com\//.test(ENDPOINT);

/** Keys must match COLUMNS in Code.gs. `website` is the spam trap and stays empty. */
export interface Reservation {
  fullName: string;
  whatsapp: string;
  allergies: string;
  /** which kind of evening */
  kind: 'Community dining' | 'Private dinner';
  dinner: string;
  seats: string;
  waitlist: 'Yes' | 'No';
  website: string;
}

export async function sendReservation(r: Reservation): Promise<void> {
  if (!isConnected) return;
  const body = JSON.stringify({ source: 'happyplate.site', ...r });
  let res: Response;
  try {
    res = await fetch(ENDPOINT, { method: 'POST', body });
  } catch {
    // Apps Script sometimes answers without readable CORS headers. Send it blind;
    // the row still lands in the sheet.
    await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body });
    return;
  }
  const out = (await res.json()) as { ok?: boolean; error?: string };
  if (!out.ok) throw new Error(out.error ?? 'sheet-error');
}
