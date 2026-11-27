import { Plus } from 'lucide-react';
import { AppView } from '../types/mealPlan';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenAddRecipe: () => void;
}

export function Header({ activeView, onChangeView, onOpenAddRecipe }: HeaderProps) {
  const navItems: { key: AppView; label: string }[] = [
    { key: 'planner', label: 'Planner' },
    { key: 'recipes', label: 'Recipe Book' },
    { key: 'grocery', label: 'Grocery List' },
    { key: 'ads', label: 'Ad Revenue' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-neutral-200">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onChangeView('planner')}
          className="font-display text-xl font-bold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded"
        >
          Mise
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-5 sm:gap-8 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onChangeView(item.key)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded ${
                  isActive
                    ? 'text-neutral-900'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#15803D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddRecipe}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Add Recipe</span>
          </button>
        </div>
      </div>
    </header>
  );
}
