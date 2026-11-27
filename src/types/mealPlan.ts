export type GroceryCategory =
  | 'Produce'
  | 'Proteins & Meat'
  | 'Dairy & Eggs'
  | 'Pantry & Grains'
  | 'Spices & Oils'
  | 'Frozen & Other';

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  'Produce',
  'Proteins & Meat',
  'Dairy & Eggs',
  'Pantry & Grains',
  'Spices & Oils',
  'Frozen & Other',
];

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Meal Prep';

export type MealSlotType = 'breakfast' | 'lunch' | 'dinner';

export const MEAL_SLOTS: { key: MealSlotType; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
];

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const DAY_NAMES_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const DAY_NAMES_FULL = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: GroceryCategory;
}

/** Nutritional values per single serving of a recipe. */
export interface NutritionPerServing {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyNutritionTotals {
  dayIndex: DayOfWeek;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  totalServings: number;
  mealCount: number;
}

export interface Recipe {
  id: string;
  title: string;
  mealType: MealType;
  prepMinutes: number;
  baseServings: number;
  nutrition: NutritionPerServing;
  isFavorite: boolean;
  imageUrl?: string;
  accentTone?: 'emerald' | 'amber' | 'sky' | 'rose' | 'slate';
  notes: string;
  ingredients: Ingredient[];
  steps: string[];
  createdAt: number;
}

export interface PlannedMeal {
  id: string;
  recipeId: string;
  dayIndex: DayOfWeek;
  slot: MealSlotType;
  servings: number;
}

export type WeekSchedules = Record<string, PlannedMeal[]>;

export interface CustomGroceryItem {
  id: string;
  name: string;
  quantityLabel: string;
  category: GroceryCategory;
  checked: boolean;
}

export interface GrocerySourceRef {
  recipeTitle: string;
  dayShort: string;
  slotLabel: string;
  servings: number;
}

export interface CompiledGroceryItem {
  key: string;
  name: string;
  category: GroceryCategory;
  formattedQuantity: string;
  sources: GrocerySourceRef[];
}

export type AppView = 'planner' | 'recipes' | 'grocery' | 'ads';

export type CalendarLayoutMode = 'rows' | 'columns';

export interface DragPayload {
  type: 'recipe' | 'planned-meal';
  recipeId?: string;
  defaultServings?: number;
  plannedMealId?: string;
}

export type AdPlacementId = 'grocery_rail' | 'recipe_banner' | 'calendar_footer';

export interface AdPlacementConfig {
  id: AdPlacementId;
  name: string;
  locationLabel: string;
  enabled: boolean;
  rpmUsd: number;
  cpcUsd: number;
  impressions: number;
  clicks: number;
  sponsorName: string;
  headline: string;
  description: string;
  ctaLabel: string;
}

export interface AdRevenueState {
  placements: Record<AdPlacementId, AdPlacementConfig>;
  totalEarnedUsd: number;
  payoutThresholdUsd: number;
  lastUpdatedAt: number;
}
