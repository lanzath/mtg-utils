/** Short buzz on supported devices; a no-op everywhere else. */
export function buzz(duration = 8): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(duration);
  }
}
