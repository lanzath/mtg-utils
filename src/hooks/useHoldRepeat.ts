import { useCallback, useEffect, useRef } from 'preact/hooks';

const FIRST_REPEAT_DELAY = 450;
const SLOW_INTERVAL = 150;
const FAST_INTERVAL = 60;
const TICKS_BEFORE_SPEEDUP = 8;

/**
 * Fires once on press and then keeps firing while the button is held, so a
 * player can take 17 damage without tapping seventeen times.
 */
export function useHoldRepeat(onFire: () => void) {
  const callback = useRef(onFire);
  callback.current = onFire;

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticks = useRef(0);
  const handledByPointer = useRef(false);
  const pointerFlagReset = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    ticks.current = 0;
  }, []);

  const scheduleNext = useCallback(
    (delay: number) => {
      timer.current = setTimeout(() => {
        callback.current();
        ticks.current += 1;
        scheduleNext(
          ticks.current >= TICKS_BEFORE_SPEEDUP ? FAST_INTERVAL : SLOW_INTERVAL,
        );
      }, delay);
    },
    [],
  );

  useEffect(
    () => () => {
      stop();
      if (pointerFlagReset.current) clearTimeout(pointerFlagReset.current);
    },
    [stop],
  );

  const onPointerDown = useCallback(
    (event: PointerEvent) => {
      // Ignore right-click and secondary buttons.
      if (event.button !== 0) return;
      event.preventDefault();
      stop();

      // The browser still emits a click after the pointer sequence; mark it as
      // already handled so a tap counts once. The flag expires on its own in
      // case the pointer is released outside the button and no click arrives.
      handledByPointer.current = true;
      if (pointerFlagReset.current) clearTimeout(pointerFlagReset.current);
      pointerFlagReset.current = setTimeout(() => {
        handledByPointer.current = false;
      }, 700);

      callback.current();
      scheduleNext(FIRST_REPEAT_DELAY);
    },
    [scheduleNext, stop],
  );

  // Only keyboard activation reaches this without a preceding pointer event.
  const onClick = useCallback(() => {
    if (handledByPointer.current) {
      handledByPointer.current = false;
      return;
    }
    callback.current();
  }, []);

  return {
    onPointerDown,
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick,
    onContextMenu: (event: Event) => event.preventDefault(),
  };
}
