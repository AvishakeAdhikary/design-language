# Shape, space and texture

- Radius: `--radius` = 0.75rem; scale 6 / 9 / 12 / 16 / 20 px (`rounded-sm` … `rounded-2xl` in
  the Tailwind theme). Buttons are pills (`rounded-full`); panels use `--radius`.
- Panels: `.panel` = `--card` + 1px `--border` + `--radius`. `.panel-outline` for interactive
  outlines (`--border-strong`).
- Spacing: Tailwind's 4px scale; sections breathe (≥ 6rem between major sections on desktop).
- Header: fixed, `h-14`, blurred translucent background, hairline bottom border.
- Grid texture: `bg-grid` — 1px lines at 4% white, 48px pitch. One per page, behind content.
- Spotlight: `.spotlight` cards light a 380px radial `--signal-faint` under the pointer
  (`--x`/`--y` set by a pointer listener; compositor-only).
- CRT layer (optional, a setting): two static fixed layers (scanlines + vignette), composited
  once; never animated.
- Glow: `glow` text-shadow for a few key words; never on body text.
