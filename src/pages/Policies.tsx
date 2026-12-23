import { DELIVERY_FEE, FREE_DELIVERY_FROM, SLOTS } from '../data/menu';
import { PLAN_SLOT } from '../data/protein';
import { useTitle } from '../shop/router';
import { rupees } from '../shop/store';
import { ShopFooter, ShopHeader } from '../shop/ui';

/** DRAFT wording. The owner must confirm it and fill every [bracket] before launch. */
const PAGES = [
  {
    id: 'refunds', name: 'Refunds', title: 'Refunds and cancellations',
    body: [
      'Cancel a one-off order before 9 PM the night before delivery and we refund the full amount. After that the food is already being prepared, so it can’t be cancelled.',
      'If something arrives wrong, spoiled or missing, message us on WhatsApp the same day with a photo. We will send a replacement or refund that item.',
      'On a meal plan you can skip days or pause, and those meals are kept for later. If you want to stop altogether, we refund the meals you have not received at the price you paid for each.',
      'Refunds go back to the account or card you paid with, usually within 5 to 7 working days.',
    ],
  },
  {
    id: 'delivery', name: 'Delivery', title: 'Delivery',
    body: [
      'We deliver in Chennai, to pincodes beginning with 600, Monday to Saturday.',
      `One-off orders arrive ${SLOTS.join(' or ')}. Meal plan lunches arrive ${PLAN_SLOT}.`,
      `Delivery is ${rupees(DELIVERY_FEE)}, and free on orders of ${rupees(FREE_DELIVERY_FROM)} or more. Meal plans include delivery.`,
      'Order before 9 PM for the next day. If nobody can receive the food, we call once and leave it where you ask us to.',
    ],
  },
  {
    id: 'privacy', name: 'Privacy', title: 'Privacy',
    body: [
      'We ask for your name, mobile number and address so we can deliver your food and send order updates on WhatsApp.',
      'Payments are handled by our payment provider. We never see or store your card or UPI details.',
      'We share your address with the person delivering your order and with nobody else. We do not sell your details.',
      'To see or delete what we hold about you, write to [contact email].',
    ],
  },
  {
    id: 'terms', name: 'Terms', title: 'Terms',
    body: [
      'This site is run by [registered business name], [registered address]. FSSAI licence [number]. GSTIN [number, if registered].',
      'Prices are in rupees and include tax. We may change the menu or prices, but never for an order you have already paid for.',
      'Our kitchen handles milk, nuts, gluten, egg, fish and meat. Tell us about any allergy before you order.',
      'Protein and calorie figures are estimates and are not medical advice.',
      'Meal plans are prepaid. They do not renew on their own.',
    ],
  },
];

export function Policies({ id }: { id: string }) {
  const page = PAGES.find((p) => p.id === id) ?? PAGES[0];
  useTitle(`${page.title} | Happy Plate`);
  return (
    <div className="shop">
      <ShopHeader title="Policies" />
      <main id="main" className="page page--narrow">
        <nav className="tabs" aria-label="Policies">
          {PAGES.map((p) => (
            <a key={p.id} href={`#/policies/${p.id}`} aria-current={p.id === page.id ? 'page' : undefined}>{p.name}</a>
          ))}
        </nav>
        <h1 className="page__h">{page.title}</h1>
        <div className="prose">{page.body.map((t) => <p key={t}>{t}</p>)}</div>
        <p className="notice">Draft wording for the owner to confirm. Items in [brackets] still need filling in.</p>
      </main>
      <ShopFooter />
    </div>
  );
}
