import type { Player, ThemeId } from '../types';
import { ColorPicker, LifePicker } from './FormFields';
import { Modal } from './Modal';

interface PlayerSettingsDialogProps {
  player: Player | null;
  canRemove: boolean;
  onClose: () => void;
  onPatch: (patch: Partial<Player>) => void;
  onRemove: () => void;
}

export function PlayerSettingsDialog({
  player,
  canRemove,
  onClose,
  onPatch,
  onRemove,
}: PlayerSettingsDialogProps) {
  return (
    <Modal
      open={player !== null}
      title={player ? `Ajustes de ${player.name}` : 'Ajustes'}
      onClose={onClose}
    >
      {player && (
        <div class="flex flex-col gap-5">
          <label class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-slate-400 uppercase">Nome</span>
            <input
              type="text"
              value={player.name}
              maxLength={18}
              onInput={(event) => onPatch({ name: event.currentTarget.value })}
              class="rounded-lg bg-white/10 px-3 py-2.5 font-medium text-slate-100 focus:bg-white/20 focus:outline-none"
            />
          </label>

          <div class="flex flex-col gap-2">
            <span class="text-xs font-medium text-slate-400 uppercase">Cor</span>
            <ColorPicker
              value={player.themeId}
              onChange={(themeId: ThemeId) => onPatch({ themeId })}
            />
          </div>

          <div class="flex flex-col gap-2">
            <span class="text-xs font-medium text-slate-400 uppercase">
              Vida inicial
            </span>
            <LifePicker
              value={player.startingLife}
              onChange={(startingLife) => onPatch({ startingLife })}
            />
            <p class="text-xs text-slate-500">
              Usada quando você reseta as vidas da partida.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <label class="flex flex-col gap-1.5">
              <span class="text-xs font-medium text-slate-400 uppercase">
                Vida atual
              </span>
              <input
                type="number"
                inputMode="numeric"
                value={String(player.life)}
                onInput={(event) => {
                  const parsed = Number.parseInt(event.currentTarget.value, 10);
                  if (Number.isFinite(parsed)) onPatch({ life: parsed });
                }}
                class="tabular rounded-lg bg-white/10 px-3 py-2.5 text-center font-semibold text-slate-100 focus:bg-white/20 focus:outline-none"
              />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="text-xs font-medium text-slate-400 uppercase">
                Veneno
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={String(player.poison)}
                onInput={(event) => {
                  const parsed = Number.parseInt(event.currentTarget.value, 10);
                  if (Number.isFinite(parsed)) {
                    onPatch({ poison: Math.max(parsed, 0) });
                  }
                }}
                class="tabular rounded-lg bg-white/10 px-3 py-2.5 text-center font-semibold text-slate-100 focus:bg-white/20 focus:outline-none"
              />
            </label>
          </div>

          <div class="flex gap-2">
            <button
              type="button"
              disabled={!canRemove}
              onClick={() => {
                onRemove();
                onClose();
              }}
              class="flex-1 rounded-xl border border-rose-500/40 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/15 disabled:opacity-30"
            >
              Remover jogador
            </button>
            <button
              type="button"
              onClick={onClose}
              class="flex-1 rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-amber-300"
            >
              Pronto
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
