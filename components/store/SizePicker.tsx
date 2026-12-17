'use client';

import { ageFor } from '@/lib/store';

/** Кнопки размеров: рост в сантиметрах и примерный возраст под ним. */
export default function SizePicker({
  sizes,
  value,
  onChange,
  label,
  locale,
}: {
  sizes: number[];
  value: number | null;
  onChange: (s: number) => void;
  label: string;
  locale: string;
}) {
  return (
    <div role="group" aria-label={label} style={{ display: 'grid', gap: 10 }}>
      <b style={{ fontWeight: 600 }}>{label}</b>
      <div className="kc-szs">
        {sizes.map(s => (
          <button key={s} type="button" aria-pressed={value === s} onClick={() => onChange(s)}>
            <b>{s}</b>
            <span>≈ {ageFor(s, locale)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
