import { Activity, Apple, Beef, Bike, Dumbbell, Egg, Flower2, Footprints, Salad, Sandwich, Soup, Wheat, Zap } from "lucide-react";

export const FOOD_ICONS = {
  idli: Sandwich,
  dosa: Wheat,
  rice: Soup,
  chapati: Wheat,
  chicken: Beef,
  oats: Apple,
  eggs: Egg,
  salad: Salad,
};

export const WORKOUT_ICONS = {
  walking: Footprints,
  running: Activity,
  cycling: Bike,
  weights: Dumbbell,
  yoga: Flower2,
  hiit: Zap,
};

export function FoodIcon({ id }) {
  const Icon = FOOD_ICONS[id] || Sandwich;
  return <Icon size={20} strokeWidth={2.1} />;
}

export function WorkoutIcon({ id }) {
  const Icon = WORKOUT_ICONS[id] || Activity;
  return <Icon size={22} strokeWidth={2.1} />;
}
