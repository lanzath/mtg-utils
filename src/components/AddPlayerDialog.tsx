import { useEffect, useState } from 'preact/hooks';
import { nextThemeId } from '../lib/themes';
import type { Player, ThemeId } from '../types';
import { createPlayer } from '../lib/storage';
import { ColorPicker, LifePicker } from './FormFields';
import { Modal } from './Modal';

interface AddPlayerDialogProps {
  open: boolean;
  existing: Player[];
  onClose: () => void;
  onAdd: (player: Player) => void;
}

export function AddPlayerDialog({
  open,
  existing,
  onClose,
  onAdd,
}: AddPlayerDialogProps) {
  const [name, setName] = useState('');
  const [startingLife, setStartingLife] = useState(20);
  const [themeId, setThemeId] = useState<ThemeId>('colorless');

  useEffect(() => {
    if (!open) return;
    setName(`Jogador ${existing.length + 1}`);
    setStartingLife(existing.at(-1)?.startingLife ?? 20);
    setThemeId(nextThemeId(existing.map((player) => player.themeId)));
    // Defaults are derived once, when the dialog opens.
  }, [open]);

  const submit = () => {
    onAdd(
      createPlayer(
        name.trim() || `Jogador ${existing.length + 1}`,
        startingLife,
        themeId,
      ),
    );
    onClose();
  };

  return (
    <Modal open={open} title="Adicionar jogador" onClose={onClose}>
      <div class="flex flex-col gap-5">
        <label class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-400 uppercase">Nome</span>
          <input
            type="text"
            value={name}
            maxLength={18}
            onInput={(event) => setName(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit();
            }}
            class="rounded-lg bg-white/10 px-3 py-2.5 font-medium text-slate-100 focus:bg-white/20 focus:outline-none"
          />
        </label>

        <div class="flex flex-col gap-2">
          <span class="text-xs font-medium text-slate-400 uppercase">
            Vida inicial
          </span>
          <LifePicker value={startingLife} onChange={setStartingLife} />
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-xs font-medium text-slate-400 uppercase">Cor</span>
          <ColorPicker value={themeId} onChange={setThemeId} />
        </div>

        <button
          type="button"
          onClick={submit}
          class="rounded-xl bg-amber-400 py-3 font-bold text-slate-900 transition hover:bg-amber-300"
        >
          Adicionar
        </button>
      </div>
    </Modal>
  );
}
