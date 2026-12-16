# Next.js + Tailwind CSS 4

1. Copy `tokens/tokens.css` and `tokens/tailwind4-theme.css` into `src/app/` and import them:

   ```css
   /* src/app/globals.css */
   @import "tailwindcss";
   @import "./tokens.css";
   @import "./tailwind4-theme.css";
   @import "./reveal.css"; /* from recipes/shared */
   ```

2. Fonts, self-hosted, exposing the variables the theme expects:

   ```tsx
   import { JetBrains_Mono, Inter } from "next/font/google"; // or next/font/local + @fontsource-variable
   const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });
   const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
   // <html className={`${mono.variable} ${sans.variable}`}> ; Geist Mono → --font-geist-mono
   ```

   Prefer `next/font/local` with `@fontsource-variable` files so builds never call a font CDN.

3. Settings before paint (motion, theme, CRT, cursor) in the root layout's `<head>`:

   ```tsx
   import { settingsScript } from "@/lib/settings"; // copy of recipes/shared/settings.js
   <script dangerouslySetInnerHTML={{ __html: settingsScript("my-site-settings") }} />
   ```

   Add `suppressHydrationWarning` on `<html>`: the script sets data attributes before React.

4. Copy `shared/ticker.js`, `shared/quality.js`, `shared/reveal.js` into `src/lib/` (rename to
   `.ts` and add types if the repo is TypeScript). Call `reveal()` from one client island.

5. Static export to GitHub Pages: `output: "export"`, `basePath` for sub-path sites,
   `trailingSlash: true`. On Windows, `templates/scripts/fix-export-segments.mjs` after
   `next build`.

6. Tests: Playwright with the zero-console fixture and `templates/tests/lowspec.mjs`
   (see conventions/testing.md).
