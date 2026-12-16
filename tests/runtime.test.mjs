import assert from "node:assert/strict";
import { test } from "node:test";
import { HttpError, bytes, font, image, module, runTasks } from "../recipes/shared/loader.js";
import { scope } from "../recipes/shared/scope.js";

/** A fetch that streams `body` in `parts` chunks, with the given headers and status. */
function fakeFetch(map) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push(url);
    const spec = typeof map[url] === "function" ? map[url](calls.filter((u) => u === url).length) : map[url];
    if (!spec) return new Response(null, { status: 404 });
    if (spec.throw) throw spec.throw;
    const data = new TextEncoder().encode(spec.body ?? "");
    const parts = spec.parts ?? 4;
    const step = Math.ceil(data.length / parts) || 1;
    let at = 0;
    const stream = new ReadableStream({
      pull(c) {
        if (init?.signal?.aborted) return c.error(init.signal.reason);
        if (at >= data.length) return c.close();
        c.enqueue(data.slice(at, at + step));
        at += step;
      },
    });
    return new Response(stream, { status: spec.status ?? 200, headers: spec.headers ?? { "content-length": String(data.length) } });
  };
  return { impl, calls };
}

test("progress follows the bytes actually received and never goes backwards", async () => {
  const { impl } = fakeFetch({ "/a.bin": { body: "x".repeat(1000), parts: 5 }, "/b.json": { body: '{"ok":true}' } });
  const seen = [];
  const { results, failures } = await runTasks([bytes("/a.bin", { fetchImpl: impl, size: 1000 }), bytes("/b.json", { fetchImpl: impl, as: "json" })], {
    onProgress: (p) => seen.push(p.ratio),
    concurrency: 1,
  });
  assert.equal(failures.length, 0);
  assert.equal(results[0].byteLength, 1000);
  assert.deepEqual(results[1], { ok: true });
  assert.equal(seen[0], 0);
  assert.equal(seen.at(-1), 1);
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i] >= seen[i - 1], "monotonic");
  // Weighted by size: the 1000-byte file is 1000/1001 of the bar, reported in five real steps.
  assert.ok(seen.filter((r) => r > 0 && r < 1).length >= 4, "intermediate byte progress was reported");
});

test("a compressed response without a manifest size holds below 100 % until it really ends", async () => {
  const { impl } = fakeFetch({ "/c.js": { body: "y".repeat(400), parts: 4, headers: { "content-length": "100", "content-encoding": "gzip" } } });
  const seen = [];
  await runTasks([bytes("/c.js", { fetchImpl: impl })], { onProgress: (p) => seen.push(p.ratio) });
  const first100 = seen.indexOf(1);
  assert.ok(seen.slice(0, first100).includes(0.99), "the stream held at 99 % before it ended");
  assert.ok(seen.slice(0, first100).every((r) => r <= 0.99), "no chunk report reaches 100 %");
  assert.equal(seen.at(-1), 1);
});

test("optional failures are reported, not hidden; required failures reject", async () => {
  let n = 0;
  const { impl, calls } = fakeFetch({ "/flaky": () => (++n < 2 ? { status: 503 } : { body: "ok" }) });
  const { results, failures } = await runTasks([bytes("/flaky", { fetchImpl: impl, as: "text" }), bytes("/missing", { fetchImpl: impl, label: "missing" })]);
  assert.equal(results[0], "ok", "a 503 is retried");
  assert.equal(calls.filter((u) => u === "/missing").length, 1, "a 404 is not retried");
  assert.equal(failures.length, 1);
  assert.equal(failures[0].label, "missing");
  assert.ok(failures[0].error instanceof HttpError);
  await assert.rejects(runTasks([bytes("/missing", { fetchImpl: impl, required: true })]), AggregateError);
});

test("aborting stops the run", async () => {
  const ac = new AbortController();
  const slow = { label: "slow", weight: 1, required: false, run: (_r, signal) => new Promise((_, rej) => signal.addEventListener("abort", () => rej(signal.reason))) };
  const p = runTasks([slow], { signal: ac.signal });
  ac.abort(new Error("left the page"));
  await assert.rejects(p, /left the page/);
});

test("images are downloaded then decoded; fonts must really match; modules evaluate", async () => {
  const { impl } = fakeFetch({ "/p.webp": { body: "img" } });
  const made = [];
  const makeImage = () => {
    const img = { src: "", decoded: false, decode: async () => void (img.decoded = true) };
    made.push(img);
    return img;
  };
  const fonts = { load: async (spec) => (spec.includes('"Known"') ? [{ family: "Known" }] : []) };
  const { results, failures } = await runTasks([
    image("/p.webp", { fetchImpl: impl, makeImage }),
    font("Known", { fonts }),
    font("Missing", { fonts }),
    module(async () => ({ default: 42 }), { label: "app" }),
  ]);
  assert.equal(made[0].src, "/p.webp");
  assert.equal(made[0].decoded, true);
  assert.equal(results[1].length, 1);
  assert.deepEqual(results[3], { default: 42 });
  assert.equal(failures.length, 1);
  assert.match(String(failures[0].error), /Missing/);
});

test("scope releases everything once, in reverse order, and aborts its signal", () => {
  const s = scope();
  const order = [];
  const target = new EventTarget();
  let hits = 0;
  s.on(target, "ping", () => hits++);
  s.defer(() => order.push("first"));
  const disposed = s.dispose({ dispose: () => order.push("geometry") });
  s.dispose({ close: () => order.push("bitmap") });
  s.worker({ terminate: () => order.push("worker") });
  s.observe({ disconnect: () => order.push("observer") });
  let fired = false;
  s.timeout(() => (fired = true), 0);
  const c = s.child();
  c.defer(() => order.push("child"));
  target.dispatchEvent(new Event("ping"));
  s.close();
  s.close();
  target.dispatchEvent(new Event("ping"));
  assert.equal(hits, 1, "the listener is removed");
  assert.ok(s.signal.aborted);
  assert.deepEqual(order, ["child", "observer", "worker", "bitmap", "geometry", "first"]);
  assert.ok(disposed);
  return new Promise((r) => setTimeout(() => (assert.equal(fired, false, "the timer is cleared"), r()), 5));
});

test("scope: cleanups after close run at once, failures are collected, closed children unregister", () => {
  const s = scope();
  const c = s.child();
  c.close();
  let ran = false;
  s.defer(() => {
    throw new Error("boom");
  });
  s.defer(() => (ran = true));
  assert.throws(() => s.close(), AggregateError);
  assert.ok(ran, "a failing cleanup does not stop the others");
  let late = false;
  s.defer(() => (late = true));
  assert.ok(late);
  assert.throws(() => scope().dispose({}), TypeError, "rejected when registered, not at close");
});

test("og cards: deterministic SVG, PNG rendered from it, and the gallery points at it", async () => {
  const fs = await import("node:fs");
  const { renderOg, pngInfo, W, H } = await import("../scripts/og.mjs");
  const { metaTags, imageSize } = await import("../templates/tests/og.mjs");
  const spec = { repo: "x", kind: "test", tagline: "A tagline that is long enough to wrap onto a second line of the card at thirty-two pixels.", tags: ["One", "Two"], url: "example.org/x" };
  assert.equal(renderOg(spec), renderOg(spec));
  assert.throws(() => renderOg({ ...spec, tags: Array.from({ length: 30 }, (_, i) => `tag number ${i}`) }), /do not fit/);
  const png = fs.readFileSync(new URL("../og.png", import.meta.url));
  const info = pngInfo(png);
  assert.equal(info.width, W);
  assert.equal(info.height, H);
  assert.deepEqual(imageSize(png), { type: "png", width: 1200, height: 630 });
  const tags = metaTags(fs.readFileSync(new URL("../index.html", import.meta.url), "utf8"));
  assert.equal(tags["og:image"], "https://avishakeadhikary.github.io/design-language/og.png");
  assert.equal(tags["twitter:card"], "summary_large_image");
});
