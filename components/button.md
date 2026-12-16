# Button

- Shape: `rounded-full`, `h-10 px-5` (sizes xs 28, sm 32, default 40, lg 48; icon squares).
- Primary: `--primary` (= `--signal`) fill, `--primary-foreground` text, inset 1px white/12% ring
  and a `--signal-glow` drop shadow that grows on hover.
- Outline: 1px `--border-strong`, hover tints the border and fill with the signal at low alpha.
- Glass: translucent `--background` + blur, hover border `--signal`.
- Ghost: `--muted-foreground`, hover white/6% fill. Link: signal text, underline on hover.
- Press: `scale(0.98)`; transitions only colors, shadow and transform (200 ms).
- Focus: `focus-visible:ring-[3px] ring-ring/50` plus the global outline rule.
- Cursor: `--cur-lock`. Disabled: 50% opacity, no pointer events.
- Every button plays a sound through the site's delegated click sounds where a site has audio.
