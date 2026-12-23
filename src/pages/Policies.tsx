import { DELIVERY_TIME } from '../data/bowls';
import { useTitle } from '../lib/router';
import { Page } from '../ui/ui';

/** DRAFT wording. The owner must confirm it and fill every [bracket] before launch. */
const PAGES = [
  {
    id: 'refunds', name: 'Refunds', title: 'Refunds and cancellations',
    body: [
      'Cancel a single bowl before 9 PM the night before delivery and we refund the full amount. After that the food is already being prepared, so it can’t be cancelled.',
      'If something arrives wrong, spoiled or missing, message us on WhatsApp the same day with a photo. We will send a replacement or refund that item.',
      'On a plan you can skip days or pause, and those bowls are kept for later. If you want to stop altogether, we refund the bowls you have not received at the price you paid for each.',
      'Table reservations are free to cancel up to the day before.',
      'Refunds go back to the account or card you paid with, usually within 5 to 7 working days.',
    ],
  },
  {
    id: 'delivery', name: 'Delivery', title: 'Delivery',
    body: [
      'We deliver in Chennai, to pincodes beginning with 600, Monday to Saturday.',
      `Bowls arrive ${DELIVERY_TIME}. Delivery is free.`,
      'Order before 9 PM for the next day. If nobody can receive the food, we call once and leave it where you ask us to.',
    ],
  },
  {
    id: 'privacy', name: 'Privacy', title: 'Privacy',
    body: [
      'We ask for your name, mobile number and address so we can deliver your food, hold your seats and send updates on WhatsApp.',
      'Payments are handled by our payment provider. We never see or store your card or UPI details.',
      'We share your address with the person delivering your order and with nobody else. We do not sell your details.',
      'To see or delete what we hold about you, write to [contact email].',
    ],
  },
  {
    id: 'terms', name: 'Terms', title: 'Terms',
    body: [
      'This site is run by [registered business name], [registered address]. FSSAI licence [number]. GSTIN [number, if registered].',
      'Prices are in rupees and include tax. We may change the bowls or prices, but never for an order you have already paid for.',
      'Our kitchen handles milk, nuts, gluten, egg, fish and meat. Tell us about any allergy before you order.',
      'Protein and calorie figures are estimates and are not medical advice.',
      'Plans are prepaid. They do not renew on their own.',
    ],
  },
];

export function Policies({ id }: { id: string }) {
  const page = PAGES.find((p) => p.id === id) ?? PAGES[0];
  useTitle(`${page.title} | Happy Plate`);
  return (
    <Page narrow>
        <nav className="tabs" aria-label="Policies">
          {PAGES.map((p) => (
            <a key={p.id} href={`#/policies/${p.id}`} aria-current={p.id === page.id ? 'page' : undefined}>{p.name}</a>
          ))}
        </nav>
        <h1>{page.title}</h1>
        <div className="prose">{page.body.map((t) => <p key={t}>{t}</p>)}</div>
        <p className="notice">Draft wording for the owner to confirm. Items in [brackets] still need filling in.</p>
    </Page>
  );
}
