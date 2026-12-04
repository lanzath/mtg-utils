import { animate } from 'animejs';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'preact/hooks';
import {
  compileSolid,
  faceOrientation,
  spinTo,
  type SolidId,
} from '../lib/polyhedra';

const MIN_SPIN_X = 720;
const MIN_SPIN_Y = 1080;

interface Die3DProps {
  shape: SolidId;
  /** Diameter of the die in pixels. */
  size: number;
  /** Value the die should be showing once it settles. */
  value: number;
  /** Bump this to start a roll; the die lands on `value`. */
  rollToken: number;
  duration: number;
}

export function Die3D({ shape, size, value, rollToken, duration }: Die3DProps) {
  const solid = useMemo(() => compileSolid(shape, size / 2), [shape, size]);
  const body = useRef<HTMLDivElement>(null);
  const angles = useRef({ rx: 0, ry: 0 });

  const faceIndex = Math.max(solid.labels.indexOf(value), 0);
  const target = faceOrientation(solid.faces[faceIndex].normal);

  const place = (rx: number, ry: number, lift = 0) => {
    if (body.current) {
      body.current.style.transform = `translateY(${lift}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    }
  };

  // Show the starting value right away, before any roll happens.
  useLayoutEffect(() => {
    angles.current = target;
    place(target.rx, target.ry);
    // Re-seated only when the shape changes; rolls are handled below.
  }, [solid]);

  useEffect(() => {
    if (rollToken === 0) return;

    const from = angles.current;
    const toX = spinTo(from.rx, target.rx, MIN_SPIN_X);
    const toY = spinTo(from.ry, target.ry, MIN_SPIN_Y);
    const state = { rx: from.rx, ry: from.ry, lift: 0 };

    const animation = animate(state, {
      rx: toX,
      ry: toY,
      lift: [
        { to: -size * 0.32, duration: duration * 0.38, ease: 'outQuad' },
        { to: 0, duration: duration * 0.62, ease: 'outBounce' },
      ],
      duration,
      ease: 'outExpo',
      onUpdate: () => place(state.rx, state.ry, state.lift),
      onComplete: () => {
        angles.current = { rx: toX, ry: toY };
      },
    });

    return () => animation.pause();
    // A roll is driven solely by the token; `target` is read when it fires.
  }, [rollToken]);

  return (
    <div
      class="relative"
      style={{ width: `${size}px`, height: `${size}px`, perspective: `${size * 5}px` }}
    >
      <div
        ref={body}
        class="transform-3d absolute inset-0"
        style={{ transformOrigin: '50% 50%' }}
      >
        {solid.faces.map((face, index) => (
          <div
            key={index}
            class="backface-hidden absolute top-1/2 left-1/2"
            style={{
              width: `${face.width}px`,
              height: `${face.height}px`,
              marginLeft: `${-face.width / 2}px`,
              marginTop: `${-face.height / 2}px`,
              transform: face.transform,
            }}
          >
            <svg
              width={face.width}
              height={face.height}
              viewBox={`0 0 ${face.width} ${face.height}`}
              class="absolute inset-0 overflow-visible"
              aria-hidden="true"
            >
              <polygon
                points={face.points}
                fill="#f5b942"
                stroke="#8a5a12"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
            <span
              class="tabular absolute -translate-x-1/2 -translate-y-1/2 font-bold text-[#4a2d05]"
              style={{
                left: `${face.labelX}%`,
                top: `${face.labelY}%`,
                fontSize: `${Math.max(face.height * 0.4, 9)}px`,
              }}
            >
              {solid.labels[index]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
