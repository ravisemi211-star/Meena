import { Heart, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AdPlacementConfig,
  AdPlacementId,
  MealType,
  Recipe,
} from '../types/mealPlan';
import { RecipeThumbnail } from './RecipeThumbnail';
import { SponsoredAdSlot } from './SponsoredAdSlot';

interface RecipeBookViewProps {
  recipes: Recipe[];
  onToggleFavorite: (recipeId: string) => void;
  onInspectRecipe: (recipe: Recipe) => void;
  onOpenAddRecipe: () => void;
  recipeAdPlacement: AdPlacementConfig;
  onAdImpression: (id: AdPlacementId) => void;
  onAdClick: (id: AdPlacementId) => void;
}

type BookFilter = 'All' | 'Favorites' | MealType;

export function RecipeBookView({
  recipes,
  onToggleFavorite,
  onInspectRecipe,
  onOpenAddRecipe,
  recipeAdPlacement,
  onAdImpression,
  onAdClick,
}: RecipeBookViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<BookFilter>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (filter === 'Favorites' && !r.isFavorite) return false;
      if (
        filter !== 'All' &&
        filter !== 'Favorites' &&
        r.mealType !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [recipes, search, filter]);

  const filterTabs: BookFilter[] = [
    'All',
    'Favorites',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Meal Prep',
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900">
            Recipe Book
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Click any recipe to dynamically scale ingredient amounts up or down, inspect per-serving nutrition, or schedule it on your week.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddRecipe}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Recipe</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg border border-neutral-200/70 overflow-x-auto">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === tab
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or ingredient..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#15803D]"
          />
        </div>
      </div>

      <SponsoredAdSlot
        placement={recipeAdPlacement}
        onImpression={onAdImpression}
        onAdClick={onAdClick}
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-sm text-neutral-600">
            No recipes found matching your criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setSearch('');
            }}
            className="px-4 py-2 text-xs font-medium text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((recipe) => (
            <article
              key={recipe.id}
              className="bg-white border border-neutral-200 hover:border-neutral-300 rounded-xl overflow-hidden flex flex-col transition-colors"
            >
              <button
                type="button"
                onClick={() => onInspectRecipe(recipe)}
                className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
              >
                <RecipeThumbnail
                  recipe={recipe}
                  className="w-full aspect-[4/3]"
                />
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                    <span>
                      {recipe.mealType} · {recipe.prepMinutes} min · {recipe.baseServings} srv
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(recipe.id)}
                      aria-label="Toggle favorite"
                      className={`p-1 rounded-md transition-colors ${
                        recipe.isFavorite
                          ? 'text-rose-600 hover:bg-rose-50'
                          : 'text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${recipe.isFavorite ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectRecipe(recipe)}
                    className="mt-1 text-left font-display text-base font-semibold text-neutral-900 hover:text-[#15803D] leading-snug transition-colors"
                  >
                    {recipe.title}
                  </button>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-mono tabular-nums text-neutral-600">
                  <span>{recipe.nutrition.calories} kcal / srv</span>
                  <span>
                    {recipe.nutrition.protein}P · {recipe.nutrition.carbs}C · {recipe.nutrition.fat}F
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
