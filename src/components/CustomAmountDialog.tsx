import { useEffect, useRef, useState } from 'preact/hooks';
import type { Player } from '../types';
import { Modal } from './Modal';

const SHORTCUTS = [3, 4, 6, 7, 8, 15, 20] as const;

interface CustomAmountDialogProps {
  player: Player | null;
  onClose: () => void;
  onApply: (delta: number) => void;
}

export function CustomAmountDialog({
  player,
  onClose,
  onApply,
}: CustomAmountDialogProps) {
  const [amount, setAmount] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!player) return;
    setAmount('');
    const focus = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(focus);
  }, [player]);

  const parsed = Number.parseInt(amount, 10);
  const valid = Number.isFinite(parsed) && parsed > 0;

  const apply = (sign: 1 | -1) => {
    if (!valid) return;
    onApply(sign * parsed);
    onClose();
  };

  return (
    <Modal
      open={player !== null}
      title={`Valor personalizado${player ? ` — ${player.name}` : ''}`}
      onClose={onClose}
    >
      <div class="flex flex-col gap-4">
        <input
          ref={inputRef}
          type="number"
          inputMode="numeric"
          min={1}
          value={amount}
          placeholder="0"
          aria-label="Quantidade"
          onInput={(event) => setAmount(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') apply(-1);
          }}
          class="tabular w-full rounded-xl bg-white/10 py-4 text-center text-4xl font-bold text-slate-50 focus:bg-white/15 focus:outline-none"
        />

        <div class="flex flex-wrap justify-center gap-1.5">
          {SHORTCUTS.map((shortcut) => (
            <button
              key={shortcut}
              type="button"
              onClick={() => setAmount(String(shortcut))}
              class="tabular min-w-11 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:bg-white/20"
            >
              {shortcut}
            </button>
          ))}
        </div>

        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!valid}
            onClick={() => apply(-1)}
            class="rounded-xl bg-rose-500/90 py-3 font-bold text-white transition hover:bg-rose-500 disabled:opacity-40"
          >
            − Subtrair
          </button>
          <button
            type="button"
            disabled={!valid}
            onClick={() => apply(1)}
            class="rounded-xl bg-emerald-500/90 py-3 font-bold text-white transition hover:bg-emerald-500 disabled:opacity-40"
          >
            + Somar
          </button>
        </div>
      </div>
    </Modal>
  );
}
