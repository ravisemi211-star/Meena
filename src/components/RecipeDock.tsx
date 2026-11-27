import { GripVertical, Heart, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DAY_NAMES_SHORT, DayOfWeek, MEAL_SLOTS, MealSlotType, Recipe } from '../types/mealPlan';
import { RecipeThumbnail } from './RecipeThumbnail';

interface RecipeDockProps {
  recipes: Recipe[];
  onToggleFavorite: (recipeId: string) => void;
  onInspectRecipe: (recipe: Recipe) => void;
  onQuickAssign: (recipe: Recipe, dayIndex: DayOfWeek, slot: MealSlotType) => void;
}

type DockFilter = 'all' | 'favorites' | 'quick';

export function RecipeDock({
  recipes,
  onToggleFavorite,
  onInspectRecipe,
  onQuickAssign,
}: RecipeDockProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<DockFilter>('all');
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [targetDay, setTargetDay] = useState<DayOfWeek>(0);
  const [targetSlot, setTargetSlot] = useState<MealSlotType>('lunch');

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes
      .filter((r) => {
        if (filter === 'favorites' && !r.isFavorite) return false;
        if (filter === 'quick' && r.prepMinutes > 25) return false;
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          r.mealType.toLowerCase().includes(q) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
  }, [recipes, search, filter]);

  const handleDragStart = (e: React.DragEvent, recipe: Recipe) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({
        type: 'recipe',
        recipeId: recipe.id,
        defaultServings: recipe.baseServings,
      })
    );
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside
      aria-label="Favorite recipes dock"
      className="w-full lg:w-[272px] xl:w-[288px] shrink-0 bg-white border border-neutral-200 rounded-xl flex flex-col lg:max-h-[calc(100vh-5.5rem)]"
    >
      <div className="p-4 border-b border-neutral-200 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-neutral-900">
            Recipe Library
          </h2>
          <span className="font-mono text-xs text-neutral-500 tabular-nums">
            {filteredRecipes.length}
          </span>
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipes or ingredients..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-[#15803D]"
          />
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-lg">
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'favorites', label: 'Favorites' },
              { key: 'quick', label: '≤ 25m' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === tab.key
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-2 bg-neutral-50/70 border-b border-neutral-200/80 text-[11px] text-neutral-500">
        Drag any dish onto the 7-day calendar, or click to scale servings.
      </div>

      <div className="flex-1 overflow-y-auto panel-scroll p-3 space-y-2">
        {filteredRecipes.length === 0 ? (
          <div className="py-10 px-4 text-center">
            <p className="text-xs text-neutral-500">No recipes match this filter.</p>
          </div>
        ) : (
          filteredRecipes.map((recipe) => {
            const isAssignOpen = assigningId === recipe.id;
            return (
              <div
                key={recipe.id}
                draggable
                onDragStart={(e) => handleDragStart(e, recipe)}
                className="group bg-white border border-neutral-200 hover:border-neutral-300 rounded-lg p-2.5 cursor-grab active:cursor-grabbing transition-colors"
              >
                <div className="flex items-start gap-2.5">
                  <div className="pt-1 text-neutral-300 group-hover:text-neutral-500 transition-colors shrink-0">
                    <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectRecipe(recipe)}
                    className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md"
                  >
                    <RecipeThumbnail recipe={recipe} className="w-11 h-11 rounded-md" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onInspectRecipe(recipe)}
                      className="text-left text-[13px] font-medium text-neutral-900 hover:text-[#15803D] leading-snug line-clamp-2 transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {recipe.title}
                    </button>

                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-neutral-500 tabular-nums">
                      <span>{recipe.prepMinutes}m</span>
                      <span aria-hidden="true">·</span>
                      <span>{recipe.nutrition.calories} kcal</span>
                      <span aria-hidden="true">·</span>
                      <span>{recipe.nutrition.protein}g P</span>
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-neutral-500 font-mono tabular-nums">
                    Yields {recipe.baseServings} srv
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(recipe.id)}
                      aria-label={
                        recipe.isFavorite ? 'Remove from favorites' : 'Mark as favorite'
                      }
                      className={`p-1.5 rounded-md transition-colors ${
                        recipe.isFavorite
                          ? 'text-rose-600 hover:bg-rose-50'
                          : 'text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${recipe.isFavorite ? 'fill-current' : ''}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAssigningId(isAssignOpen ? null : recipe.id)
                      }
                      aria-label="Quick assign to calendar"
                      title="Add to day"
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                        isAssignOpen
                          ? 'bg-emerald-50 text-[#15803D]'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                      <span>Plan</span>
                    </button>
                  </div>
                </div>

                {isAssignOpen && (
                  <div className="mt-2 pt-2 border-t border-neutral-200 space-y-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        aria-label="Select day"
                        value={targetDay}
                        onChange={(e) =>
                          setTargetDay(Number(e.target.value) as DayOfWeek)
                        }
                        className="px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded text-neutral-800 focus:outline-none focus:border-[#15803D]"
                      >
                        {DAY_NAMES_SHORT.map((d, idx) => (
                          <option key={d} value={idx}>
                            {d}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Select meal slot"
                        value={targetSlot}
                        onChange={(e) =>
                          setTargetSlot(e.target.value as MealSlotType)
                        }
                        className="px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded text-neutral-800 focus:outline-none focus:border-[#15803D]"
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
                      onClick={() => {
                        onQuickAssign(recipe, targetDay, targetSlot);
                        setAssigningId(null);
                      }}
                      className="w-full py-1.5 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-md transition-colors"
                    >
                      Add to {DAY_NAMES_SHORT[targetDay]} ·{' '}
                      {MEAL_SLOTS.find((s) => s.key === targetSlot)?.label}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
