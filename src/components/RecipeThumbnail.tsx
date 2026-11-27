import { Utensils } from 'lucide-react';
import { useState } from 'react';
import { Recipe } from '../types/mealPlan';

interface RecipeThumbnailProps {
  recipe: Pick<Recipe, 'title' | 'imageUrl' | 'accentTone' | 'mealType'>;
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<Recipe['accentTone']>, string> = {
  emerald: 'from-emerald-50 to-teal-100/70 text-emerald-700',
  amber: 'from-amber-50 to-orange-100/70 text-amber-700',
  sky: 'from-sky-50 to-slate-100/70 text-sky-700',
  rose: 'from-rose-50 to-stone-100/70 text-rose-700',
  slate: 'from-slate-100 to-neutral-200/70 text-slate-600',
};

export function RecipeThumbnail({ recipe, className = 'w-12 h-12 rounded-lg' }: RecipeThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const toneClass = TONE_CLASSES[recipe.accentTone ?? 'emerald'];

  if (recipe.imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-neutral-100 shrink-0 ${className}`}>
        <img
          src={recipe.imageUrl}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${toneClass} flex items-center justify-center shrink-0 border border-neutral-200/70 ${className}`}
      aria-hidden="true"
    >
      <Utensils className="w-4 h-4 opacity-80" />
    </div>
  );
}
