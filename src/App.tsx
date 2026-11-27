import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdRevenueView } from './components/AdRevenueView';
import { GroceryChecklist } from './components/GroceryChecklist';
import { Header } from './components/Header';
import { RecipeBookView } from './components/RecipeBookView';
import { RecipeDock } from './components/RecipeDock';
import { RecipeFormModal } from './components/RecipeFormModal';
import { RecipeInspectorModal } from './components/RecipeInspectorModal';
import { SponsoredAdSlot } from './components/SponsoredAdSlot';
import { WeeklyCalendar } from './components/WeeklyCalendar';
import { createInitialAdRevenueState } from './data/initialAds';
import { createInitialPlannedMeals, STARTER_RECIPES } from './data/starterRecipes';
import {
  AdPlacementId,
  AdRevenueState,
  AppView,
  CalendarLayoutMode,
  CustomGroceryItem,
  DayOfWeek,
  GroceryCategory,
  MealSlotType,
  PlannedMeal,
  Recipe,
  WeekSchedules,
} from './types/mealPlan';
import { compileGroceryList, getWeekInfo } from './utils/scaling';

const STORAGE_KEYS = {
  recipes: 'mise_recipes_v2',
  schedules: 'mise_week_schedules_v2',
  checked: 'mise_grocery_checked_v2',
  customItems: 'mise_custom_grocery_v2',
  ads: 'mise_ad_revenue_v2',
  layout: 'mise_calendar_layout_v2',
};

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('planner');
  const [weekOffset, setWeekOffset] = useState(0);
  const weekInfo = useMemo(() => getWeekInfo(weekOffset), [weekOffset]);

  const [recipes, setRecipes] = useState<Recipe[]>(() =>
    safeReadStorage<Recipe[]>(STORAGE_KEYS.recipes, STARTER_RECIPES)
  );

  const [weekSchedules, setWeekSchedules] = useState<WeekSchedules>(() => {
    const currentKey = getWeekInfo(0).weekKey;
    return safeReadStorage<WeekSchedules>(STORAGE_KEYS.schedules, {
      [currentKey]: createInitialPlannedMeals(),
    });
  });

  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>(() =>
    safeReadStorage<Record<string, boolean>>(STORAGE_KEYS.checked, {})
  );

  const [customItems, setCustomItems] = useState<CustomGroceryItem[]>(() =>
    safeReadStorage<CustomGroceryItem[]>(STORAGE_KEYS.customItems, [])
  );

  const [adState, setAdState] = useState<AdRevenueState>(() =>
    safeReadStorage<AdRevenueState>(STORAGE_KEYS.ads, createInitialAdRevenueState())
  );

  const [layoutMode, setLayoutMode] = useState<CalendarLayoutMode>(() =>
    safeReadStorage<CalendarLayoutMode>(STORAGE_KEYS.layout, 'rows')
  );

  const [inspectedState, setInspectedState] = useState<{
    recipe: Recipe;
    initialServings?: number;
  } | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.recipes, JSON.stringify(recipes));
    } catch {
      // Ignore storage quota errors
    }
  }, [recipes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.schedules, JSON.stringify(weekSchedules));
    } catch {
      // Ignore storage quota errors
    }
  }, [weekSchedules]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.checked, JSON.stringify(checkedKeys));
    } catch {
      // Ignore
    }
  }, [checkedKeys]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customItems, JSON.stringify(customItems));
    } catch {
      // Ignore
    }
  }, [customItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ads, JSON.stringify(adState));
    } catch {
      // Ignore
    }
  }, [adState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.layout, JSON.stringify(layoutMode));
    } catch {
      // Ignore
    }
  }, [layoutMode]);

  const activePlannedMeals = useMemo(
    () => weekSchedules[weekInfo.weekKey] ?? [],
    [weekSchedules, weekInfo.weekKey]
  );

  const compiledGroceryItems = useMemo(
    () => compileGroceryList(activePlannedMeals, recipes),
    [activePlannedMeals, recipes]
  );

  const updateCurrentWeekMeals = useCallback(
    (updater: (prev: PlannedMeal[]) => PlannedMeal[]) => {
      setWeekSchedules((prev) => {
        const current = prev[weekInfo.weekKey] ?? [];
        return {
          ...prev,
          [weekInfo.weekKey]: updater(current),
        };
      });
    },
    [weekInfo.weekKey]
  );

  const handleToggleFavorite = useCallback((recipeId: string) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === recipeId ? { ...r, isFavorite: !r.isFavorite } : r
      )
    );
    setInspectedState((prev) =>
      prev && prev.recipe.id === recipeId
        ? { ...prev, recipe: { ...prev.recipe, isFavorite: !prev.recipe.isFavorite } }
        : prev
    );
  }, []);

  const handleSaveRecipe = useCallback(
    (saved: Recipe) => {
      setRecipes((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        if (exists) {
          return prev.map((r) => (r.id === saved.id ? saved : r));
        }
        return [saved, ...prev];
      });
      setInspectedState((prev) =>
        prev && prev.recipe.id === saved.id ? { ...prev, recipe: saved } : prev
      );
      showToast(`Saved "${saved.title}"`);
    },
    [showToast]
  );

  const handleDeleteRecipe = useCallback(
    (recipeId: string) => {
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
      setWeekSchedules((prev) => {
        const next: WeekSchedules = {};
        for (const [k, meals] of Object.entries(prev)) {
          next[k] = meals.filter((m) => m.recipeId !== recipeId);
        }
        return next;
      });
      showToast('Recipe removed');
    },
    [showToast]
  );

  const handleDropRecipe = useCallback(
    (
      recipeId: string,
      defaultServings: number,
      dayIndex: DayOfWeek,
      slot: MealSlotType
    ) => {
      const newMeal: PlannedMeal = {
        id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recipeId,
        dayIndex,
        slot,
        servings: Math.max(1, defaultServings),
      };
      updateCurrentWeekMeals((prev) => [...prev, newMeal]);
    },
    [updateCurrentWeekMeals]
  );

  const handleMovePlannedMeal = useCallback(
    (
      plannedMealId: string,
      dayIndex: DayOfWeek,
      slot: MealSlotType,
      duplicate: boolean
    ) => {
      updateCurrentWeekMeals((prev) => {
        const source = prev.find((m) => m.id === plannedMealId);
        if (!source) return prev;

        if (duplicate) {
          const copy: PlannedMeal = {
            ...source,
            id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            dayIndex,
            slot,
          };
          return [...prev, copy];
        }

        return prev.map((m) =>
          m.id === plannedMealId ? { ...m, dayIndex, slot } : m
        );
      });
    },
    [updateCurrentWeekMeals]
  );

  const handleUpdateServings = useCallback(
    (plannedMealId: string, nextServings: number) => {
      updateCurrentWeekMeals((prev) =>
        prev.map((m) =>
          m.id === plannedMealId
            ? { ...m, servings: Math.max(1, Math.min(24, nextServings)) }
            : m
        )
      );
    },
    [updateCurrentWeekMeals]
  );

  const handleRemovePlannedMeal = useCallback(
    (plannedMealId: string) => {
      updateCurrentWeekMeals((prev) =>
        prev.filter((m) => m.id !== plannedMealId)
      );
    },
    [updateCurrentWeekMeals]
  );

  const handleClearWeek = useCallback(() => {
    updateCurrentWeekMeals(() => []);
    showToast('Cleared meals for this week');
  }, [updateCurrentWeekMeals, showToast]);

  const handleResetStarterWeek = useCallback(() => {
    updateCurrentWeekMeals(() => createInitialPlannedMeals());
    showToast('Loaded sample weekly meal plan');
  }, [updateCurrentWeekMeals, showToast]);

  const handleQuickAssign = useCallback(
    (recipe: Recipe, dayIndex: DayOfWeek, slot: MealSlotType, servings?: number) => {
      handleDropRecipe(recipe.id, servings ?? recipe.baseServings, dayIndex, slot);
      showToast(`Added ${recipe.title} to calendar`);
    },
    [handleDropRecipe, showToast]
  );

  // Grocery Checklist Handlers
  const handleToggleCompiledItem = useCallback((key: string) => {
    setCheckedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleAddCustomItem = useCallback(
    (name: string, quantityLabel: string, category: GroceryCategory) => {
      setCustomItems((prev) => [
        ...prev,
        {
          id: `cust-${Date.now()}`,
          name,
          quantityLabel,
          category,
          checked: false,
        },
      ]);
    },
    []
  );

  const handleToggleCustomItem = useCallback((id: string) => {
    setCustomItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  }, []);

  const handleRemoveCustomItem = useCallback((id: string) => {
    setCustomItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearChecked = useCallback(() => {
    setCheckedKeys({});
    setCustomItems((prev) => prev.map((c) => ({ ...c, checked: false })));
  }, []);

  // Ad Revenue Handlers
  const handleAdImpression = useCallback((placementId: AdPlacementId) => {
    setAdState((prev) => {
      const target = prev.placements[placementId];
      if (!target || !target.enabled) return prev;
      const impressionEarned = target.rpmUsd / 1000;
      return {
        ...prev,
        totalEarnedUsd: Number((prev.totalEarnedUsd + impressionEarned).toFixed(4)),
        lastUpdatedAt: Date.now(),
        placements: {
          ...prev.placements,
          [placementId]: {
            ...target,
            impressions: target.impressions + 1,
          },
        },
      };
    });
  }, []);

  const handleAdClick = useCallback(
    (placementId: AdPlacementId) => {
      setAdState((prev) => {
        const target = prev.placements[placementId];
        if (!target || !target.enabled) return prev;
        const clickEarned = target.cpcUsd;
        return {
          ...prev,
          totalEarnedUsd: Number((prev.totalEarnedUsd + clickEarned).toFixed(2)),
          lastUpdatedAt: Date.now(),
          placements: {
            ...prev.placements,
            [placementId]: {
              ...target,
              clicks: target.clicks + 1,
            },
          },
        };
      });
      const sponsor = adState.placements[placementId]?.sponsorName ?? 'Partner';
      const cpc = adState.placements[placementId]?.cpcUsd ?? 0.45;
      showToast(`${sponsor} sponsored click recorded (+$${cpc.toFixed(2)})`);
    },
    [adState.placements, showToast]
  );

  const handleTogglePlacement = useCallback((id: AdPlacementId) => {
    setAdState((prev) => ({
      ...prev,
      placements: {
        ...prev.placements,
        [id]: {
          ...prev.placements[id],
          enabled: !prev.placements[id].enabled,
        },
      },
    }));
  }, []);

  const handleUpdatePlacementRates = useCallback(
    (id: AdPlacementId, rpmUsd: number, cpcUsd: number) => {
      setAdState((prev) => ({
        ...prev,
        placements: {
          ...prev.placements,
          [id]: {
            ...prev.placements[id],
            rpmUsd,
            cpcUsd,
          },
        },
      }));
    },
    []
  );

  const handleSimulateTrafficBurst = useCallback(
    (impressionsToAdd: number) => {
      setAdState((prev) => {
        let addedRevenue = 0;
        const nextPlacements = { ...prev.placements };
        for (const key of Object.keys(nextPlacements) as AdPlacementId[]) {
          const p = nextPlacements[key];
          if (!p.enabled) continue;
          const addedClicks = Math.round(impressionsToAdd * 0.02);
          addedRevenue +=
            (impressionsToAdd / 1000) * p.rpmUsd + addedClicks * p.cpcUsd;
          nextPlacements[key] = {
            ...p,
            impressions: p.impressions + impressionsToAdd,
            clicks: p.clicks + addedClicks,
          };
        }
        return {
          ...prev,
          placements: nextPlacements,
          totalEarnedUsd: Number((prev.totalEarnedUsd + addedRevenue).toFixed(2)),
          lastUpdatedAt: Date.now(),
        };
      });
      showToast(`Recorded +${impressionsToAdd.toLocaleString()} views across active placements`);
    },
    [showToast]
  );

  const handleResetAdMetrics = useCallback(() => {
    setAdState(createInitialAdRevenueState());
    showToast('Reset ad revenue metrics to baseline');
  }, [showToast]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-neutral-900">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenAddRecipe={() => {
          setEditingRecipe(null);
          setIsFormOpen(true);
        }}
      />

      <main className="flex-1">
        {activeView === 'planner' && (
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row items-start gap-4">
            <RecipeDock
              recipes={recipes}
              onToggleFavorite={handleToggleFavorite}
              onInspectRecipe={(recipe) => setInspectedState({ recipe })}
              onQuickAssign={(recipe, dayIndex, slot) =>
                handleQuickAssign(recipe, dayIndex, slot)
              }
            />

            <div className="flex-1 min-w-0 w-full space-y-4">
              <WeeklyCalendar
                weekInfo={weekInfo}
                weekOffset={weekOffset}
                onChangeWeekOffset={(delta) =>
                  setWeekOffset((w) => w + delta)
                }
                onResetToToday={() => setWeekOffset(0)}
                plannedMeals={activePlannedMeals}
                recipes={recipes}
                layoutMode={layoutMode}
                onChangeLayoutMode={setLayoutMode}
                onDropRecipe={handleDropRecipe}
                onMovePlannedMeal={handleMovePlannedMeal}
                onUpdateServings={handleUpdateServings}
                onRemovePlannedMeal={handleRemovePlannedMeal}
                onClearWeek={handleClearWeek}
                onResetStarterWeek={handleResetStarterWeek}
                onInspectRecipe={(recipe, initialServings) =>
                  setInspectedState({ recipe, initialServings })
                }
              />

              <SponsoredAdSlot
                placement={adState.placements.calendar_footer}
                onImpression={handleAdImpression}
                onAdClick={handleAdClick}
              />
            </div>

            <GroceryChecklist
              mode="rail"
              compiledItems={compiledGroceryItems}
              checkedKeys={checkedKeys}
              customItems={customItems}
              onToggleCompiledItem={handleToggleCompiledItem}
              onAddCustomItem={handleAddCustomItem}
              onToggleCustomItem={handleToggleCustomItem}
              onRemoveCustomItem={handleRemoveCustomItem}
              onClearChecked={handleClearChecked}
              groceryAdPlacement={adState.placements.grocery_rail}
              onAdImpression={handleAdImpression}
              onAdClick={handleAdClick}
            />
          </div>
        )}

        {activeView === 'recipes' && (
          <RecipeBookView
            recipes={recipes}
            onToggleFavorite={handleToggleFavorite}
            onInspectRecipe={(recipe) => setInspectedState({ recipe })}
            onOpenAddRecipe={() => {
              setEditingRecipe(null);
              setIsFormOpen(true);
            }}
            recipeAdPlacement={adState.placements.recipe_banner}
            onAdImpression={handleAdImpression}
            onAdClick={handleAdClick}
          />
        )}

        {activeView === 'grocery' && (
          <GroceryChecklist
            mode="full"
            compiledItems={compiledGroceryItems}
            checkedKeys={checkedKeys}
            customItems={customItems}
            onToggleCompiledItem={handleToggleCompiledItem}
            onAddCustomItem={handleAddCustomItem}
            onToggleCustomItem={handleToggleCustomItem}
            onRemoveCustomItem={handleRemoveCustomItem}
            onClearChecked={handleClearChecked}
            groceryAdPlacement={adState.placements.grocery_rail}
            onAdImpression={handleAdImpression}
            onAdClick={handleAdClick}
          />
        )}

        {activeView === 'ads' && (
          <AdRevenueView
            adState={adState}
            onTogglePlacement={handleTogglePlacement}
            onUpdatePlacementRates={handleUpdatePlacementRates}
            onSimulateTrafficBurst={handleSimulateTrafficBurst}
            onAdClick={handleAdClick}
            onImpression={handleAdImpression}
            onResetAdMetrics={handleResetAdMetrics}
          />
        )}
      </main>

      <RecipeInspectorModal
        recipe={inspectedState?.recipe ?? null}
        initialServings={inspectedState?.initialServings}
        onClose={() => setInspectedState(null)}
        onToggleFavorite={handleToggleFavorite}
        onEdit={(recipe) => {
          setInspectedState(null);
          setEditingRecipe(recipe);
          setIsFormOpen(true);
        }}
        onDelete={handleDeleteRecipe}
        onAddToCalendar={(recipe, day, slot, servings) =>
          handleQuickAssign(recipe, day, slot, servings)
        }
      />

      <RecipeFormModal
        isOpen={isFormOpen}
        editingRecipe={editingRecipe}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveRecipe}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-neutral-900 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
