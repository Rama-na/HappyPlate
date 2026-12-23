# Happy Plate

Order food, or subscribe to a week or month of high-protein lunches. The supper
club story lives on the About page.

**Live:** https://rama-na.github.io/HappyPlate/

> **This is a client preview.** Payments are pretend, nothing reaches a kitchen,
> no WhatsApp message is sent, and orders are only saved in the visitor's own
> browser. Dishes, prices, nutrition figures, policies and photos are samples.

## Pages

| Address | Page |
|---|---|
| `#/` | Landing: Order, Protein meals |
| `#/menu` | Menu, with the running total always at the bottom |
| `#/protein` | This week's meals by day, then the plans |
| `#/checkout`, `#/checkout/plan`, `#/checkout/renew` | One checkout page for orders, new plans and renewals |
| `#/confirmed` | Receipt and a preview of the WhatsApp message |
| `#/plan` | Skip, pause, renew. Preview sign-in: any 10-digit number, code `1234` |
| `#/about` | The supper club site, including its own seat reservation form |
| `#/policies/refunds` (`delivery`, `privacy`, `terms`) | Draft policies |

Hash addresses are used because GitHub Pages can only serve one real page.

## What to replace before launch

| Where | What |
|---|---|
| `src/data/menu.ts` | dishes, prices, photos, delivery fee, time slots |
| `src/data/protein.ts` | weekly meals, protein and calories, plan prices |
| `src/data/site.ts` | Instagram, WhatsApp, email |
| `src/pages/Policies.tsx` | draft wording and every `[bracket]` |
| `src/shop/PaySheet.tsx` | pretend payment, to be swapped for Razorpay Checkout |
| `src/shop/store.ts` | browser storage, to be swapped for the backend |

Prices must be worked out again on the server before a real payment is taken;
never trust the total the browser sends.

## Rules the preview follows

- Order by 9 PM for the next day. No Sundays. Chennai (600) pincodes only.
- A skipped or paused day never uses up a meal; the plan runs on until every
  paid meal is delivered (`src/shop/plan.ts`).
- Renewing adds meals to the end of the current plan.

## Stack

React 19, TypeScript and Vite. The About page also uses GSAP and Lenis and is
loaded only when opened, so ordering stays light. Fonts are self-hosted.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173/HappyPlate/
npm run build      # typecheck + production build into dist/
npm run preview    # serve the built site exactly as Pages will
```

`vite.config.ts` sets `base: '/HappyPlate/'` to match the Pages path. That path
is **case-sensitive** — if the repository is ever renamed, update `base` and the
absolute URLs in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Deploying

`.github/workflows/static.yml` installs, builds, and publishes `dist/` to Pages
on every push to the deploy branch (and on demand from the Actions tab). The one
manual step is **Settings → Pages → Source → GitHub Actions**.

## Connecting the supper club reservation form

The form is fully built but inert until it has somewhere to post. Open
**`src/lib/reservation.ts`** and set:

```ts
export const ENDPOINT = 'https://script.google.com/macros/s/…/exec';
```

Until then the last step shows *"This form isn't connected yet"* rather than
losing a registration. Full walkthrough in **[SETUP.md](SETUP.md)**.

## Photography

Food photos in `src/assets/food/` are free Unsplash images standing in for the
kitchen's own. On the About page, all imagery is the club's own, cropped from the supplied originals to remove
baked-in text and social-post furniture, then emitted at several widths as WebP
with JPEG fallbacks (`src/assets/images.ts`).

There is **no food photography yet**. The gallery deliberately shows the room
and the table as it is laid rather than stock plates, and the copy talks about
the menu without describing dishes. Drop real course photography into the
manifest when it exists.

## The signature interaction — the dinner travels with you

One plate crosses the entire page. It is a single fixed SVG (`TravelingPlate`),
not a copy per section, so the evening genuinely travels with the reader: it
sits behind the hero headline, drifts behind *"Not quite a restaurant."*,
arrives at the table, shrinks to ride the timeline, crosses the food, slips
between the type and the room, settles beside the wordmark, and withdraws once
the reservation form starts.

The gaps matter as much as the moves — through the principles and the dinners
no leg is active and the plate simply holds still. Movement, then stillness.

Two implementation notes worth keeping:

- **Ranges are measured in `TravelingPlate`, not handed to ScrollTrigger as
  start/end strings.** One writer reading one scroll value is predictable; a
  trigger per leg each writing its own pose is not — every refresh re-fires
  their callbacks, and the pinned evening forces a refresh as it initialises,
  which left the plate wherever the last callback happened to land.
- **The plate's rings are broken**, echoing the gap in the logo's circle. A
  closed circle would rotate invisibly.

**The Evening** is the one horizontal passage: on a wide screen it pins and the
night travels sideways while you scroll down, with the fork — lifted from the
logo's rim — riding the rail as the progress marker. On a phone, and for anyone
who prefers reduced motion, the vertical column is the base layout and the
horizontal version is layered on top of it, so the five moments are always
reachable rather than clipped inside an un-scrollable row.

## Motion and accessibility

Everything scroll-linked runs through GSAP inside a `gsap.context`, so tweens
and ScrollTriggers are reverted on unmount. `prefers-reduced-motion` is honoured
throughout: Lenis never starts, parallax and scrubs are skipped, and the intro
is bypassed — content renders in its final state. The intro also plays only once
per session (`sessionStorage`).

## A note on React Bits

The brief asked for React Bits components. Its registry (`reactbits.dev`) is
blocked by the network this was built on, so `src/components/motion/` holds
hand-built equivalents — `BlurText`, `SplitText`, `ScrollReveal`,
`AnimatedContent` — with the same names and prop shapes. See
[`src/components/motion/README.md`](src/components/motion/README.md) for how to
swap in the real ones.
