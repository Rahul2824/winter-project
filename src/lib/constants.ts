export const CATEGORIES = ['Jackets', 'Sweaters', 'Blankets', 'Coats', 'Thermals', 'Accessories'] as const;

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'Any'] as const;

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'] as const;

export const STATUS_STYLES: Record<string, string> = {
  available: 'bg-emerald-100 text-emerald-700',
  reserved: 'bg-amber-100 text-amber-700',
  donated: 'bg-sky-100 text-sky-700',
  removed: 'bg-slate-200 text-slate-600',
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
  cancelled: 'bg-slate-200 text-slate-600',
  completed: 'bg-sky-100 text-sky-700',
};
