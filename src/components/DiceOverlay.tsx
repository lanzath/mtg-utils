import { useCallback, useEffect, useState } from 'preact/hooks';
import { buzz } from '../lib/haptics';
import type { SolidId } from '../lib/polyhedra';
import { randomInt } from '../lib/random';
import { Die3D } from './Die3D';
import { Modal } from './Modal';

const ROLL_MS = 1000;
const DICE: SolidId[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];

function sidesOf(shape: SolidId): number {
  return Number.parseInt(shape.slice(1), 10);
}

interface DiceOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function DiceOverlay({ open, onClose }: DiceOverlayProps) {
  const [shape, setShape] = useState<SolidId>('d20');
  const [value, setValue] = useState(20);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const [rollToken, setRollToken] = useState(0);

  const roll = useCallback((next: SolidId) => {
    const result = randomInt(1, sidesOf(next));
    setShape(next);
    setValue(result);
    setRolling(true);
    setRollToken((token) => token + 1);
    buzz(12);

    window.setTimeout(() => {
      setRolling(false);
      setHistory((previous) => [result, ...previous].slice(0, 6));
      buzz(20);
    }, ROLL_MS);
  }, []);

  // Opening the overlay from the nav bar rolls straight away.
  useEffect(() => {
    if (!open) return;
    setHistory([]);
    const start = setTimeout(() => roll(shape), 60);
    return () => clearTimeout(start);
    // `shape` is read once per opening, not tracked.
  }, [open]);

  const sides = sidesOf(shape);
  const critical = !rolling && sides === 20 && value === 20;
  const fumble = !rolling && sides === 20 && value === 1;

  return (
    <Modal open={open} title={`Rolar ${shape}`} onClose={onClose}>
      <div class="flex flex-col items-center gap-4">
        <div class="flex h-44 w-full items-center justify-center">
          <Die3D
            shape={shape}
            size={132}
            value={value}
            rollToken={rollToken}
            duration={ROLL_MS}
          />
        </div>

        <p
          class={`h-7 text-lg font-semibold ${
            critical
              ? 'text-emerald-300'
              : fumble
                ? 'text-rose-400'
                : 'text-slate-200'
          }`}
          aria-live="polite"
          role="status"
        >
          {rolling
            ? 'Rolando…'
            : critical
              ? `${value} — acerto crítico!`
              : fumble
                ? '1 — falha crítica!'
                : `Resultado: ${value}`}
        </p>

        <div class="flex w-full flex-wrap justify-center gap-1.5">
          {DICE.map((option) => (
            <button
              key={option}
              type="button"
              disabled={rolling}
              onClick={() => roll(option)}
              class={`min-w-13 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${
                option === shape
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={rolling}
          onClick={() => roll(shape)}
          class="w-full rounded-xl bg-amber-400 py-3 font-semibold text-slate-900 transition hover:bg-amber-300 disabled:opacity-50"
        >
          Rolar {shape}
        </button>

        {history.length > 1 && (
          <div class="flex w-full items-center gap-2 text-xs text-slate-400">
            <span class="shrink-0">Anteriores:</span>
            <div class="flex flex-wrap gap-1.5">
              {history.slice(1).map((entry, index) => (
                <span
                  key={`${entry}-${index}`}
                  class="tabular rounded-md bg-white/5 px-2 py-0.5 text-slate-300"
                >
                  {entry}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
