# Happy Plate

Fresh, high-protein bowls delivered in Chennai, and dinners at our own table.

**Live:** https://rama-na.github.io/HappyPlate/

> **This is a client preview.** Payments are pretend, nothing reaches a kitchen
> and no WhatsApp message is sent. Bowls, prices, nutrition figures, dates,
> policies and food photos are samples.

## The idea

*Less menu. Better food. Clearer brand. Simpler experience.*

- **Six bowls, one for each day** from Monday to Saturday. That is the whole menu.
- **The customer picks a protein once** (paneer, egg or chicken) and it goes on
  every bowl, so the kitchen cooks one base a day.
- **One bowl, a week or a month.** Same page, same checkout, no basket.

## Pages

Three links, the same on every page: **About, Meal plan, Reservation**.

| Address | Page |
|---|---|
| `#/` | Landing |
| `#/about` | What we make and why |
| `#/meal-plan` | The six bowls, protein, and how many |
| `#/reservation` | Choose community dining or a private dinner |
| `#/reservation/community` | Reserve seats on a shared evening |
| `#/reservation/private` | Ask for a date for your own group |
| `#/checkout`, `#/checkout/renew` | Date, address, pay |
| `#/confirmed` | Receipt and the WhatsApp message |
| `#/my-plan` | Skip, pause, renew. Any 10-digit mobile number, code `1234` |
| `#/policies/refunds` (`delivery`, `privacy`, `terms`) | Draft policies |

## Design rules

- Espresso and cream, gold for the logo and the main action, wine as a rare
  accent. Cormorant Garamond for headlines, Inter for everything else.
- The logo stays gold and always sits on a dark ground.
- The landing photo is our own dining room.
- Every bowl is photographed from above and shown as a full circle, like the
  plate in the logo.
- One main action per screen.

## What to replace before launch

| Where | What |
|---|---|
| `src/data/bowls.ts` | bowls, photos, prices, protein and calories |
| `src/data/evenings.ts` | community dates, price, seats left; private group size |
| `src/data/site.ts` | Instagram and WhatsApp |
| `src/pages/About.tsx` | check every claim about how the food is made |
| `src/pages/Policies.tsx` | draft wording and every `[bracket]` |
| `src/ui/PaySheet.tsx` | pretend payment, to become Razorpay Checkout |
| `src/lib/store.ts` | browser storage, to become the backend |
| `src/lib/reservation.ts` | the reservation sheet, see [SETUP.md](SETUP.md) |

Work out prices again on the server before taking a real payment; never trust
the total the browser sends.

## Rules the preview follows

- Order by 9 PM for the next day. No Sundays. Chennai (600) pincodes only.
- A skipped or paused day never uses up a bowl (`src/lib/plan.ts`).
- Renewing adds bowls to the end of the current plan.

## Running it

```bash
npm install
npm run dev
npm run build
```

React 19, TypeScript and Vite, with no other runtime libraries. Pushing to the
deploy branch publishes to GitHub Pages. `base` in `vite.config.ts` must match
the repository name exactly, including capitals.
