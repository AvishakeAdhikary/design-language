# SEO

- Per-page `<title>`, description, canonical URL, `sitemap.xml`, `robots.txt`.
- A social card on every page: Open Graph + Twitter tags and a 1200 × 630 PNG made from SVG
  ([components/opengraph.md](../components/opengraph.md)), checked by `templates/tests/og.mjs`.
- JSON-LD: `Person` (portfolio), `Organization` (studio), `BlogPosting` (blog), built from the
  knowledge export, never retyped.
- One origin: `robots.txt`, `/llms.txt` and `/.well-known/` at the root belong to the portfolio
  and cover every sub-path site. AI-training crawlers are kept away from image files only.
- Real 404 pages; no soft 404s.
