import { THEMES } from '../lib/themes';
import type { ThemeId } from '../types';

const PRESETS = [20, 40] as const;

interface LifePickerProps {
  value: number;
  onChange: (value: number) => void;
  /** Renders a tighter version for inline use in list rows. */
  compact?: boolean;
}

export function LifePicker({
  value,
  onChange,
  compact = false,
}: LifePickerProps) {
  const isPreset = PRESETS.includes(value as (typeof PRESETS)[number]);
  const padding = compact ? 'px-2.5 py-1 text-xs' : 'px-4 py-2 text-sm';

  return (
    <div class="flex items-center gap-1.5">
      {PRESETS.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onChange(preset)}
          class={`tabular rounded-lg font-semibold transition ${padding} ${
            value === preset
              ? 'bg-amber-400 text-slate-900'
              : 'bg-white/10 text-slate-200 hover:bg-white/20'
          }`}
        >
          {preset}
        </button>
      ))}
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={999}
        value={isPreset ? '' : String(value)}
        placeholder="outro"
        aria-label="Vida inicial personalizada"
        onInput={(event) => {
          const parsed = Number.parseInt(event.currentTarget.value, 10);
          if (Number.isFinite(parsed)) onChange(Math.min(Math.max(parsed, 1), 999));
        }}
        class={`tabular w-18 rounded-lg bg-white/10 text-center font-semibold text-slate-100 placeholder:text-xs placeholder:font-normal placeholder:text-slate-400 focus:bg-white/20 focus:outline-none ${padding}`}
      />
    </div>
  );
}

interface ColorPickerProps {
  value: ThemeId;
  onChange: (value: ThemeId) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div class="flex flex-wrap gap-2">
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          onClick={() => onChange(theme.id)}
          aria-label={theme.label}
          aria-pressed={value === theme.id}
          title={theme.label}
          class={`h-8 w-8 rounded-full ring-offset-2 ring-offset-slate-900 transition ${theme.swatch} ${
            value === theme.id ? 'ring-2 ring-amber-300' : 'ring-0'
          }`}
        />
      ))}
    </div>
  );
}
