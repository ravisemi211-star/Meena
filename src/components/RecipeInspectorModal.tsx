import {
  CalendarPlus,
  Edit3,
  Heart,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DAY_NAMES_FULL,
  DayOfWeek,
  MEAL_SLOTS,
  MealSlotType,
  Recipe,
} from '../types/mealPlan';
import {
  formatAmountWithUnit,
  scaleAmount,
  scaleNutrition,
} from '../utils/scaling';
import { RecipeThumbnail } from './RecipeThumbnail';

interface RecipeInspectorModalProps {
  recipe: Recipe | null;
  initialServings?: number;
  onClose: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (recipeId: string) => void;
  onAddToCalendar: (
    recipe: Recipe,
    dayIndex: DayOfWeek,
    slot: MealSlotType,
    servings: number
  ) => void;
}

export function RecipeInspectorModal({
  recipe,
  initialServings,
  onClose,
  onToggleFavorite,
  onEdit,
  onDelete,
  onAddToCalendar,
}: RecipeInspectorModalProps) {
  const [servings, setServings] = useState(2);
  const [planDay, setPlanDay] = useState<DayOfWeek>(0);
  const [planSlot, setPlanSlot] = useState<MealSlotType>('dinner');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (recipe) {
      setServings(initialServings ?? recipe.baseServings);
      setAddedFeedback(false);
    }
  }, [recipe, initialServings]);

  if (!recipe) return null;

  const scaleFactor = servings / Math.max(1, recipe.baseServings);
  const scaledMacros = scaleNutrition(recipe.nutrition, servings);

  const handleApplyMultiplier = (mult: number) => {
    const next = Math.max(1, Math.round(recipe.baseServings * mult));
    setServings(next);
  };

  const handlePlan = () => {
    onAddToCalendar(recipe, planDay, planSlot, servings);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-white border border-neutral-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <RecipeThumbnail
              recipe={recipe}
              className="w-16 h-16 rounded-lg shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <span>{recipe.mealType}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {recipe.prepMinutes} min
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Base {recipe.baseServings} srv
                </span>
              </div>
              <h2
                id="inspector-title"
                className="font-display text-lg font-bold text-neutral-900 leading-snug mt-0.5"
              >
                {recipe.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe.id)}
              aria-label="Toggle favorite"
              className={`p-2 rounded-lg transition-colors ${
                recipe.isFavorite
                  ? 'text-rose-600 bg-rose-50'
                  : 'text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${recipe.isFavorite ? 'fill-current' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={() => onEdit(recipe)}
              aria-label="Edit recipe"
              className="p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete(recipe.id);
                onClose();
              }}
              aria-label="Delete recipe"
              className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto panel-scroll p-5 space-y-6">
          {recipe.notes && (
            <p className="text-sm text-neutral-600 leading-relaxed">
              {recipe.notes}
            </p>
          )}

          {/* Dynamic Serving Scaler + Live Macro Readout */}
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-semibold text-neutral-900">
                  Scale Recipe Servings
                </h3>
                <p className="text-[11px] text-neutral-500 font-mono tabular-nums mt-0.5">
                  Multiplier: {scaleFactor.toFixed(2).replace(/\.00$/, '')}× base yield
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1 mr-1">
                  {[0.5, 1, 2, 3].map((mult) => {
                    const target = Math.max(1, Math.round(recipe.baseServings * mult));
                    const active = servings === target;
                    return (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => handleApplyMultiplier(mult)}
                        className={`px-2 py-1 font-mono text-[11px] font-medium rounded-md border transition-colors ${
                          active
                            ? 'bg-[#15803D] text-white border-[#15803D]'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        {mult}×
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center bg-white border border-neutral-300 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    aria-label="Decrease servings"
                    className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-l-lg transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 font-mono text-sm font-semibold text-neutral-900 tabular-nums min-w-[78px] text-center">
                    {servings} {servings === 1 ? 'serving' : 'servings'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.min(24, s + 1))}
                    aria-label="Increase servings"
                    className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-r-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Nutritional Breakdown (Per Serving vs Total Scaled) */}
            <div className="pt-3 border-t border-neutral-200 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
              <div>
                <div className="text-[11px] text-neutral-500">Calories</div>
                <div className="text-sm font-semibold text-neutral-900">
                  {scaledMacros.calories.toLocaleString()} kcal
                </div>
                <div className="text-[11px] text-neutral-400">
                  {recipe.nutrition.calories} / srv
                </div>
              </div>
              <div>
                <div className="text-[11px] text-neutral-500">Protein</div>
                <div className="text-sm font-semibold text-[#15803D]">
                  {scaledMacros.protein} g
                </div>
                <div className="text-[11px] text-neutral-400">
                  {recipe.nutrition.protein}g / srv
                </div>
              </div>
              <div>
                <div className="text-[11px] text-neutral-500">Carbs</div>
                <div className="text-sm font-semibold text-neutral-900">
                  {scaledMacros.carbs} g
                </div>
                <div className="text-[11px] text-neutral-400">
                  {recipe.nutrition.carbs}g / srv
                </div>
              </div>
              <div>
                <div className="text-[11px] text-neutral-500">Fat</div>
                <div className="text-sm font-semibold text-neutral-900">
                  {scaledMacros.fat} g
                </div>
                <div className="text-[11px] text-neutral-400">
                  {recipe.nutrition.fat}g / srv
                </div>
              </div>
            </div>
          </div>

          {/* Scaled Ingredients */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-neutral-900">
                Scaled Ingredients ({servings} srv)
              </h3>
              <span className="text-xs text-neutral-500 font-mono tabular-nums">
                {recipe.ingredients.length} items
              </span>
            </div>

            <ul className="divide-y divide-neutral-100 border border-neutral-200 rounded-xl overflow-hidden">
              {recipe.ingredients.map((ing) => {
                const scaledAmt = scaleAmount(
                  ing.amount,
                  recipe.baseServings,
                  servings
                );
                const isScaled = servings !== recipe.baseServings;
                return (
                  <li
                    key={ing.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <span className="text-neutral-900 font-medium">
                        {ing.name}
                      </span>
                      <span className="ml-2 text-xs text-neutral-400">
                        {ing.category}
                      </span>
                    </div>

                    <div className="text-right font-mono tabular-nums shrink-0">
                      <span className="text-sm font-semibold text-neutral-900">
                        {formatAmountWithUnit(scaledAmt, ing.unit)}
                      </span>
                      {isScaled && (
                        <span className="ml-2 text-[11px] text-neutral-400">
                          (base {formatAmountWithUnit(ing.amount, ing.unit)})
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Prep Steps */}
          {recipe.steps.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold text-neutral-900">
                Preparation Steps
              </h3>
              <ol className="space-y-2">
                {recipe.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-neutral-700 leading-relaxed"
                  >
                    <span className="font-mono text-xs font-semibold text-neutral-400 pt-0.5 tabular-nums shrink-0">
                      0{index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Footer: Quick Schedule with Scaled Servings */}
        <div className="px-5 py-3.5 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <select
              aria-label="Calendar day"
              value={planDay}
              onChange={(e) => setPlanDay(Number(e.target.value) as DayOfWeek)}
              className="px-2.5 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-[#15803D]"
            >
              {DAY_NAMES_FULL.map((d, idx) => (
                <option key={d} value={idx}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Meal slot"
              value={planSlot}
              onChange={(e) => setPlanSlot(e.target.value as MealSlotType)}
              className="px-2.5 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-[#15803D]"
            >
              {MEAL_SLOTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handlePlan}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            <span>
              {addedFeedback
                ? 'Added to Calendar'
                : `Schedule ${servings} ${servings === 1 ? 'serving' : 'servings'}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
