import { Check, Copy, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AdPlacementConfig,
  AdPlacementId,
  CompiledGroceryItem,
  CustomGroceryItem,
  GROCERY_CATEGORIES,
  GroceryCategory,
} from '../types/mealPlan';
import { SponsoredAdSlot } from './SponsoredAdSlot';

interface GroceryChecklistProps {
  mode: 'rail' | 'full';
  compiledItems: CompiledGroceryItem[];
  checkedKeys: Record<string, boolean>;
  customItems: CustomGroceryItem[];
  onToggleCompiledItem: (key: string) => void;
  onAddCustomItem: (name: string, quantityLabel: string, category: GroceryCategory) => void;
  onToggleCustomItem: (id: string) => void;
  onRemoveCustomItem: (id: string) => void;
  onClearChecked: () => void;
  groceryAdPlacement: AdPlacementConfig;
  onAdImpression: (id: AdPlacementId) => void;
  onAdClick: (id: AdPlacementId) => void;
}

type ChecklistFilter = 'all' | 'remaining' | 'checked';

export function GroceryChecklist({
  mode,
  compiledItems,
  checkedKeys,
  customItems,
  onToggleCompiledItem,
  onAddCustomItem,
  onToggleCustomItem,
  onRemoveCustomItem,
  onClearChecked,
  groceryAdPlacement,
  onAdImpression,
  onAdClick,
}: GroceryChecklistProps) {
  const [filter, setFilter] = useState<ChecklistFilter>('all');
  const [copied, setCopied] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemCat, setNewItemCat] = useState<GroceryCategory>('Pantry & Grains');

  const totalCount = compiledItems.length + customItems.length;
  const checkedCount =
    compiledItems.filter((i) => checkedKeys[i.key]).length +
    customItems.filter((c) => c.checked).length;

  const groupedByCategory = useMemo(() => {
    return GROCERY_CATEGORIES.map((category) => {
      const auto = compiledItems.filter((i) => {
        if (i.category !== category) return false;
        const isChecked = !!checkedKeys[i.key];
        if (filter === 'remaining' && isChecked) return false;
        if (filter === 'checked' && !isChecked) return false;
        return true;
      });

      const custom = customItems.filter((c) => {
        if (c.category !== category) return false;
        if (filter === 'remaining' && c.checked) return false;
        if (filter === 'checked' && !c.checked) return false;
        return true;
      });

      return { category, auto, custom };
    }).filter((g) => g.auto.length > 0 || g.custom.length > 0);
  }, [compiledItems, customItems, checkedKeys, filter]);

  const handleCopyChecklist = async () => {
    const lines: string[] = [];
    for (const category of GROCERY_CATEGORIES) {
      const catAuto = compiledItems.filter(
        (i) => i.category === category && !checkedKeys[i.key]
      );
      const catCustom = customItems.filter(
        (c) => c.category === category && !c.checked
      );
      if (catAuto.length === 0 && catCustom.length === 0) continue;

      lines.push(`${category}`);
      for (const item of catAuto) {
        lines.push(`- [ ] ${item.name} (${item.formattedQuantity})`);
      }
      for (const c of catCustom) {
        lines.push(
          `- [ ] ${c.name}${c.quantityLabel ? ` (${c.quantityLabel})` : ''}`
        );
      }
      lines.push('');
    }

    const text = lines.join('\n').trim() || 'All grocery items checked off!';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newItemName.trim();
    if (!cleaned) return;
    onAddCustomItem(cleaned, newItemQty.trim(), newItemCat);
    setNewItemName('');
    setNewItemQty('');
  };

  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  if (mode === 'rail') {
    return (
      <aside
        aria-label="Auto-compiled grocery checklist"
        className="w-full lg:w-[300px] xl:w-[320px] shrink-0 bg-white border border-neutral-200 rounded-xl flex flex-col lg:max-h-[calc(100vh-5.5rem)]"
      >
        <div className="p-4 border-b border-neutral-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-neutral-900">
                Grocery Checklist
              </h2>
              <p className="font-mono text-[11px] text-neutral-500 tabular-nums mt-0.5">
                {checkedCount} of {totalCount} items checked
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyChecklist}
              disabled={totalCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200/70 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#15803D] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 gap-1 p-0.5 bg-neutral-100 rounded-lg flex-1">
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'remaining', label: 'To Buy' },
                  { key: 'checked', label: 'Done' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    filter === tab.key
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onClearChecked}
                className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 px-1.5 py-1 whitespace-nowrap"
              >
                Uncheck
              </button>
            )}
          </div>
        </div>

        {/* Checklist Items */}
        <div className="flex-1 overflow-y-auto panel-scroll p-3 space-y-4">
          {totalCount === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <ShoppingBag
                className="w-6 h-6 text-neutral-300 mx-auto"
                aria-hidden="true"
              />
              <p className="text-xs text-neutral-500">
                Drag meals onto the calendar to auto-compile ingredients by aisle.
              </p>
            </div>
          ) : groupedByCategory.length === 0 ? (
            <div className="py-8 px-4 text-center">
              <p className="text-xs text-neutral-500">
                No items in this filter.
              </p>
            </div>
          ) : (
            groupedByCategory.map(({ category, auto, custom }) => (
              <div key={category} className="space-y-1.5">
                <div className="px-1 flex items-center justify-between text-[11px] font-semibold text-neutral-500">
                  <span>{category}</span>
                  <span className="font-mono tabular-nums">
                    {auto.length + custom.length}
                  </span>
                </div>

                <ul className="divide-y divide-neutral-100 border border-neutral-200/80 rounded-lg bg-white overflow-hidden">
                  {auto.map((item) => {
                    const checked = !!checkedKeys[item.key];
                    return (
                      <li key={item.key}>
                        <label className="flex items-start gap-2.5 px-2.5 py-2 hover:bg-neutral-50 cursor-pointer transition-colors">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleCompiledItem(item.key)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-neutral-300 text-[#15803D] focus:ring-[#15803D]"
                          />
                          <div className="min-w-0 flex-1 flex items-baseline justify-between gap-2">
                            <span
                              className={`text-xs leading-snug ${
                                checked
                                  ? 'line-through text-neutral-400'
                                  : 'text-neutral-800'
                              }`}
                            >
                              {item.name}
                            </span>
                            <span
                              className={`font-mono text-[11px] tabular-nums shrink-0 ${
                                checked ? 'text-neutral-400' : 'text-neutral-600 font-medium'
                              }`}
                            >
                              {item.formattedQuantity}
                            </span>
                          </div>
                        </label>
                      </li>
                    );
                  })}

                  {custom.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 hover:bg-neutral-50"
                    >
                      <label className="flex items-start gap-2.5 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => onToggleCustomItem(item.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-neutral-300 text-[#15803D] focus:ring-[#15803D]"
                        />
                        <div className="min-w-0 flex-1 flex items-baseline justify-between gap-2">
                          <span
                            className={`text-xs leading-snug ${
                              item.checked
                                ? 'line-through text-neutral-400'
                                : 'text-neutral-800'
                            }`}
                          >
                            {item.name}
                          </span>
                          {item.quantityLabel && (
                            <span className="font-mono text-[11px] text-neutral-500 tabular-nums shrink-0">
                              {item.quantityLabel}
                            </span>
                          )}
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-0.5 text-neutral-300 hover:text-red-600 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}

          {/* Quick Add Extra Item */}
          <form onSubmit={handleAddSubmit} className="pt-2 border-t border-neutral-200 space-y-2">
            <div className="text-[11px] font-medium text-neutral-600">
              Add extra item
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Item (e.g. Coffee)"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:bg-white focus:border-[#15803D]"
              />
              <input
                type="text"
                value={newItemQty}
                onChange={(e) => setNewItemQty(e.target.value)}
                placeholder="Qty"
                className="w-16 px-2 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:bg-white focus:border-[#15803D]"
              />
            </div>
            <div className="flex gap-1.5">
              <select
                value={newItemCat}
                onChange={(e) => setNewItemCat(e.target.value as GroceryCategory)}
                className="flex-1 px-2 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:border-[#15803D]"
              >
                {GROCERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </form>

          {/* Native Sponsored Partner Unit */}
          <SponsoredAdSlot
            placement={groceryAdPlacement}
            compact
            onImpression={onAdImpression}
            onAdClick={onAdClick}
          />
        </div>
      </aside>
    );
  }

  /* Full Spacious Grocery List View */
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900">
            Categorized Grocery Checklist
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Automatically compiled and scaled from your active 7-day meal calendar.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg border border-neutral-200/60">
            {(
              [
                { key: 'all', label: 'All Items' },
                { key: 'remaining', label: 'To Buy' },
                { key: 'checked', label: 'Checked' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === tab.key
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyChecklist}
            disabled={totalCount === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Remaining List</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress & Add Extra Bar */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-neutral-600">Shopping Progress</span>
            <span className="font-semibold text-neutral-900">
              {checkedCount} / {totalCount} ({progressPct}%)
            </span>
          </div>
          <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#15803D] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <form
          onSubmit={handleAddSubmit}
          className="lg:col-span-2 flex flex-wrap sm:flex-nowrap items-center gap-2"
        >
          <input
            type="text"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="Add extra item (e.g. Sparkling water, Paper towels)"
            className="flex-1 min-w-[180px] px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#15803D]"
          />
          <input
            type="text"
            value={newItemQty}
            onChange={(e) => setNewItemQty(e.target.value)}
            placeholder="Quantity"
            className="w-28 px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#15803D]"
          />
          <select
            value={newItemCat}
            onChange={(e) => setNewItemCat(e.target.value as GroceryCategory)}
            className="px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:border-[#15803D]"
          >
            {GROCERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-4 py-2 text-xs font-medium text-neutral-900 bg-neutral-100 hover:bg-neutral-200/80 border border-neutral-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Item</span>
          </button>
        </form>
      </div>

      <SponsoredAdSlot
        placement={groceryAdPlacement}
        onImpression={onAdImpression}
        onAdClick={onAdClick}
      />

      {groupedByCategory.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center space-y-2">
          <ShoppingBag className="w-8 h-8 text-neutral-300 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-neutral-900">
            No grocery items to display
          </h2>
          <p className="text-xs text-neutral-500">
            {totalCount === 0
              ? 'Plan meals on your 7-day calendar to generate your aisle checklist.'
              : 'All items are filtered out. Switch to "All Items" above to review everything.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          {groupedByCategory.map(({ category, auto, custom }) => (
            <div
              key={category}
              className="bg-white border border-neutral-200 rounded-xl overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50/70 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-neutral-900">
                  {category}
                </h2>
                <span className="font-mono text-xs text-neutral-500 tabular-nums">
                  {auto.length + custom.length} items
                </span>
              </div>

              <ul className="divide-y divide-neutral-100">
                {auto.map((item) => {
                  const checked = !!checkedKeys[item.key];
                  return (
                    <li key={item.key}>
                      <label className="flex items-start gap-3 px-4 py-3 hover:bg-neutral-50 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleCompiledItem(item.key)}
                          className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#15803D] focus:ring-[#15803D]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`text-sm font-medium ${
                                checked
                                  ? 'line-through text-neutral-400'
                                  : 'text-neutral-900'
                              }`}
                            >
                              {item.name}
                            </span>
                            <span className="font-mono text-xs font-semibold text-neutral-700 tabular-nums shrink-0">
                              {item.formattedQuantity}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-neutral-500 truncate">
                            {item.sources
                              .map(
                                (s) => `${s.dayShort} ${s.slotLabel}: ${s.recipeTitle} (${s.servings} srv)`
                              )
                              .join(' · ')}
                          </div>
                        </div>
                      </label>
                    </li>
                  );
                })}

                {custom.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-neutral-50"
                  >
                    <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onToggleCustomItem(item.id)}
                        className="h-4 w-4 rounded border-neutral-300 text-[#15803D] focus:ring-[#15803D]"
                      />
                      <div className="min-w-0 flex-1 flex items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-medium ${
                            item.checked
                              ? 'line-through text-neutral-400'
                              : 'text-neutral-900'
                          }`}
                        >
                          {item.name}
                        </span>
                        {item.quantityLabel && (
                          <span className="font-mono text-xs text-neutral-600 tabular-nums">
                            {item.quantityLabel}
                          </span>
                        )}
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1 text-neutral-400 hover:text-red-600 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
