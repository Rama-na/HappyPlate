/**
 * SAMPLE MENU for the client preview. Dishes, prices and photos are all
 * placeholders. Replace the entries here; the pages read straight from them.
 * Photos are free Unsplash images, not the kitchen's own food.
 */
import idli from '../assets/food/idli.webp';
import dosa from '../assets/food/dosa.webp';
import tiffin from '../assets/food/tiffin.webp';
import thali from '../assets/food/thali.webp';
import chickenBiryani from '../assets/food/chicken-biryani.webp';
import vegBiryani from '../assets/food/veg-biryani.webp';
import friedRice from '../assets/food/fried-rice.webp';
import rajma from '../assets/food/rajma.webp';
import paneerButter from '../assets/food/paneer-butter.webp';
import chickenCurry from '../assets/food/chicken-curry.webp';
import mutton from '../assets/food/mutton.webp';
import samosa from '../assets/food/samosa.webp';
import pavBhaji from '../assets/food/pav-bhaji.webp';
import chaat from '../assets/food/chaat.webp';
import paneerTikka from '../assets/food/paneer-tikka.webp';
import halwa from '../assets/food/halwa.webp';
import coffee from '../assets/food/coffee.webp';

export type Diet = 'veg' | 'egg' | 'nonveg';

export interface Item {
  id: string;
  name: string;
  about: string;
  price: number;
  diet: Diet;
  photo: string;
}

export interface Category {
  id: string;
  name: string;
  photo: string;
  items: Item[];
}

export const MENU: Category[] = [
  {
    id: 'breakfast', name: 'Breakfast', photo: dosa,
    items: [
      { id: 'idli', name: 'Idli', about: 'Three soft idlis with coconut chutney', price: 70, diet: 'veg', photo: idli },
      { id: 'masala-dosa', name: 'Masala dosa', about: 'Crisp dosa, potato filling, sambar and chutneys', price: 120, diet: 'veg', photo: dosa },
      { id: 'mini-tiffin', name: 'Mini tiffin', about: 'Idli, vada, sambar and three chutneys', price: 130, diet: 'veg', photo: tiffin },
    ],
  },
  {
    id: 'rice', name: 'Rice and meals', photo: chickenBiryani,
    items: [
      { id: 'thali', name: 'Happy Plate thali', about: 'Rice, flatbread, dal, rasam, curd, two sides and chicken curry', price: 260, diet: 'nonveg', photo: thali },
      { id: 'chicken-biryani', name: 'Chicken biryani', about: 'Slow-cooked with whole spices, raita on the side', price: 240, diet: 'nonveg', photo: chickenBiryani },
      { id: 'veg-biryani', name: 'Vegetable biryani', about: 'Seasonal vegetables, fried onion, raita on the side', price: 190, diet: 'veg', photo: vegBiryani },
      { id: 'rajma-rice', name: 'Rajma and rice', about: 'Kidney beans in a tomato and onion gravy', price: 160, diet: 'veg', photo: rajma },
      { id: 'fried-rice', name: 'Vegetable fried rice', about: 'Carrot, beans and spring onion', price: 170, diet: 'veg', photo: friedRice },
    ],
  },
  {
    id: 'curries', name: 'Curries', photo: paneerButter,
    items: [
      { id: 'paneer-butter', name: 'Paneer butter masala', about: 'Paneer in a mild tomato and butter gravy', price: 220, diet: 'veg', photo: paneerButter },
      { id: 'chicken-curry', name: 'Home-style chicken curry', about: 'On the bone, with curry leaf and coconut', price: 240, diet: 'nonveg', photo: chickenCurry },
      { id: 'mutton-gravy', name: 'Mutton gravy with naan', about: 'Boneless mutton and one garlic naan', price: 290, diet: 'nonveg', photo: mutton },
    ],
  },
  {
    id: 'snacks', name: 'Snacks', photo: pavBhaji,
    items: [
      { id: 'samosa', name: 'Samosa', about: 'Three pieces with green chutney', price: 60, diet: 'veg', photo: samosa },
      { id: 'pav-bhaji', name: 'Pav bhaji', about: 'Buttered pav, bhaji, onion and lemon', price: 130, diet: 'veg', photo: pavBhaji },
      { id: 'chaat', name: 'Papdi chaat', about: 'Chickpeas, onion, chutneys and sev', price: 90, diet: 'veg', photo: chaat },
      { id: 'paneer-tikka', name: 'Paneer tikka', about: 'Grilled paneer and peppers, mint chutney', price: 210, diet: 'veg', photo: paneerTikka },
    ],
  },
  {
    id: 'sweets', name: 'Sweets and coffee', photo: halwa,
    items: [
      { id: 'halwa', name: 'Carrot halwa', about: 'Cooked down in milk and ghee, with almonds', price: 90, diet: 'veg', photo: halwa },
      { id: 'coffee', name: 'Hot coffee', about: 'One cup, sealed for delivery', price: 60, diet: 'veg', photo: coffee },
    ],
  },
];

export const ITEMS: Record<string, Item> = Object.fromEntries(
  MENU.flatMap((c) => c.items).map((i) => [i.id, i]),
);

export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_FROM = 500;

export const SLOTS = ['12:30 to 1:30 PM', '7:30 to 8:30 PM'] as const;
