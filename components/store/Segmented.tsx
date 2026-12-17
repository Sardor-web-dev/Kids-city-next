'use client';

import { motion } from 'framer-motion';

/** Переключатель как в iOS: белая плашка переезжает к выбранному пункту. */
export default function Segmented<T extends string>({
  id,
  value,
  options,
  onChange,
  label,
  className = '',
}: {
  id: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div className={`kc-seg ${className}`} role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v || 'all'} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
          {value === v && (
            <motion.span
              layoutId={`kc-seg-${id}`}
              className="th"
              transition={{ type: 'spring', stiffness: 520, damping: 40 }}
            />
          )}
          <span className="tx">{text}</span>
        </button>
      ))}
    </div>
  );
}
