/**
 * THE WHOLE MENU: six bowls, one for each day from Monday to Saturday.
 *
 * The customer picks a protein once and it goes on every bowl, so the kitchen
 * cooks one base a day and three proteins, and nobody has to browse a catalogue.
 *
 * SAMPLE DATA. Dishes, prices, protein and calories are placeholders and must be
 * replaced with the kitchen's own measured figures. Photos are free Unsplash
 * images, chosen without meat or egg so they are right for every customer.
 */
import rainbow from '../assets/bowls/rainbow.webp';
import quinoa from '../assets/bowls/quinoa.webp';
import chana from '../assets/bowls/chana.webp';
import burrito from '../assets/bowls/avocado.webp';
import green from '../assets/bowls/green.webp';
import garden from '../assets/bowls/garden.webp';

export type ProteinId = 'paneer' | 'egg' | 'chicken';

export interface Protein {
  id: ProteinId;
  name: string;
  mark: 'veg' | 'egg' | 'nonveg';
  /** what one serving adds to a base bowl */
  protein: number;
  kcal: number;
}

export const PROTEINS: Protein[] = [
  { id: 'paneer', name: 'Paneer', mark: 'veg', protein: 18, kcal: 240 },
  { id: 'egg', name: 'Egg', mark: 'egg', protein: 14, kcal: 160 },
  { id: 'chicken', name: 'Chicken', mark: 'nonveg', protein: 30, kcal: 165 },
];

export interface Bowl {
  name: string;
  inside: string;
  photo: string;
  /** the base bowl, before the protein goes on */
  protein: number;
  kcal: number;
}

/** In order, Monday first. */
export const BOWLS: Bowl[] = [
  { name: 'Rainbow bowl', inside: 'Avocado, roast sweet potato, chickpeas, red cabbage', photo: rainbow, protein: 13, kcal: 310 },
  { name: 'Quinoa bowl', inside: 'Quinoa, spiced beans, kale, avocado, pistachio', photo: quinoa, protein: 15, kcal: 340 },
  { name: 'Chana bowl', inside: 'Roast chickpeas, green peas, thick curd, flatbread', photo: chana, protein: 16, kcal: 330 },
  { name: 'Burrito bowl', inside: 'Beans, guacamole, corn, courgette, brown rice', photo: burrito, protein: 14, kcal: 350 },
  { name: 'Green bowl', inside: 'Herbed millet, cherry tomato, almonds, pomegranate', photo: green, protein: 12, kcal: 330 },
  { name: 'Garden bowl', inside: 'Spinach, carrot, broccoli, radish, sprouts', photo: garden, protein: 11, kcal: 240 },
];

export type LengthId = 'one' | 'week' | 'month';

export interface Length {
  id: LengthId;
  name: string;
  bowls: number;
  note: string;
  each: Record<ProteinId, number>;
}

export const LENGTHS: Length[] = [
  { id: 'one', name: 'One bowl', bowls: 1, note: 'Try it, any day', each: { paneer: 249, egg: 229, chicken: 269 } },
  { id: 'week', name: 'A week', bowls: 6, note: 'Monday to Saturday', each: { paneer: 219, egg: 199, chicken: 239 } },
  { id: 'month', name: 'A month', bowls: 24, note: 'Four weeks of bowls', each: { paneer: 189, egg: 169, chicken: 209 } },
];

export const DELIVERY_TIME = '12:30 to 1:30 PM';

export const proteinById = (id: ProteinId): Protein => PROTEINS.find((p) => p.id === id) ?? PROTEINS[0];
export const lengthById = (id: LengthId): Length => LENGTHS.find((l) => l.id === id) ?? LENGTHS[1];
export const priceOf = (l: Length, p: ProteinId): number => l.each[p] * l.bowls;
export const facts = (b: Bowl, p: Protein) => ({ protein: b.protein + p.protein, kcal: b.kcal + p.kcal });

/** Quoted in the headline copy, so the claim can never drift from the menu. */
export const LEAST_PROTEIN = Math.min(...BOWLS.map((b) => b.protein)) + Math.min(...PROTEINS.map((p) => p.protein));
export const LOWEST_PRICE = Math.min(...LENGTHS.flatMap((l) => Object.values(l.each)));
