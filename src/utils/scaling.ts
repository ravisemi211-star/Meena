import {
  CompiledGroceryItem,
  DailyNutritionTotals,
  DAY_NAMES_SHORT,
  DayOfWeek,
  GROCERY_CATEGORIES,
  GroceryCategory,
  GrocerySourceRef,
  MEAL_SLOTS,
  NutritionPerServing,
  PlannedMeal,
  Recipe,
} from '../types/mealPlan';

export const UNIT_OPTIONS = [
  'g',
  'kg',
  'oz',
  'lb',
  'ml',
  'l',
  'cup',
  'tbsp',
  'tsp',
  'clove',
  'piece',
  'can',
  'bunch',
  'fillet',
  'egg',
  'slice',
] as const;

const PLURAL_UNIT_MAP: Record<string, string> = {
  cups: 'cup',
  cloves: 'clove',
  pieces: 'piece',
  cans: 'can',
  bunches: 'bunch',
  fillets: 'fillet',
  eggs: 'egg',
  slices: 'slice',
  stalks: 'stalk',
  heads: 'head',
  tbsps: 'tbsp',
  tsps: 'tsp',
  grams: 'g',
  gram: 'g',
  ounces: 'oz',
  ounce: 'oz',
  lbs: 'lb',
  pounds: 'lb',
  pound: 'lb',
  liters: 'l',
  liter: 'l',
};

const COUNTABLE_PLURALIZABLE = new Set([
  'cup',
  'clove',
  'piece',
  'can',
  'bunch',
  'fillet',
  'egg',
  'slice',
  'stalk',
  'head',
]);

const FRACTION_UNITS = new Set([
  'cup',
  'tbsp',
  'tsp',
  'clove',
  'piece',
  'can',
  'bunch',
  'fillet',
  'egg',
  'slice',
  'stalk',
  'head',
  'lb',
]);

const FRACTIONS: { value: number; glyph: string }[] = [
  { value: 0.125, glyph: '⅛' },
  { value: 0.25, glyph: '¼' },
  { value: 1 / 3, glyph: '⅓' },
  { value: 0.375, glyph: '⅜' },
  { value: 0.5, glyph: '½' },
  { value: 0.625, glyph: '⅝' },
  { value: 2 / 3, glyph: '⅔' },
  { value: 0.75, glyph: '¾' },
  { value: 0.875, glyph: '⅞' },
];

export function normalizeUnit(rawUnit: string): string {
  const cleaned = rawUnit.trim().toLowerCase();
  return PLURAL_UNIT_MAP[cleaned] ?? cleaned;
}

export function formatUnitLabel(unit: string, amount: number): string {
  const norm = normalizeUnit(unit);
  if (!norm) return '';
  if (COUNTABLE_PLURALIZABLE.has(norm) && amount > 1.001) {
    if (norm === 'bunch') return 'bunches';
    return `${norm}s`;
  }
  return norm;
}

export function scaleAmount(
  baseAmount: number,
  baseServings: number,
  targetServings: number
): number {
  if (baseServings <= 0) return baseAmount;
  return (baseAmount * targetServings) / baseServings;
}

export function scaleNutrition(
  perServing: NutritionPerServing,
  servings: number
): NutritionPerServing {
  const mult = Math.max(0, servings);
  return {
    calories: Math.round(perServing.calories * mult),
    protein: Math.round(perServing.protein * mult),
    carbs: Math.round(perServing.carbs * mult),
    fat: Math.round(perServing.fat * mult),
  };
}

export function calculateDailyNutrition(
  plannedMeals: PlannedMeal[],
  recipes: Recipe[],
  dayIndex: DayOfWeek
): DailyNutritionTotals {
  const recipeMap = new Map<string, Recipe>();
  for (const r of recipes) {
    recipeMap.set(r.id, r);
  }

  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let totalServings = 0;
  let mealCount = 0;

  for (const meal of plannedMeals) {
    if (meal.dayIndex !== dayIndex) continue;
    const recipe = recipeMap.get(meal.recipeId);
    if (!recipe) continue;

    const scaled = scaleNutrition(recipe.nutrition, meal.servings);
    calories += scaled.calories;
    protein += scaled.protein;
    carbs += scaled.carbs;
    fat += scaled.fat;
    totalServings += meal.servings;
    mealCount += 1;
  }

  return {
    dayIndex,
    calories,
    protein,
    carbs,
    fat,
    totalServings,
    mealCount,
  };
}

export function calculateAllDailyNutrition(
  plannedMeals: PlannedMeal[],
  recipes: Recipe[]
): Record<DayOfWeek, DailyNutritionTotals> {
  const recipeMap = new Map<string, Recipe>();
  for (const r of recipes) {
    recipeMap.set(r.id, r);
  }

  const totals: Record<DayOfWeek, DailyNutritionTotals> = {
    0: { dayIndex: 0, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
    1: { dayIndex: 1, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
    2: { dayIndex: 2, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
    3: { dayIndex: 3, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
    4: { dayIndex: 4, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
    5: { dayIndex: 5, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
    6: { dayIndex: 6, calories: 0, protein: 0, carbs: 0, fat: 0, totalServings: 0, mealCount: 0 },
  };

  for (const meal of plannedMeals) {
    const recipe = recipeMap.get(meal.recipeId);
    if (!recipe) continue;
    const bucket = totals[meal.dayIndex];
    if (!bucket) continue;

    const scaled = scaleNutrition(recipe.nutrition, meal.servings);
    bucket.calories += scaled.calories;
    bucket.protein += scaled.protein;
    bucket.carbs += scaled.carbs;
    bucket.fat += scaled.fat;
    bucket.totalServings += meal.servings;
    bucket.mealCount += 1;
  }

  return totals;
}

export function formatCulinaryNumber(value: number, unit: string): string {
  if (value <= 0) return '0';
  const normUnit = normalizeUnit(unit);

  if (FRACTION_UNITS.has(normUnit) && value < 25) {
    const whole = Math.floor(value + 0.0001);
    const remainder = value - whole;

    if (remainder < 0.04) {
      return whole === 0 ? formatDecimal(value) : String(whole);
    }

    if (1 - remainder < 0.04) {
      return String(whole + 1);
    }

    for (const frac of FRACTIONS) {
      if (Math.abs(remainder - frac.value) <= 0.045) {
        return whole > 0 ? `${whole} ${frac.glyph}` : frac.glyph;
      }
    }
  }

  if (normUnit === 'g' || normUnit === 'ml') {
    if (value >= 10) {
      return String(Math.round(value));
    }
    return formatDecimal(value, 1);
  }

  return formatDecimal(value, 2);
}

function formatDecimal(value: number, maxDecimals = 2): string {
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round(value * factor) / factor;
  return String(rounded);
}

export function formatAmountWithUnit(value: number, unit: string): string {
  const norm = normalizeUnit(unit);
  const numStr = formatCulinaryNumber(value, norm);
  const unitStr = formatUnitLabel(norm, value);
  return unitStr ? `${numStr} ${unitStr}` : numStr;
}

interface UnitBucket {
  [normalizedUnit: string]: number;
}

export function compileGroceryList(
  plannedMeals: PlannedMeal[],
  recipes: Recipe[]
): CompiledGroceryItem[] {
  const recipeMap = new Map<string, Recipe>();
  for (const r of recipes) {
    recipeMap.set(r.id, r);
  }

  interface AggEntry {
    displayName: string;
    category: GroceryCategory;
    units: UnitBucket;
    sources: GrocerySourceRef[];
  }

  const aggregated = new Map<string, AggEntry>();

  for (const meal of plannedMeals) {
    const recipe = recipeMap.get(meal.recipeId);
    if (!recipe) continue;

    const dayShort = DAY_NAMES_SHORT[meal.dayIndex] ?? 'Day';
    const slotLabel =
      MEAL_SLOTS.find((s) => s.key === meal.slot)?.label ?? meal.slot;

    for (const ing of recipe.ingredients) {
      const cleanedName = ing.name.trim();
      if (!cleanedName) continue;

      const key = `${ing.category}::${cleanedName.toLowerCase()}`;
      const scaledQty = scaleAmount(
        ing.amount,
        recipe.baseServings,
        meal.servings
      );
      const normUnit = normalizeUnit(ing.unit);

      let entry = aggregated.get(key);
      if (!entry) {
        entry = {
          displayName: cleanedName,
          category: ing.category,
          units: {},
          sources: [],
        };
        aggregated.set(key, entry);
      }

      entry.units[normUnit] = (entry.units[normUnit] ?? 0) + scaledQty;

      const existingSource = entry.sources.find(
        (s) =>
          s.recipeTitle === recipe.title &&
          s.dayShort === dayShort &&
          s.slotLabel === slotLabel
      );
      if (existingSource) {
        existingSource.servings += meal.servings;
      } else {
        entry.sources.push({
          recipeTitle: recipe.title,
          dayShort,
          slotLabel,
          servings: meal.servings,
        });
      }
    }
  }

  const categoryOrder = new Map<GroceryCategory, number>(
    GROCERY_CATEGORIES.map((c, idx) => [c, idx])
  );

  const result: CompiledGroceryItem[] = [];

  for (const [key, entry] of aggregated.entries()) {
    const mergedUnits = normalizeAndCombineUnitBuckets(entry.units);
    const formattedParts = Object.entries(mergedUnits)
      .filter(([, amt]) => amt > 0)
      .map(([u, amt]) => formatAmountWithUnit(amt, u));

    result.push({
      key,
      name: entry.displayName,
      category: entry.category,
      formattedQuantity: formattedParts.join(' + '),
      sources: entry.sources,
    });
  }

  result.sort((a, b) => {
    const catDiff =
      (categoryOrder.get(a.category) ?? 99) -
      (categoryOrder.get(b.category) ?? 99);
    if (catDiff !== 0) return catDiff;
    return a.name.localeCompare(b.name);
  });

  return result;
}

function normalizeAndCombineUnitBuckets(rawUnits: UnitBucket): UnitBucket {
  const units = { ...rawUnits };

  if (units['tsp'] && units['tbsp']) {
    units['tbsp'] += units['tsp'] / 3;
    delete units['tsp'];
  }

  if (units['g'] && units['kg']) {
    units['g'] += units['kg'] * 1000;
    delete units['kg'];
  }
  if (units['g'] && units['g'] >= 1000) {
    units['kg'] = (units['kg'] ?? 0) + units['g'] / 1000;
    delete units['g'];
  }

  if (units['ml'] && units['l']) {
    units['ml'] += units['l'] * 1000;
    delete units['l'];
  }
  if (units['ml'] && units['ml'] >= 1000) {
    units['l'] = (units['l'] ?? 0) + units['ml'] / 1000;
    delete units['ml'];
  }

  if (units['oz'] && units['lb']) {
    units['oz'] += units['lb'] * 16;
    delete units['lb'];
  }

  return units;
}

export interface WeekInfo {
  weekKey: string;
  rangeLabel: string;
  dates: { dayIndex: DayOfWeek; date: Date; label: string; isToday: boolean }[];
}

export function getWeekInfo(weekOffset: number): WeekInfo {
  const now = new Date();
  const todayStr = toISODate(now);

  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMonday + weekOffset * 7
  );

  const dates = ([0, 1, 2, 3, 4, 5, 6] as const).map((idx) => {
    const d = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + idx
    );
    const iso = toISODate(d);
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
    return {
      dayIndex: idx,
      date: d,
      label: `${monthShort} ${d.getDate()}`,
      isToday: iso === todayStr,
    };
  });

  const first = dates[0].date;
  const last = dates[6].date;
  const firstMonth = first.toLocaleDateString('en-US', { month: 'short' });
  const lastMonth = last.toLocaleDateString('en-US', { month: 'short' });

  const rangeLabel =
    firstMonth === lastMonth
      ? `${firstMonth} ${first.getDate()} – ${last.getDate()}, ${last.getFullYear()}`
      : `${firstMonth} ${first.getDate()} – ${lastMonth} ${last.getDate()}, ${last.getFullYear()}`;

  return {
    weekKey: toISODate(monday),
    rangeLabel,
    dates,
  };
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
