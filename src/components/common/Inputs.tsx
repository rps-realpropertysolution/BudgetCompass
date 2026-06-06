import { num } from '@/lib/formato';

interface Props {
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  className?: string;
  placeholder?: string;
}

export function NumberInput({ value, onChange, step, min, className, placeholder }: Props) {
  return (
    <input
      type="number"
      value={Number.isFinite(value) ? value : 0}
      step={step}
      min={min}
      placeholder={placeholder}
      onChange={(e) => onChange(num(e.target.value))}
      className={
        'w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm outline-none focus:border-[#02b4d7] focus:ring-1 focus:ring-[#02b4d7] ' +
        (className ?? '')
      }
    />
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  className,
  type = 'text',
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
  className?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value ?? ''}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={
        'w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm outline-none focus:border-[#02b4d7] focus:ring-1 focus:ring-[#02b4d7] ' +
        (className ?? '')
      }
    />
  );
}
