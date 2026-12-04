import { useCallback, useEffect, useState } from 'preact/hooks';
import { buzz } from '../lib/haptics';
import { randomInt } from '../lib/random';
import type { CoinSide } from '../types';
import { Coin3D } from './Coin3D';
import { Modal } from './Modal';

const FLIP_MS = 1100;

interface CoinOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function CoinOverlay({ open, onClose }: CoinOverlayProps) {
  const [side, setSide] = useState<CoinSide>('cara');
  const [flipping, setFlipping] = useState(false);
  const [flipToken, setFlipToken] = useState(0);
  const [tally, setTally] = useState({ cara: 0, coroa: 0 });

  const flip = useCallback(() => {
    const result: CoinSide = randomInt(0, 1) === 0 ? 'cara' : 'coroa';
    setSide(result);
    setFlipping(true);
    setFlipToken((token) => token + 1);
    buzz(12);

    window.setTimeout(() => {
      setFlipping(false);
      setTally((previous) => ({ ...previous, [result]: previous[result] + 1 }));
      buzz(20);
    }, FLIP_MS);
  }, []);

  useEffect(() => {
    if (!open) return;
    setTally({ cara: 0, coroa: 0 });
    const start = setTimeout(flip, 60);
    return () => clearTimeout(start);
  }, [open, flip]);

  return (
    <Modal open={open} title="Cara ou coroa" onClose={onClose}>
      <div class="flex flex-col items-center gap-5">
        <div class="flex h-48 w-full items-center justify-center">
          <Coin3D
            size={140}
            thickness={12}
            side={side}
            flipToken={flipToken}
            duration={FLIP_MS}
          />
        </div>

        <p class="h-7 text-lg font-semibold" aria-live="polite" role="status">
          {flipping ? 'Girando…' : side === 'cara' ? 'Deu cara!' : 'Deu coroa!'}
        </p>

        <button
          type="button"
          disabled={flipping}
          onClick={flip}
          class="w-full rounded-xl bg-amber-400 py-3 font-semibold text-slate-900 transition hover:bg-amber-300 disabled:opacity-50"
        >
          Jogar moeda
        </button>

        {tally.cara + tally.coroa > 1 && (
          <p class="text-xs text-slate-400">
            Nesta sessão: {tally.cara} cara · {tally.coroa} coroa
          </p>
        )}
      </div>
    </Modal>
  );
}
