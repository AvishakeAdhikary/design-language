// scope.js: one owner for everything a view, scene or component allocates, released together.
// Memory leaks in long-running pages come from things nobody releases: listeners on window,
// timers, observers, ticker subscriptions, object URLs, workers, GPU buffers, ImageBitmaps.
// Register each one with the scope that owns it; close() releases all of them in reverse
// order, exactly once. Dependency-free; copy into a site.
//
//   const s = scope();
//   s.on(window, "resize", layout);                  // removed by close()
//   s.defer(subscribe(tick));                        // ticker unsubscribe
//   s.observe(new IntersectionObserver(cb)).observe(el);
//   const url = s.objectURL(blob);                   // revoked by close()
//   s.worker(new Worker(new URL("./sim.js", import.meta.url), { type: "module" }));
//   s.dispose(geometry); s.dispose(texture);         // three.js .dispose(), ImageBitmap .close()
//   await runTasks(tasks, { signal: s.signal });     // aborted by close()
//   // Vue: onBeforeUnmount(() => s.close()); React: useEffect(() => () => s.close(), []);
//
// close() throws an AggregateError if any cleanup threw, after running all of them.

/**
 * @typedef {object} Scope
 * @property {AbortSignal} signal Aborted on close(): pass it to fetch, runTasks, listeners.
 * @property {boolean} closed
 * @property {<F extends () => void>(fn: F) => F} defer Run fn on close (at once if already closed).
 * @property {(target: EventTarget, type: string, fn: EventListenerOrEventListenerObject, opts?: AddEventListenerOptions) => void} on
 * @property {(fn: () => void, ms: number) => ReturnType<typeof setTimeout>} timeout
 * @property {(fn: () => void, ms: number) => ReturnType<typeof setInterval>} interval
 * @property {<O extends { disconnect(): void }>(observer: O) => O} observe
 * @property {(blob: Blob) => string} objectURL
 * @property {<W extends { terminate(): void }>(worker: W) => W} worker
 * @property {<T extends { dispose?: () => void, close?: () => void, destroy?: () => void }>(res: T) => T} dispose
 * @property {() => Scope} child A nested scope, closed with this one (or earlier on its own).
 * @property {() => void} close
 */

/** @returns {Scope} */
export function scope() {
  const ac = new AbortController();
  /** @type {(() => void)[]} */
  let cleanups = [];
  let closed = false;

  /** @type {Scope} */
  const s = {
    signal: ac.signal,
    get closed() {
      return closed;
    },
    defer(fn) {
      if (closed) fn();
      else cleanups.push(fn);
      return fn;
    },
    on(target, type, fn, opts) {
      if (closed) return;
      target.addEventListener(type, fn, { ...opts, signal: ac.signal });
    },
    timeout(fn, ms) {
      const id = setTimeout(fn, ms);
      s.defer(() => clearTimeout(id));
      return id;
    },
    interval(fn, ms) {
      const id = setInterval(fn, ms);
      s.defer(() => clearInterval(id));
      return id;
    },
    observe(observer) {
      s.defer(() => observer.disconnect());
      return observer;
    },
    objectURL(blob) {
      const url = URL.createObjectURL(blob);
      s.defer(() => URL.revokeObjectURL(url));
      return url;
    },
    worker(w) {
      s.defer(() => w.terminate());
      return w;
    },
    dispose(res) {
      const release = [res?.dispose, res?.close, res?.destroy].find((f) => typeof f === "function");
      if (!release) throw new TypeError("dispose(): resource has no dispose(), close() or destroy()");
      s.defer(() => release.call(res));
      return res;
    },
    child() {
      const c = scope();
      const release = s.defer(() => c.close());
      // A child closed first unregisters itself, so long-lived parents don't accumulate it.
      c.defer(() => {
        cleanups = cleanups.filter((f) => f !== release);
      });
      return c;
    },
    close() {
      if (closed) return;
      closed = true;
      ac.abort(new DOMException("Scope closed", "AbortError"));
      const errors = [];
      const list = cleanups;
      cleanups = [];
      for (let i = list.length - 1; i >= 0; i--) {
        try {
          list[i]();
        } catch (e) {
          errors.push(e);
        }
      }
      if (errors.length) throw new AggregateError(errors, `scope.close(): ${errors.length} cleanup(s) failed`);
    },
  };
  return s;
}
