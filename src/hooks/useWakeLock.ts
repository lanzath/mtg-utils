import { useEffect } from 'preact/hooks';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

interface WakeLockNavigator {
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
}

/**
 * Keeps the screen awake during a match. Unsupported browsers simply opt out.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    const api = (navigator as Navigator & WakeLockNavigator).wakeLock;
    if (!active || !api) return;

    let sentinel: WakeLockSentinelLike | null = null;
    let released = false;

    const acquire = async () => {
      try {
        sentinel = await api.request('screen');
        if (released) {
          void sentinel.release();
          sentinel = null;
        }
      } catch {
        // The lock is a nicety; losing it must never break the app.
      }
    };

    // The lock is dropped whenever the tab is hidden, so re-acquire on return.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void acquire();
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      released = true;
      document.removeEventListener('visibilitychange', onVisibility);
      void sentinel?.release();
    };
  }, [active]);
}
