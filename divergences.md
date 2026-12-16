# Recorded divergences

A site may differ from the authority only when the difference serves its purpose, and it is
written down here. Anything not listed follows the language.

| Site | Divergence | Why |
|---|---|---|
| steam-profile-enhancer | Mono-only type; `rounded-md` buttons with glow; `// title` HUD panels; 22px dot grid; Steam markup isolated under `.steam-text` | A dense tool UI; Steam's own formatting must not leak into the shell |
| steam-profile-enhancer | Reads raw `prefers-reduced-motion` | Existing behavior; the repo takes dependency-only changes. Do not copy this pattern |
| blog | A light theme derived from the same signal, alongside dark; reading layout and prose styles | Long-form reading |
| OS-Portfolio | Desktop-OS metaphor, a user-selectable accent picker (signal red is the default), light mode | The concept is an operating system |
| 3D-Portfolio | A game display face and game HUD | The concept is a game world |
| Neural-Nexus-Studios | The studio logo keeps its own `#FF5252` accent | It is the studio's mark, not Avishake's |
| Print (CVs, résumé) | Light paper, hex values, `--signal-solid` for accents | Print on white |
