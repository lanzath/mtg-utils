import { animate } from 'animejs';
import { useEffect, useRef } from 'preact/hooks';
import type { CoinSide } from '../types';

const RIM_SEGMENTS = 48;
const MIN_SPINS = 4;

interface Coin3DProps {
  /** Diameter in pixels. */
  size: number;
  thickness: number;
  side: CoinSide;
  /** Bump this to start a flip; the coin lands on `side`. */
  flipToken: number;
  duration: number;
}

const faceBase =
  'absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full backface-hidden border-2';

export function Coin3D({
  size,
  thickness,
  side,
  flipToken,
  duration,
}: Coin3DProps) {
  const body = useRef<HTMLDivElement>(null);
  const angle = useRef(0);

  const place = (rotation: number, lift = 0) => {
    if (body.current) {
      body.current.style.transform = `translateY(${lift}px) rotateX(${rotation}deg)`;
    }
  };

  useEffect(() => {
    if (flipToken === 0) {
      place(side === 'coroa' ? 180 : 0);
      return;
    }

    // The tails face is pre-rotated half a turn, so landing on it just means
    // stopping half a turn further along.
    const landing = side === 'coroa' ? 180 : 0;
    const from = angle.current;
    const to = landing + Math.ceil((from + MIN_SPINS * 360 - landing) / 360) * 360;
    const state = { rotation: from, lift: 0 };

    const animation = animate(state, {
      rotation: to,
      lift: [
        { to: -size * 0.8, duration: duration * 0.42, ease: 'outQuad' },
        { to: 0, duration: duration * 0.58, ease: 'inQuad' },
      ],
      duration,
      ease: 'outCubic',
      onUpdate: () => place(state.rotation, state.lift),
      onComplete: () => {
        angle.current = to;
      },
    });

    return () => animation.pause();
    // A flip is driven solely by the token.
  }, [flipToken]);

  const rimHeight = (Math.PI * size) / RIM_SEGMENTS + 1;

  return (
    <div
      class="relative"
      style={{ width: `${size}px`, height: `${size}px`, perspective: `${size * 6}px` }}
    >
      <div ref={body} class="transform-3d absolute inset-0">
        <div
          class={`${faceBase} border-amber-300/70 bg-radial-[at_32%_28%] from-amber-100 to-amber-500 text-amber-950`}
          style={{ transform: `translateZ(${thickness / 2}px)` }}
        >
          <span style={{ fontSize: `${size * 0.26}px` }}>♛</span>
          <span
            class="font-bold tracking-[0.2em] uppercase"
            style={{ fontSize: `${size * 0.09}px` }}
          >
            Cara
          </span>
        </div>

        <div
          class={`${faceBase} border-slate-300/70 bg-radial-[at_32%_28%] from-slate-100 to-slate-500 text-slate-900`}
          style={{ transform: `rotateX(180deg) translateZ(${thickness / 2}px)` }}
        >
          <span style={{ fontSize: `${size * 0.26}px` }}>✦</span>
          <span
            class="font-bold tracking-[0.2em] uppercase"
            style={{ fontSize: `${size * 0.09}px` }}
          >
            Coroa
          </span>
        </div>

        {/* Milled edge: thin panels wrapped around the rim, alternating shade. */}
        {Array.from({ length: RIM_SEGMENTS }, (_, index) => (
          <div
            key={index}
            class={`absolute top-1/2 left-1/2 ${
              index % 2 === 0 ? 'bg-amber-500' : 'bg-amber-600'
            }`}
            style={{
              width: `${thickness}px`,
              height: `${rimHeight}px`,
              marginLeft: `${-thickness / 2}px`,
              marginTop: `${-rimHeight / 2}px`,
              transform: `rotateZ(${(index * 360) / RIM_SEGMENTS}deg) translateX(${size / 2}px) rotateY(90deg)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
