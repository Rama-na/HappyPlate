/**
 * Club details used across the site.
 *
 * `instagram`, `whatsapp` and `email` are intentionally empty — fill them in and the footer
 * will render those links automatically. Left blank, they're omitted rather
 * than pointed at a placeholder URL that would go nowhere (or somewhere wrong).
 */
export const SITE = {
  name: 'Happy Plate',
  fullName: 'Happy Plate Supper Club',
  instagram: '',
  /** digits only with country code, e.g. 919876543210 */
  whatsapp: '',
  email: '',
} as const;
