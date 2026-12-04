import { animate } from 'animejs';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useHoldRepeat } from '../hooks/useHoldRepeat';
import { buzz } from '../lib/haptics';
import type { CardSize } from '../lib/layout';
import { getTheme } from '../lib/themes';
import type { Player } from '../types';
import { GearIcon, MinusIcon, PlusIcon, PoisonIcon, SkullIcon } from './icons';

const DELTA_VISIBLE_MS = 1800;

/** Six-player cards are too narrow for a third step on each side. */
const QUICK_STEPS: Record<CardSize, number[]> = {
  lg: [10, 5, 2],
  md: [10, 5, 2],
  sm: [10, 5],
};

const LIFE_FONT: Record<CardSize, string> = {
  lg: 'clamp(3.5rem, 17vmin, 9rem)',
  md: 'clamp(2.5rem, 12vmin, 6rem)',
  sm: 'clamp(2rem, 9vmin, 4.5rem)',
};

const STEP_BUTTON: Record<CardSize, string> = {
  lg: 'min-w-11 px-3 py-2 text-sm',
  md: 'min-w-10 px-2.5 py-1.5 text-sm',
  sm: 'min-w-7 px-1.5 py-1 text-[11px]',
};

interface PlayerCardProps {
  player: Player;
  size: CardSize;
  poisonLimit: number;
  highlighted: boolean;
  onChangeLife: (delta: number) => void;
  onChangePoison: (delta: number) => void;
  onOpenSettings: () => void;
  onOpenCustom: () => void;
}

export function PlayerCard({
  player,
  size,
  poisonLimit,
  highlighted,
  onChangeLife,
  onChangePoison,
  onOpenSettings,
  onOpenCustom,
}: PlayerCardProps) {
  const theme = getTheme(player.themeId);
  const [delta, setDelta] = useState(0);

  const lifeRef = useRef<HTMLSpanElement>(null);
  const deltaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousLife = useRef(player.life);

  useEffect(() => {
    const difference = player.life - previousLife.current;
    previousLife.current = player.life;
    if (difference === 0) return;

    setDelta((current) => current + difference);
    if (deltaTimer.current) clearTimeout(deltaTimer.current);
    deltaTimer.current = setTimeout(() => setDelta(0), DELTA_VISIBLE_MS);

    if (lifeRef.current) {
      animate(lifeRef.current, {
        scale: [difference > 0 ? 1.14 : 0.88, 1],
        duration: 220,
        ease: 'outQuad',
      });
    }
  }, [player.life]);

  useEffect(
    () => () => {
      if (deltaTimer.current) clearTimeout(deltaTimer.current);
    },
    [],
  );

  const change = (amount: number) => {
    buzz();
    onChangeLife(amount);
  };

  const decrement = useHoldRepeat(() => change(-1));
  const increment = useHoldRepeat(() => change(1));

  const poisoned = player.poison >= poisonLimit;
  const defeated = player.life <= 0 || poisoned;
  const compact = size === 'sm';

  return (
    <div
      class={`relative h-full overflow-hidden rounded-2xl shadow-lg ring-1 ring-black/20 transition-[outline-color] ${theme.surface} ${theme.fg} ${
        highlighted ? 'outline-4 outline-amber-300' : 'outline-0 outline-transparent'
      }`}
    >
      {defeated && (
        <div class="pointer-events-none absolute inset-0 z-10 bg-slate-950/45" />
      )}

      {/* Capped width keeps the +/- zones within thumb reach on wide screens. */}
      <div class="relative z-20 mx-auto flex h-full w-full max-w-2xl flex-col">
        <header class="flex items-center gap-2 px-3 pt-2">
          <button
            type="button"
            onClick={onOpenSettings}
            class={`flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-1 text-left transition ${theme.btn}`}
          >
            {defeated && <SkullIcon class="h-4 w-4 shrink-0" />}
            <span
              class={`truncate font-semibold ${compact ? 'text-xs' : 'text-sm'}`}
            >
              {player.name}
            </span>
            <GearIcon class="h-3.5 w-3.5 shrink-0 opacity-60" />
          </button>

          <button
            type="button"
            onClick={() => {
              buzz();
              onChangePoison(1);
            }}
            onContextMenu={(event) => {
              event.preventDefault();
              onChangePoison(-1);
            }}
            aria-label={`Veneno de ${player.name}: ${player.poison}`}
            class={`ml-auto flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${theme.btn} ${
              player.poison > 0 ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <PoisonIcon class="h-3.5 w-3.5" />
            <span class="tabular">{player.poison}</span>
          </button>
        </header>

        <div class="relative flex min-h-0 flex-1">
          <button
            type="button"
            aria-label={`Diminuir 1 de ${player.name}`}
            class={`flex flex-1 items-center justify-start transition active:bg-black/10 ${compact ? 'pl-2' : 'pl-5'}`}
            {...decrement}
          >
            <MinusIcon class={`${compact ? 'h-5 w-5' : 'h-7 w-7'} opacity-55`} />
          </button>
          <button
            type="button"
            aria-label={`Aumentar 1 de ${player.name}`}
            class={`flex flex-1 items-center justify-end transition active:bg-white/10 ${compact ? 'pr-2' : 'pr-5'}`}
            {...increment}
          >
            <PlusIcon class={`${compact ? 'h-5 w-5' : 'h-7 w-7'} opacity-55`} />
          </button>

          <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span
              ref={lifeRef}
              class="tabular leading-none font-bold drop-shadow-sm"
              style={{ fontSize: LIFE_FONT[size] }}
            >
              {player.life}
            </span>
            <span
              class={`tabular mt-1 text-sm font-bold transition-opacity duration-200 ${
                delta === 0 ? 'opacity-0' : 'opacity-80'
              }`}
            >
              {delta > 0 ? `+${delta}` : delta}
            </span>
          </div>
        </div>

        <footer
          class={`flex flex-wrap items-center justify-between gap-1 px-2 ${compact ? 'pb-1.5' : 'pb-3'}`}
        >
          <div class="flex gap-1">
            {QUICK_STEPS[size].map((step) => (
              <button
                key={`minus-${step}`}
                type="button"
                onClick={() => change(-step)}
                class={`tabular rounded-lg font-semibold transition ${theme.btn} ${STEP_BUTTON[size]}`}
              >
                −{step}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenCustom}
            aria-label={`Valor personalizado para ${player.name}`}
            class={`rounded-lg font-semibold transition ${theme.btn} ${STEP_BUTTON[size]}`}
          >
            ±N
          </button>

          <div class="flex gap-1">
            {[...QUICK_STEPS[size]].reverse().map((step) => (
              <button
                key={`plus-${step}`}
                type="button"
                onClick={() => change(step)}
                class={`tabular rounded-lg font-semibold transition ${theme.btn} ${STEP_BUTTON[size]}`}
              >
                +{step}
              </button>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
}
