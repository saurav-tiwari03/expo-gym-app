import { useState } from 'react';

import { Field } from '@/components/ui';
import { parseNumber } from '@/lib/numbers';

/** Saves as you type. A value out of range isn't saved, and the field goes back to the last one. */
export function NumberField({
  label,
  value,
  min,
  max,
  placeholder,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  placeholder?: string;
  onChange: (value: number) => void;
}) {
  /** What is being typed, or null when the field isn't focused. */
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Field
      label={label}
      value={draft ?? String(value)}
      placeholder={placeholder}
      keyboardType="decimal-pad"
      selectTextOnFocus
      onFocus={() => setDraft(String(value))}
      onBlur={() => setDraft(null)}
      onChangeText={(text) => {
        setDraft(text);
        const next = parseNumber(text);
        if (next >= min && next <= max) onChange(next);
      }}
    />
  );
}
