# Vue 3 + Vite

1. `import "./tokens.css"` (copy of `tokens/tokens.css`) in `main.js`; map component styles to
   the variables (`var(--signal)`, `var(--card)`, `var(--border)`), not to new hex values.
2. Fonts: `@fontsource-variable/jetbrains-mono`, `@fontsource-variable/inter`, `geist` mono —
   import the CSS in `main.js`; set `font-family: var(--font-display)` etc. in a base stylesheet
   (define `--font-display`, `--font-sans`, `--font-hud` yourself; the Tailwind theme file is
   not used here).
3. Settings before paint: put `settingsScript("my-site-settings")`'s output inline in
   `index.html`'s `<head>` (generate it once with `node -e` and paste, or inject with a tiny
   Vite `transformIndexHtml` plugin).
4. Runtime: copy `shared/ticker.js`, `shared/quality.js`, `shared/settings.js`,
   `shared/motion.js` and `shared/motion.css`; use `subscribe()` for every animation and
   `motionReduced()` for every motion gate. Call `effects(el)` after a view mounts (and its
   cleanup on unmount).
5. Keep the site's own metaphor (OS-Portfolio keeps its accent picker, with signal red as the
   default accent).
