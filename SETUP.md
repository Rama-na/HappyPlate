# Setup: sending table reservations to a Google Sheet

The Reservation page works as a preview until this is done: it shows the
confirmation and says nothing was sent.

1. Make a Google Sheet. Copy its ID from the address, between `/d/` and `/edit`.
2. In the Sheet: **Extensions → Apps Script**. Paste in **`Code.gs`** and set
   `SHEET_ID`. Set `NOTIFY_EMAIL` if you want an email for each reservation.
3. Run `testSetup` once and authorise it. This creates the header row.
4. **Deploy → New deployment → Web app.** Execute as **Me**, access **Anyone**.
   Copy the `/exec` address.
5. Paste it into `ENDPOINT` in **`src/lib/reservation.ts`**, commit and push.

Both forms (community dining and private dinner) send name, mobile, evening,
seats, dining type, waitlist and an optional note. The
older columns in `Code.gs` stay in place, blank, so an existing sheet does not
shift. If your sheet already has a header row, add **Evening**, **Seats** and
**Dining type** to the end of it by hand.

Seats left are not counted automatically yet. Update `seatsLeft` in
`src/data/evenings.ts` as reservations come in.
