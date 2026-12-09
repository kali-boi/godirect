import React from 'react';

/*
 * Shared Admin stat cards — same look as the Admin overview.
 * items: [{ label, value, icon?, hint?, tone?: 'default' | 'warning' | 'danger' | 'muted', onClick? }]
 * Values are always dark green; tone only colours the small icon.
 */
const TONE_ICON = {
  default: 'text-[#018F8B]',
  warning: 'text-[#CC9955]',
  danger: 'text-red-500',
  muted: 'text-neutral-400'
};

const LG_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5'
};

export default function AdminStatCards({ items = [] }) {
  const n = items.length;
  const odd = n % 2 === 1;
  // On phones the grid is 2 columns; an odd last card spans the full row.
  const spanLast = n === 3 ? 'col-span-2 sm:col-span-1' : 'col-span-2 lg:col-span-1';

  return (
    <div className={`grid grid-cols-2 ${LG_COLS[n] || 'lg:grid-cols-4'} gap-3 sm:gap-4`}>
      {items.map((item, i) => {
        const Icon = item.icon;
        const Tag = item.onClick ? 'button' : 'div';
        return (
          <Tag
            key={item.label}
            type={item.onClick ? 'button' : undefined}
            onClick={item.onClick}
            className={`bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 text-left space-y-2 min-w-0 ${
              item.onClick ? 'hover:border-neutral-300 transition-colors' : ''
            } ${odd && i === n - 1 ? spanLast : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-neutral-500 leading-snug">{item.label}</span>
              {Icon && <Icon className={`w-4 h-4 shrink-0 ${TONE_ICON[item.tone] || TONE_ICON.default}`} />}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-[#122525] tracking-tight truncate">{item.value}</div>
            {item.hint && <p className="text-xs text-neutral-400 truncate">{item.hint}</p>}
          </Tag>
        );
      })}
    </div>
  );
}
