import { useState } from 'preact/hooks';
import { MAX_PLAYERS } from '../lib/layout';
import { getTheme, nextThemeId } from '../lib/themes';
import type { Player, ThemeId } from '../types';
import { createPlayer } from '../lib/storage';
import { ColorPicker, LifePicker } from './FormFields';
import { CloseIcon, PlusIcon } from './icons';

interface Draft {
  key: number;
  name: string;
  startingLife: number;
  themeId: ThemeId;
}

let draftKey = 0;

function makeDraft(index: number, taken: ThemeId[], life: number): Draft {
  draftKey += 1;
  return {
    key: draftKey,
    name: `Jogador ${index + 1}`,
    startingLife: life,
    themeId: nextThemeId(taken),
  };
}

function initialDrafts(): Draft[] {
  const first = makeDraft(0, [], 20);
  return [first, makeDraft(1, [first.themeId], 20)];
}

interface SetupScreenProps {
  onStart: (players: Player[]) => void;
}

export function SetupScreen({ onStart }: SetupScreenProps) {
  const [drafts, setDrafts] = useState<Draft[]>(initialDrafts);

  const update = (key: number, patch: Partial<Draft>) => {
    setDrafts((current) =>
      current.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)),
    );
  };

  const addDraft = () => {
    setDrafts((current) =>
      current.length >= MAX_PLAYERS
        ? current
        : [
            ...current,
            makeDraft(
              current.length,
              current.map((draft) => draft.themeId),
              current.at(-1)?.startingLife ?? 20,
            ),
          ],
    );
  };

  const removeDraft = (key: number) => {
    setDrafts((current) =>
      current.length <= 1 ? current : current.filter((draft) => draft.key !== key),
    );
  };

  const setAllLife = (life: number) => {
    setDrafts((current) => current.map((draft) => ({ ...draft, startingLife: life })));
  };

  const start = () => {
    onStart(
      drafts.map((draft, index) =>
        createPlayer(
          draft.name.trim() || `Jogador ${index + 1}`,
          draft.startingLife,
          draft.themeId,
        ),
      ),
    );
  };

  return (
    <div class="flex min-h-0 flex-1 flex-col">
      <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 overflow-y-auto px-4 py-6">
        <header>
          <h1 class="text-2xl font-bold tracking-tight">Nova partida</h1>
          <p class="mt-1 text-sm text-slate-400">
            Escolha os jogadores e a vida inicial de cada um.
          </p>
        </header>

        <div class="flex flex-wrap items-center gap-2 text-sm text-slate-400">
          <span>Formato rápido:</span>
          <button
            type="button"
            onClick={() => setAllLife(20)}
            class="rounded-lg bg-white/10 px-3 py-1.5 font-medium text-slate-200 transition hover:bg-white/20"
          >
            Todos com 20
          </button>
          <button
            type="button"
            onClick={() => setAllLife(40)}
            class="rounded-lg bg-white/10 px-3 py-1.5 font-medium text-slate-200 transition hover:bg-white/20"
          >
            Todos com 40 (Commander)
          </button>
        </div>

        <ul class="flex flex-col gap-3">
          {drafts.map((draft, index) => (
            <li
              key={draft.key}
              class="rounded-xl border border-white/10 bg-slate-900/60 p-3"
            >
              <div class="flex items-center gap-2">
                <span
                  class={`h-8 w-8 shrink-0 rounded-full ${getTheme(draft.themeId).swatch}`}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={draft.name}
                  maxLength={18}
                  aria-label={`Nome do jogador ${index + 1}`}
                  onInput={(event) =>
                    update(draft.key, { name: event.currentTarget.value })
                  }
                  class="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-slate-100 focus:bg-white/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeDraft(draft.key)}
                  disabled={drafts.length <= 1}
                  aria-label={`Remover jogador ${index + 1}`}
                  class="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-rose-300 disabled:opacity-30"
                >
                  <CloseIcon class="h-4 w-4" />
                </button>
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
                <ColorPicker
                  value={draft.themeId}
                  onChange={(themeId) => update(draft.key, { themeId })}
                />
                <LifePicker
                  compact
                  value={draft.startingLife}
                  onChange={(startingLife) =>
                    update(draft.key, { startingLife })
                  }
                />
              </div>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={addDraft}
          disabled={drafts.length >= MAX_PLAYERS}
          class="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-3 text-sm font-medium text-slate-300 transition hover:border-white/40 hover:text-slate-100 disabled:opacity-40"
        >
          <PlusIcon class="h-4 w-4" />
          Adicionar jogador
          {drafts.length >= MAX_PLAYERS && ' (máximo 6)'}
        </button>
      </div>

      {/* Outside the scroll area so it never covers a player row. */}
      <div class="shrink-0 border-t border-white/10 bg-slate-950 px-4 py-3">
        <button
          type="button"
          onClick={start}
          class="mx-auto block w-full max-w-2xl rounded-xl bg-amber-400 py-3.5 text-base font-bold text-slate-900 shadow-lg transition hover:bg-amber-300"
        >
          Começar partida
        </button>
      </div>
    </div>
  );
}
