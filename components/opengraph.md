# Social cards (Open Graph)

Every website in the ecosystem has a social card: the image and text that a shared link shows
in LinkedIn, X, Facebook, Slack, Discord, WhatsApp and iMessage. Cards are made from SVG in the
design language and published as PNG, because link previews do not accept SVG.

## Two ways to make one

| Site | How | Where |
|---|---|---|
| Next.js sites with per-page cards (portfolio, blog, steam-profile-enhancer) | `opengraph-image.tsx` with `ImageResponse`. Next renders the JSX to SVG and rasterizes it at build time (`dynamic = "force-static"`). Cards can change per page, e.g. one per blog post | the site's `src/app/**/opengraph-image.tsx` |
| Every other site (one card per site) | `node scripts/og.mjs` in this repo writes the card SVG from `templates/repos.json` and renders the PNG with resvg | `.github/og.svg` (source) + the PNG path in the repo's `og.png` entry |

Both use the same card size, tokens and identity. A new site uses `scripts/og.mjs` unless it
needs per-page cards.

## `scripts/og.mjs`

```sh
npm run og                   # every repo with an `og` entry, cloned next to design-language
node scripts/og.mjs --only OS-Portfolio
node scripts/og.mjs --check  # part of npm run check
```

- **The spec is the banner's.** The text comes from the repo's entry in
  [`templates/repos.json`](../templates/repos.json) (`kind`, `title`, `tagline`, `tags`,
  `url`), plus `"og": { "png": "public/og.png" }`, which says where the site serves the PNG.
  Nothing is typed twice, and nothing new is claimed.
- **Anatomy (1200 × 630):**
  - the `// kind` HUD label;
  - the `~/name_` title in JetBrains Mono, up to 88 px;
  - the tagline in Inter at 32 px, up to 3 lines;
  - tag chips and the address in Geist Mono;
  - the repo's node graph at the top right;
  - the grid, signal glow, scanlines, vignette and hairline from the banner.
  It is static: link previews show one frame.
- **Glyphs are outlined** (fontkit), so the SVG renders the same everywhere and resvg needs no
  fonts. Colors come from `tokens/tokens.hex.css`.
- **Checked:** the SVG must equal its spec byte for byte, and the PNG stores the SVG's
  sha256 in a `tEXt` chunk, so `--check` knows the PNG was rendered from the current SVG.

## Tags every page carries

```html
<meta property="og:type" content="website" />
<meta property="og:title" content="…" />          <!-- the page title -->
<meta property="og:description" content="…" />    <!-- the meta description -->
<meta property="og:url" content="https://avishakeadhikary.github.io/<repo>/" />
<meta property="og:image" content="https://avishakeadhikary.github.io/<repo>/og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="…" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="…" />
<meta name="twitter:description" content="…" />
<meta name="twitter:image" content="https://avishakeadhikary.github.io/<repo>/og.png" />
```

- The image URL must be absolute, because crawlers do not resolve relative URLs. Next.js does
  this from `metadataBase`, which keeps the base path; static sites write it out in full.
- Don't put `og:url` in a shared Next layout: every page would inherit the home URL. Leave it
  out, or set it per page.
- **Next static export writes `opengraph-image` with no extension**, and GitHub Pages serves it
  as `application/octet-stream`, which some previewers refuse. `templates/scripts/fix-export-og.mjs`
  runs after `next build`: it renames each card to `.png` / `.jpg` by its bytes and rewrites
  every reference. A page that sets its own `openGraph` replaces the parent's, images included,
  so pass the parent's images through (`generateMetadata(…, parent)`).
- Ship the PNG with the site. For a site that deploys selected files, add it to the
  workflow's copy list (3D-Portfolio, design-language).

## Test

`templates/tests/og.mjs` (copied into every website repo) provides
`checkSocialCard(request, route, { site })`. A page passes when:

- `og:title`, `og:description` and an absolute `og:image` on the site's address are present;
- `twitter:card` is `summary_large_image`;
- the image, fetched from the local server, is served as `image/png` or `image/jpeg` and is
  a 1200 × 630 PNG or JPEG.

Sites with many routes run it on every exported route (`routes.mjs`).
