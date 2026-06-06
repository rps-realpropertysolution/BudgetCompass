import { moedaBRL, percent } from '@/lib/formato';
import type { LucideIcon } from 'lucide-react';

export function KpiCard({
  label,
  value,
  hint,
  accent = '#0077b6',
  format = 'currency',
  icon: Icon,
}: {
  label: string;
  value: number;
  hint?: string;
  accent?: string;
  format?: 'currency' | 'percent' | 'number';
  icon?: LucideIcon;
}) {
  const display =
    format === 'currency'
      ? moedaBRL(value)
      : format === 'percent'
        ? percent(value)
        : value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return (
    <div
      className="relative overflow-hidden rounded-xl bg-kpi-gradient p-4 shadow-kpi"
      style={{
        borderTop: `4px solid ${accent}`,
        border: `1px solid rgba(151,216,232,0.55)`,
        borderTopWidth: 4,
        borderTopColor: accent,
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-30"
        style={{
          background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`,
        }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            {label}
          </div>
          <div
            className="mt-1 truncate text-2xl font-extrabold"
            style={{ color: '#201e5a' }}
            title={display}
          >
            {display}
          </div>
          {hint && (
            <div className="mt-1 text-[11px] text-slate-500">{hint}</div>
          )}
        </div>
        {Icon && (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{
              background: `${accent}15`,
              border: `1px solid ${accent}40`,
              color: accent,
            }}
          >
            <Icon size={18} strokeWidth={2.2} />
          </div>
        )}
      </div>
    </div>
  );
}
