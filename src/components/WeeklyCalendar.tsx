import {
  ChevronLeft,
  ChevronRight,
  Columns3,
  LayoutList,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CalendarLayoutMode,
  DAY_NAMES_FULL,
  DAY_NAMES_SHORT,
  DayOfWeek,
  DragPayload,
  MEAL_SLOTS,
  MealSlotType,
  PlannedMeal,
  Recipe,
} from '../types/mealPlan';
import {
  calculateAllDailyNutrition,
  scaleNutrition,
  WeekInfo,
} from '../utils/scaling';
import { RecipeThumbnail } from './RecipeThumbnail';

interface WeeklyCalendarProps {
  weekInfo: WeekInfo;
  weekOffset: number;
  onChangeWeekOffset: (delta: number) => void;
  onResetToToday: () => void;
  plannedMeals: PlannedMeal[];
  recipes: Recipe[];
  layoutMode: CalendarLayoutMode;
  onChangeLayoutMode: (mode: CalendarLayoutMode) => void;
  onDropRecipe: (
    recipeId: string,
    defaultServings: number,
    dayIndex: DayOfWeek,
    slot: MealSlotType
  ) => void;
  onMovePlannedMeal: (
    plannedMealId: string,
    dayIndex: DayOfWeek,
    slot: MealSlotType,
    duplicate: boolean
  ) => void;
  onUpdateServings: (plannedMealId: string, nextServings: number) => void;
  onRemovePlannedMeal: (plannedMealId: string) => void;
  onClearWeek: () => void;
  onResetStarterWeek: () => void;
  onInspectRecipe: (recipe: Recipe, initialServings?: number) => void;
}

export function WeeklyCalendar({
  weekInfo,
  weekOffset,
  onChangeWeekOffset,
  onResetToToday,
  plannedMeals,
  recipes,
  layoutMode,
  onChangeLayoutMode,
  onDropRecipe,
  onMovePlannedMeal,
  onUpdateServings,
  onRemovePlannedMeal,
  onClearWeek,
  onResetStarterWeek,
  onInspectRecipe,
}: WeeklyCalendarProps) {
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);

  const recipeMap = useMemo(() => {
    const map = new Map<string, Recipe>();
    for (const r of recipes) map.set(r.id, r);
    return map;
  }, [recipes]);

  const dailyNutrition = useMemo(
    () => calculateAllDailyNutrition(plannedMeals, recipes),
    [plannedMeals, recipes]
  );

  const weeklyTotals = useMemo(() => {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let servings = 0;

    for (const day of Object.values(dailyNutrition)) {
      calories += day.calories;
      protein += day.protein;
      carbs += day.carbs;
      fat += day.fat;
      servings += day.totalServings;
    }

    return { calories, protein, carbs, fat, servings };
  }, [dailyNutrition]);

  const getSlotKey = (dayIndex: DayOfWeek, slot: MealSlotType) =>
    `${dayIndex}-${slot}`;

  const handleDragOver = (e: React.DragEvent, dayIndex: DayOfWeek, slot: MealSlotType) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = e.altKey ? 'copy' : 'move';
    const key = getSlotKey(dayIndex, slot);
    if (dragOverSlot !== key) setDragOverSlot(key);
  };

  const handleDragLeave = (dayIndex: DayOfWeek, slot: MealSlotType) => {
    const key = getSlotKey(dayIndex, slot);
    if (dragOverSlot === key) setDragOverSlot(null);
  };

  const handleDrop = (e: React.DragEvent, dayIndex: DayOfWeek, slot: MealSlotType) => {
    e.preventDefault();
    setDragOverSlot(null);

    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;

    try {
      const payload = JSON.parse(raw) as DragPayload;
      if (payload.type === 'recipe' && payload.recipeId) {
        onDropRecipe(
          payload.recipeId,
          payload.defaultServings ?? 2,
          dayIndex,
          slot
        );
      } else if (payload.type === 'planned-meal' && payload.plannedMealId) {
        onMovePlannedMeal(payload.plannedMealId, dayIndex, slot, e.altKey);
      }
    } catch {
      // Ignore invalid drag payload
    }
  };

  const handlePlannedDragStart = (e: React.DragEvent, mealId: string) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({
        type: 'planned-meal',
        plannedMealId: mealId,
      } satisfies DragPayload)
    );
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const renderSlotCell = (dayIndex: DayOfWeek, slot: MealSlotType) => {
    const slotKey = getSlotKey(dayIndex, slot);
    const isOver = dragOverSlot === slotKey;
    const slotMeals = plannedMeals.filter(
      (m) => m.dayIndex === dayIndex && m.slot === slot
    );

    return (
      <div
        key={slotKey}
        onDragOver={(e) => handleDragOver(e, dayIndex, slot)}
        onDragLeave={() => handleDragLeave(dayIndex, slot)}
        onDrop={(e) => handleDrop(e, dayIndex, slot)}
        className={`min-h-[84px] rounded-lg p-2 transition-colors flex flex-col gap-2 ${
          isOver
            ? 'bg-emerald-50/80 border-2 border-dashed border-[#15803D]'
            : slotMeals.length > 0
            ? 'bg-neutral-50/60 border border-neutral-200/80'
            : 'bg-neutral-50/40 border border-dashed border-neutral-200 hover:border-neutral-300'
        }`}
      >
        {slotMeals.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[11px] text-neutral-400 select-none">
            {isOver ? 'Drop meal here' : 'Drop recipe'}
          </div>
        ) : (
          slotMeals.map((meal) => {
            const recipe = recipeMap.get(meal.recipeId);
            if (!recipe) return null;
            const scaled = scaleNutrition(recipe.nutrition, meal.servings);

            return (
              <div
                key={meal.id}
                draggable
                onDragStart={(e) => handlePlannedDragStart(e, meal.id)}
                className="group bg-white border border-neutral-200 hover:border-neutral-300 rounded-md p-2 cursor-grab active:cursor-grabbing transition-colors"
              >
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectRecipe(recipe, meal.servings)}
                    className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded"
                  >
                    <RecipeThumbnail recipe={recipe} className="w-8 h-8 rounded" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => onInspectRecipe(recipe, meal.servings)}
                        className="text-left text-xs font-medium text-neutral-900 hover:text-[#15803D] leading-snug line-clamp-2 transition-colors"
                      >
                        {recipe.title}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemovePlannedMeal(meal.id)}
                        aria-label={`Remove ${recipe.title}`}
                        className="p-0.5 text-neutral-300 hover:text-red-600 rounded transition-colors shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-neutral-500 tabular-nums truncate">
                        {scaled.calories} kcal · {scaled.protein}g P
                      </span>

                      <div
                        className="inline-flex items-center border border-neutral-200 rounded bg-neutral-50 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateServings(meal.id, Math.max(1, meal.servings - 1))
                          }
                          aria-label="Decrease servings"
                          className="px-1.5 py-0.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="px-1.5 font-mono text-[11px] font-medium text-neutral-900 tabular-nums">
                          {meal.servings} srv
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateServings(meal.id, Math.min(24, meal.servings + 1))
                          }
                          aria-label="Increase servings"
                          className="px-1.5 py-0.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="7-day meal calendar"
      className="flex-1 min-w-0 bg-white border border-neutral-200 rounded-xl flex flex-col"
    >
      {/* Calendar Header & Week Controls */}
      <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center border border-neutral-200 rounded-lg bg-neutral-50">
            <button
              type="button"
              onClick={() => onChangeWeekOffset(-1)}
              aria-label="Previous week"
              className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-white rounded-l-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onResetToToday}
              disabled={weekOffset === 0}
              className="px-2.5 py-1 text-xs font-medium text-neutral-700 hover:text-neutral-900 disabled:text-neutral-400 border-x border-neutral-200 transition-colors whitespace-nowrap"
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => onChangeWeekOffset(1)}
              aria-label="Next week"
              className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-white rounded-r-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h1 className="font-display text-base sm:text-lg font-semibold text-neutral-900 whitespace-nowrap">
            {weekInfo.rangeLabel}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-0.5 bg-neutral-100 rounded-lg border border-neutral-200/70">
            <button
              type="button"
              onClick={() => onChangeLayoutMode('rows')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                layoutMode === 'rows'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Day Rows</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutMode('columns')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                layoutMode === 'columns'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>7-Col Week</span>
            </button>
          </div>

          {plannedMeals.length === 0 ? (
            <button
              type="button"
              onClick={onResetStarterWeek}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200/70 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load Sample Week</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClearWeek}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Weekly Nutrition & Prep Summary Bar */}
      <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-neutral-600 font-mono tabular-nums">
          <span>
            <strong className="font-semibold text-neutral-900">
              {plannedMeals.length}
            </strong>{' '}
            meals
          </span>
          <span className="text-neutral-300" aria-hidden="true">
            |
          </span>
          <span>
            <strong className="font-semibold text-neutral-900">
              {weeklyTotals.servings}
            </strong>{' '}
            servings
          </span>
          <span className="text-neutral-300" aria-hidden="true">
            |
          </span>
          <span>
            Week:{' '}
            <strong className="font-semibold text-neutral-900">
              {weeklyTotals.calories.toLocaleString()}
            </strong>{' '}
            kcal
          </span>
          <span className="text-neutral-400">·</span>
          <span>
            <strong className="font-semibold text-emerald-700">
              {weeklyTotals.protein}g
            </strong>{' '}
            protein
          </span>
          <span className="text-neutral-400">·</span>
          <span>
            <strong className="font-semibold text-neutral-800">
              {weeklyTotals.carbs}g
            </strong>{' '}
            carbs
          </span>
          <span className="text-neutral-400">·</span>
          <span>
            <strong className="font-semibold text-neutral-800">
              {weeklyTotals.fat}g
            </strong>{' '}
            fat
          </span>
        </div>

        <span className="text-[11px] text-neutral-500 hidden xl:inline">
          Hold Alt while dragging a planned meal to duplicate it
        </span>
      </div>

      {/* Calendar Body */}
      {layoutMode === 'rows' ? (
        <div className="divide-y divide-neutral-200">
          {/* Column Header Row */}
          <div className="hidden md:grid md:grid-cols-[160px_1fr_1fr_1fr] gap-3 px-4 py-2 bg-neutral-50/70 text-xs font-medium text-neutral-500">
            <div>Day &amp; Daily Macros</div>
            {MEAL_SLOTS.map((slot) => (
              <div key={slot.key}>{slot.label}</div>
            ))}
          </div>

          {weekInfo.dates.map(({ dayIndex, label, isToday }) => {
            const totals = dailyNutrition[dayIndex];
            return (
              <div
                key={dayIndex}
                className={`p-3 sm:p-4 grid grid-cols-1 md:grid-cols-[160px_1fr_1fr_1fr] gap-3 items-start ${
                  isToday ? 'bg-emerald-50/25' : ''
                }`}
              >
                {/* Day Header & Daily Macro Totals */}
                <div className="flex md:flex-col justify-between md:justify-start gap-2 pt-0.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold text-neutral-900">
                        {DAY_NAMES_FULL[dayIndex]}
                      </span>
                      {isToday && (
                        <span className="text-[11px] font-medium text-[#15803D]">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-neutral-500 font-mono tabular-nums">
                      {label}
                    </div>
                  </div>

                  {/* Automatic Daily Nutrition Readout */}
                  <div className="md:mt-1.5 text-right md:text-left">
                    {totals.mealCount > 0 ? (
                      <div className="space-y-0.5 font-mono tabular-nums">
                        <div className="text-xs font-semibold text-neutral-900">
                          {totals.calories.toLocaleString()} kcal
                        </div>
                        <div className="text-[11px] text-neutral-600 leading-tight">
                          <span className="text-[#15803D] font-medium">
                            {totals.protein}g P
                          </span>{' '}
                          · {totals.carbs}g C · {totals.fat}g F
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px] text-neutral-400 font-mono tabular-nums">
                        0 kcal · No meals
                      </div>
                    )}
                  </div>
                </div>

                {/* Breakfast / Lunch / Dinner Slots */}
                {MEAL_SLOTS.map((slot) => (
                  <div key={slot.key} className="space-y-1">
                    <div className="md:hidden text-[11px] font-medium text-neutral-500">
                      {slot.label}
                    </div>
                    {renderSlotCell(dayIndex, slot.key)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        /* 7-Column Week View */
        <div className="overflow-x-auto panel-scroll flex-1">
          <div className="min-w-[980px] grid grid-cols-7 divide-x divide-neutral-200">
            {weekInfo.dates.map(({ dayIndex, label, isToday }) => {
              const totals = dailyNutrition[dayIndex];
              return (
                <div
                  key={dayIndex}
                  className={`flex flex-col ${isToday ? 'bg-emerald-50/25' : ''}`}
                >
                  {/* Column Day Header + Daily Macro Totals */}
                  <div className="p-3 border-b border-neutral-200 bg-neutral-50/60 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="font-display text-sm font-semibold text-neutral-900">
                        {DAY_NAMES_SHORT[dayIndex]}
                      </span>
                      <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                        {label}
                      </span>
                    </div>

                    <div className="pt-1 border-t border-neutral-200/70 font-mono tabular-nums">
                      <div className="text-xs font-semibold text-neutral-900">
                        {totals.calories.toLocaleString()} kcal
                      </div>
                      <div className="text-[10px] text-neutral-600 leading-snug">
                        <span className="text-[#15803D] font-medium">
                          {totals.protein}P
                        </span>{' '}
                        · {totals.carbs}C · {totals.fat}F
                      </div>
                    </div>
                  </div>

                  {/* Slots stacked vertically */}
                  <div className="p-2 space-y-3 flex-1">
                    {MEAL_SLOTS.map((slot) => (
                      <div key={slot.key} className="space-y-1">
                        <div className="text-[11px] font-medium text-neutral-500 px-0.5">
                          {slot.label}
                        </div>
                        {renderSlotCell(dayIndex, slot.key)}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
