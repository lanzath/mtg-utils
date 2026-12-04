import { MAX_PLAYERS } from '../lib/layout';
import { Modal } from './Modal';
import { PlusIcon } from './icons';

interface GameSettingsDialogProps {
  open: boolean;
  tableMode: boolean;
  playerCount: number;
  onClose: () => void;
  onToggleTableMode: (value: boolean) => void;
  onAddPlayer: () => void;
  onResetLife: () => void;
  onNewGame: () => void;
}

export function GameSettingsDialog({
  open,
  tableMode,
  playerCount,
  onClose,
  onToggleTableMode,
  onAddPlayer,
  onResetLife,
  onNewGame,
}: GameSettingsDialogProps) {
  return (
    <Modal open={open} title="Ajustes da partida" onClose={onClose}>
      <div class="flex flex-col gap-4">
        <label class="flex items-center justify-between gap-4 rounded-xl bg-white/5 p-3">
          <span class="flex flex-col">
            <span class="text-sm font-medium text-slate-100">Modo mesa</span>
            <span class="text-xs text-slate-400">
              Gira os cards de cima para quem está do outro lado. Só vale em
              telas de toque.
            </span>
          </span>
          <input
            type="checkbox"
            checked={tableMode}
            onChange={(event) => onToggleTableMode(event.currentTarget.checked)}
            class="h-6 w-6 shrink-0 accent-amber-400"
          />
        </label>

        <button
          type="button"
          disabled={playerCount >= MAX_PLAYERS}
          onClick={() => {
            onClose();
            onAddPlayer();
          }}
          class="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/20 disabled:opacity-40"
        >
          <PlusIcon class="h-4 w-4" />
          Adicionar jogador
          {playerCount >= MAX_PLAYERS && ' (máximo 6)'}
        </button>

        <button
          type="button"
          onClick={() => {
            onResetLife();
            onClose();
          }}
          class="rounded-xl bg-white/10 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/20"
        >
          Resetar vidas e venenos
        </button>

        <button
          type="button"
          onClick={() => {
            onNewGame();
            onClose();
          }}
          class="rounded-xl border border-rose-500/40 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/15"
        >
          Nova partida (recomeçar do zero)
        </button>
      </div>
    </Modal>
  );
}
