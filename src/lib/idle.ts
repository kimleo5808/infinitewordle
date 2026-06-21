// Run work when the browser is idle, with a timer fallback for Safari (which
// still lacks requestIdleCallback). Used to warm large word lists after the
// game mounts so the first guess doesn't pay the download cost.

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Schedule `cb` to run once the main thread is idle. Returns a cancel function
 * that is safe to call from a React effect cleanup (e.g. if the component
 * unmounts before the idle slot fires).
 */
export function onIdle(cb: () => void, timeout = 2000): () => void {
  if (typeof window === 'undefined') return () => {};
  const w = window as IdleWindow;
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 200);
  return () => window.clearTimeout(id);
}
