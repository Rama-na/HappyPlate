/**
 * SAMPLE protein meal plans for the client preview. Dishes, prices, protein and
 * calorie figures are placeholders and must be replaced with the kitchen's own
 * measured numbers before launch.
 */
import type { Diet } from './menu';
import paneerTikka from '../assets/food/paneer-tikka.webp';
import rajma from '../assets/food/rajma.webp';
import quinoa from '../assets/food/p-quinoa.webp';
import paneerCorn from '../assets/food/p-paneer-corn.webp';
import chickpea from '../assets/food/p-chickpea.webp';
import rainbow from '../assets/food/p-rainbow.webp';
import eggGreens from '../assets/food/p-egg-greens.webp';
import omelette from '../assets/food/p-omelette.webp';
import eggSpinach from '../assets/food/p-egg-spinach.webp';
import softEggs from '../assets/food/p-soft-eggs.webp';
import friedEgg from '../assets/food/p-fried-egg.webp';
import eggToast from '../assets/food/p-egg-toast.webp';
import chickenVeg from '../assets/food/p-chicken-veg.webp';
import power from '../assets/food/p-power.webp';
import chickenPeas from '../assets/food/p-chicken-peas.webp';
import chickenPepper from '../assets/food/p-chicken-pepper.webp';
import fish from '../assets/food/p-fish.webp';
import keema from '../assets/food/p-keema.webp';

export interface Meal { name: string; protein: number; kcal: number; photo: string }

export const DIETS: { id: Diet; name: string }[] = [
  { id: 'veg', name: 'Veg' },
  { id: 'egg', name: 'Egg' },
  { id: 'nonveg', name: 'Non-veg' },
];

/** Monday to Saturday, in order. */
export const WEEK: Record<Diet, Meal[]> = {
  veg: [
    { name: 'Paneer tikka with peppers', protein: 31, kcal: 460, photo: paneerTikka },
    { name: 'Quinoa and chana bowl', protein: 24, kcal: 480, photo: quinoa },
    { name: 'Rajma with rice', protein: 23, kcal: 510, photo: rajma },
    { name: 'Paneer, corn and greens', protein: 28, kcal: 430, photo: paneerCorn },
    { name: 'Chickpea, peas and curd bowl', protein: 25, kcal: 470, photo: chickpea },
    { name: 'Rainbow chana bowl', protein: 22, kcal: 450, photo: rainbow },
  ],
  egg: [
    { name: 'Egg and greens bowl', protein: 26, kcal: 440, photo: eggGreens },
    { name: 'Masala omelette with toast', protein: 30, kcal: 490, photo: omelette },
    { name: 'Boiled eggs on spinach toast', protein: 24, kcal: 410, photo: eggSpinach },
    { name: 'Soft eggs with avocado toast', protein: 23, kcal: 430, photo: softEggs },
    { name: 'Fried egg, toast and grilled tomato', protein: 22, kcal: 420, photo: friedEgg },
    { name: 'Pepper egg on multigrain', protein: 24, kcal: 440, photo: eggToast },
  ],
  nonveg: [
    { name: 'Grilled chicken and vegetables', protein: 42, kcal: 480, photo: chickenVeg },
    { name: 'Chicken power bowl', protein: 40, kcal: 520, photo: power },
    { name: 'Chicken with peas and corn', protein: 44, kcal: 510, photo: chickenPeas },
    { name: 'Chicken and pepper skillet', protein: 41, kcal: 490, photo: chickenPepper },
    { name: 'Grilled fish with spinach', protein: 38, kcal: 430, photo: fish },
    { name: 'Chicken keema balls with greens', protein: 36, kcal: 460, photo: keema },
  ],
};

export type PlanId = 'weekly' | 'monthly';

export interface Plan {
  id: PlanId;
  name: string;
  meals: number;
  length: string;
  perMeal: Record<Diet, number>;
  points: string[];
}

export const PLANS: Plan[] = [
  {
    id: 'weekly', name: 'Weekly', meals: 6, length: '6 lunches, Monday to Saturday',
    perMeal: { veg: 169, egg: 179, nonveg: 219 },
    points: ['Good for trying it out', 'Skip a day and it moves to the end', 'Free delivery'],
  },
  {
    id: 'monthly', name: 'Monthly', meals: 24, length: '24 lunches, Monday to Saturday',
    perMeal: { veg: 149, egg: 159, nonveg: 195 },
    points: ['Lowest price per meal', 'Skip or pause whenever you travel', 'Free delivery'],
  },
];

export const PLAN_SLOT = '12:30 to 1:30 PM';

export const planById = (id: PlanId): Plan => PLANS.find((p) => p.id === id) ?? PLANS[0];
export const dietName = (d: Diet): string => DIETS.find((x) => x.id === d)?.name ?? '';
export const planPrice = (p: Plan, d: Diet): number => p.perMeal[d] * p.meals;
