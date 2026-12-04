import type { ComponentChildren } from 'preact';
import {
  CoinIcon,
  CrownIcon,
  DiceIcon,
  GearIcon,
  ResetIcon,
} from './icons';

interface NavButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ComponentChildren;
  /** Keeps the label visible on phones for the two headline actions. */
  prominent?: boolean;
}

function NavButton({
  label,
  onClick,
  disabled = false,
  children,
  prominent = false,
}: NavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      class={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition disabled:opacity-35 ${
        prominent
          ? 'bg-white/10 text-amber-300 hover:bg-white/20'
          : 'text-slate-300 hover:bg-white/10 hover:text-slate-100'
      }`}
    >
      {children}
      <span class={prominent ? 'hidden xs:inline' : 'hidden md:inline'}>
        {label}
      </span>
    </button>
  );
}

interface NavbarProps {
  inGame: boolean;
  canPickFirst: boolean;
  onRollDice: () => void;
  onFlipCoin: () => void;
  onPickFirst: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
}

export function Navbar({
  inGame,
  canPickFirst,
  onRollDice,
  onFlipCoin,
  onPickFirst,
  onReset,
  onOpenSettings,
}: NavbarProps) {
  return (
    <nav class="flex shrink-0 items-center gap-1 border-b border-white/10 bg-slate-950/80 px-2 py-1.5 backdrop-blur">
      <span class="mr-1 flex items-center gap-2 px-1 font-bold tracking-tight">
        <span class="text-amber-400">✦</span>
        <span class="hidden sm:inline">MTG Utils</span>
      </span>

      <div class="ml-auto flex items-center gap-0.5">
        <NavButton prominent label="D20" onClick={onRollDice}>
          <DiceIcon />
        </NavButton>
        <NavButton prominent label="Moeda" onClick={onFlipCoin}>
          <CoinIcon />
        </NavButton>

        {inGame && (
          <>
            <NavButton
              label="Quem começa"
              onClick={onPickFirst}
              disabled={!canPickFirst}
            >
              <CrownIcon />
            </NavButton>
            <NavButton label="Resetar vidas" onClick={onReset}>
              <ResetIcon />
            </NavButton>
            <NavButton label="Ajustes" onClick={onOpenSettings}>
              <GearIcon />
            </NavButton>
          </>
        )}
      </div>
    </nav>
  );
}
