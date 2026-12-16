// The gallery's wiring: only recipes/shared modules, used the way a site would use them.
import { effects, pauseOffscreen, prepareDraw, prepareStream, routeTransition } from "../recipes/shared/motion.js";
import { readSettings, useKey, writeSettings } from "../recipes/shared/settings.js";
import { fps, subscribe } from "../recipes/shared/ticker.js";

useKey("design-language-settings");

// Swatches straight from the token variables (names only; values are read live).
const SWATCHES = ["--background", "--background-elevated", "--card", "--muted", "--foreground", "--muted-foreground", "--border-strong", "--signal", "--signal-soft", "--signal-pale", "--signal-deep", "--success", "--warning", "--destructive"];
const sw = document.getElementById("swatches");
SWATCHES.forEach((v, i) => {
  const d = document.createElement("div");
  d.className = "swatch";
  d.setAttribute("data-reveal", "");
  d.style.setProperty("--i", String(i % 7));
  const chip = document.createElement("span");
  chip.className = "chip-color";
  chip.style.background = `var(${v})`;
  const name = document.createElement("code");
  name.textContent = v;
  d.append(chip, name);
  sw.append(d);
});

prepareStream(document.getElementById("hero-title"), { speed: 46 });
prepareStream(document.getElementById("hero-lead"), { speed: 14, offset: 600 });
prepareStream(document.getElementById("stream"), { speed: 40 });
prepareDraw(document.getElementById("draw"), "path:not(:first-child)", 0.35);

const ticker = document.getElementById("ticker");
const words = ["tokens", "panel", "hud", "signal", "reveal", "stream", "diffuse", "draw", "ticker", "quality", "settings"];
ticker.textContent = `${[...words, ...words].join("  ·  ")}  ·  `;

let stop = effects();

// Replays: clear the played state and run the primitive again.
document.querySelectorAll("[data-replay]").forEach((b) =>
  b.addEventListener("click", () => {
    const root = document.getElementById(b.dataset.replay);
    const targets = root.hasAttribute("data-stream") || root.hasAttribute("data-diffuse") ? [root] : [...root.querySelectorAll("[data-drawable]")];
    for (const t of targets) {
      t.removeAttribute("data-play");
      void t.getBoundingClientRect(); // restart the CSS animation
      t.setAttribute("data-play", "");
    }
  }),
);

let view = 1;
document.getElementById("vt-btn").addEventListener("click", () =>
  routeTransition(() => {
    view = (view % 9) + 1;
    document.getElementById("vt-text").textContent = `view 0${view}`;
  }),
);

pauseOffscreen(document.getElementById("loops"));

// One loop for the orbiter and the fps readout, by delta time.
const orbiter = document.getElementById("orbiter");
const fpsEl = document.getElementById("fps");
let angle = 0;
let shown = 0;
subscribe((dt) => {
  angle = (angle + dt * 1.6) % (Math.PI * 2);
  orbiter.style.transform = `translate(${Math.cos(angle) * 42}px, ${Math.sin(angle) * 42}px)`;
  shown += dt;
  if (shown > 0.5) {
    shown = 0;
    fpsEl.textContent = `${Math.round(fps())} fps`;
  }
});

// Toast.
document.getElementById("toast-btn").addEventListener("click", () => {
  const t = document.createElement("div");
  t.className = "toast panel toast-glow";
  t.innerHTML = '<p class="hud">// toast</p><p>Saved. Motion is a feedback channel too.</p>';
  document.getElementById("toasts").append(t);
  setTimeout(() => t.remove(), 3200);
});

// Spotlight panels follow the pointer.
document.querySelectorAll(".spotlight").forEach((p) =>
  p.addEventListener("pointermove", (e) => {
    const r = p.getBoundingClientRect();
    p.style.setProperty("--mx", `${e.clientX - r.left}px`);
    p.style.setProperty("--my", `${e.clientY - r.top}px`);
  }),
);

// Settings: the same keys every site uses.
const s = readSettings();
const motion = document.getElementById("motion-setting");
const crt = document.getElementById("crt");
motion.value = s.motion;
crt.checked = s.crt;
motion.addEventListener("change", () => {
  writeSettings({ motion: motion.value });
  document.documentElement.classList.toggle("js", document.documentElement.dataset.motion !== "reduced");
  stop();
  stop = effects();
});
crt.addEventListener("change", () => writeSettings({ crt: crt.checked }));
