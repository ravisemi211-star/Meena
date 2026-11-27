import { Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  GROCERY_CATEGORIES,
  GroceryCategory,
  Ingredient,
  MealType,
  Recipe,
} from '../types/mealPlan';
import { UNIT_OPTIONS } from '../utils/scaling';

interface RecipeFormModalProps {
  isOpen: boolean;
  editingRecipe: Recipe | null;
  onClose: () => void;
  onSave: (recipe: Recipe) => void;
}

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Meal Prep'];

export function RecipeFormModal({
  isOpen,
  editingRecipe,
  onClose,
  onSave,
}: RecipeFormModalProps) {
  const [title, setTitle] = useState('');
  const [mealType, setMealType] = useState<MealType>('Dinner');
  const [prepMinutes, setPrepMinutes] = useState(25);
  const [baseServings, setBaseServings] = useState(4);
  const [calories, setCalories] = useState(480);
  const [protein, setProtein] = useState(32);
  const [carbs, setCarbs] = useState(45);
  const [fat, setFat] = useState(16);
  const [isFavorite, setIsFavorite] = useState(true);
  const [notes, setNotes] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [stepsText, setStepsText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingRecipe) {
      setTitle(editingRecipe.title);
      setMealType(editingRecipe.mealType);
      setPrepMinutes(editingRecipe.prepMinutes);
      setBaseServings(editingRecipe.baseServings);
      setCalories(editingRecipe.nutrition.calories);
      setProtein(editingRecipe.nutrition.protein);
      setCarbs(editingRecipe.nutrition.carbs);
      setFat(editingRecipe.nutrition.fat);
      setIsFavorite(editingRecipe.isFavorite);
      setNotes(editingRecipe.notes);
      setIngredients(
        editingRecipe.ingredients.length > 0
          ? editingRecipe.ingredients.map((i) => ({ ...i }))
          : [createBlankIngredient()]
      );
      setStepsText(editingRecipe.steps.join('\n'));
    } else {
      setTitle('');
      setMealType('Dinner');
      setPrepMinutes(25);
      setBaseServings(4);
      setCalories(480);
      setProtein(32);
      setCarbs(45);
      setFat(16);
      setIsFavorite(true);
      setNotes('');
      setIngredients([createBlankIngredient()]);
      setStepsText('');
    }
  }, [isOpen, editingRecipe]);

  if (!isOpen) return null;

  function createBlankIngredient(): Ingredient {
    return {
      id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      amount: 1,
      unit: 'cup',
      category: 'Produce',
    };
  }

  const handleIngredientChange = <K extends keyof Ingredient>(
    id: string,
    field: K,
    value: Ingredient[K]
  ) => {
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddIngredientRow = () => {
    setIngredients((prev) => [...prev, createBlankIngredient()]);
  };

  const handleRemoveIngredientRow = (id: string) => {
    setIngredients((prev) => (prev.length > 1 ? prev.filter((i) => i.id !== id) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) {
      setErrorMsg('Please enter a recipe title.');
      return;
    }

    const validIngredients = ingredients
      .map((i) => ({ ...i, name: i.name.trim() }))
      .filter((i) => i.name.length > 0 && i.amount > 0);

    if (validIngredients.length === 0) {
      setErrorMsg('Add at least one ingredient with a valid amount.');
      return;
    }

    const parsedSteps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const saved: Recipe = {
      id: editingRecipe?.id ?? `rec-${Date.now()}`,
      title: cleanedTitle,
      mealType,
      prepMinutes: Math.max(1, prepMinutes),
      baseServings: Math.max(1, baseServings),
      nutrition: {
        calories: Math.max(0, calories),
        protein: Math.max(0, protein),
        carbs: Math.max(0, carbs),
        fat: Math.max(0, fat),
      },
      isFavorite,
      imageUrl: editingRecipe?.imageUrl,
      accentTone: editingRecipe?.accentTone ?? 'emerald',
      notes: notes.trim(),
      ingredients: validIngredients,
      steps: parsedSteps,
      createdAt: editingRecipe?.createdAt ?? Date.now(),
    };

    onSave(saved);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-white border border-neutral-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2
            id="recipe-form-title"
            className="font-display text-lg font-bold text-neutral-900"
          >
            {editingRecipe ? 'Edit Recipe' : 'Add Favorite Recipe'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto panel-scroll p-5 space-y-5">
          {errorMsg && (
            <div className="p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="sm:col-span-2 block">
              <span className="text-xs font-medium text-neutral-700">Recipe Title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sesame Ginger Tofu Stir-Fry"
                className="mt-1 w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#15803D]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-neutral-700">Meal Category</span>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
                className="mt-1 w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#15803D]"
              >
                {MEAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-neutral-700">Prep (min)</span>
                <input
                  type="number"
                  min={1}
                  value={prepMinutes}
                  onChange={(e) => setPrepMinutes(Number(e.target.value) || 1)}
                  className="mt-1 w-full px-3 py-2 font-mono text-sm bg-neutral-50 border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-[#15803D]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-neutral-700">Base Servings</span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={baseServings}
                  onChange={(e) => setBaseServings(Number(e.target.value) || 1)}
                  className="mt-1 w-full px-3 py-2 font-mono text-sm bg-neutral-50 border border-neutral-200 rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-[#15803D]"
                />
              </label>
            </div>
          </div>

          {/* Per-Serving Nutritional Info */}
          <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-3">
            <div className="text-xs font-semibold text-neutral-900">
              Nutrition per Single Serving
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-[11px] text-neutral-600">Calories (kcal)</span>
                <input
                  type="number"
                  min={0}
                  value={calories}
                  onChange={(e) => setCalories(Number(e.target.value) || 0)}
                  className="mt-1 w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:border-[#15803D]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-neutral-600">Protein (g)</span>
                <input
                  type="number"
                  min={0}
                  value={protein}
                  onChange={(e) => setProtein(Number(e.target.value) || 0)}
                  className="mt-1 w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:border-[#15803D]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-neutral-600">Carbs (g)</span>
                <input
                  type="number"
                  min={0}
                  value={carbs}
                  onChange={(e) => setCarbs(Number(e.target.value) || 0)}
                  className="mt-1 w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:border-[#15803D]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-neutral-600">Fat (g)</span>
                <input
                  type="number"
                  min={0}
                  value={fat}
                  onChange={(e) => setFat(Number(e.target.value) || 0)}
                  className="mt-1 w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:border-[#15803D]"
                />
              </label>
            </div>
          </div>

          {/* Ingredients Builder */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-900">
                Ingredients (for {baseServings} base servings)
              </span>
              <button
                type="button"
                onClick={handleAddIngredientRow}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] hover:text-[#166534]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Ingredient</span>
              </button>
            </div>

            <div className="space-y-2">
              {ingredients.map((ing) => (
                <div
                  key={ing.id}
                  className="grid grid-cols-[72px_84px_1fr_132px_28px] gap-2 items-center"
                >
                  <input
                    type="number"
                    min={0.01}
                    step="any"
                    aria-label="Amount"
                    value={ing.amount}
                    onChange={(e) =>
                      handleIngredientChange(
                        ing.id,
                        'amount',
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="px-2 py-1.5 font-mono text-xs bg-neutral-50 border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#15803D]"
                  />

                  <select
                    aria-label="Unit"
                    value={ing.unit}
                    onChange={(e) =>
                      handleIngredientChange(ing.id, 'unit', e.target.value)
                    }
                    className="px-2 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:border-[#15803D]"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    aria-label="Ingredient name"
                    value={ing.name}
                    onChange={(e) =>
                      handleIngredientChange(ing.id, 'name', e.target.value)
                    }
                    placeholder="Ingredient name"
                    className="px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:bg-white focus:border-[#15803D]"
                  />

                  <select
                    aria-label="Grocery category"
                    value={ing.category}
                    onChange={(e) =>
                      handleIngredientChange(
                        ing.id,
                        'category',
                        e.target.value as GroceryCategory
                      )
                    }
                    className="px-2 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:border-[#15803D]"
                  >
                    {GROCERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveIngredientRow(ing.id)}
                    aria-label="Remove ingredient"
                    className="p-1 text-neutral-400 hover:text-red-600 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-neutral-700">
              Prep Notes (optional)
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Storage tips, reheating notes..."
              className="mt-1 w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#15803D]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-neutral-700">
              Instructions (one step per line)
            </span>
            <textarea
              rows={3}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder="1. Cook rice...&#10;2. Sear protein..."
              className="mt-1 w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#15803D]"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-[#15803D] focus:ring-[#15803D]"
            />
            <span>Pin to Favorite Recipes</span>
          </label>
        </div>

        <div className="px-5 py-3.5 border-t border-neutral-200 bg-neutral-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-neutral-700 hover:text-neutral-900 bg-white border border-neutral-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
          >
            {editingRecipe ? 'Save Changes' : 'Save Recipe'}
          </button>
        </div>
      </form>
    </div>
  );
}
