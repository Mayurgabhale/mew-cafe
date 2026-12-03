# Photography — shot list

Every image slot on the site shows an art-directed tonal placeholder (labelled
with the file name it expects) until you drop a real photo at that path.
No code changes needed: the file name is the contract.

**Direction:** a cozy Seoul neighbourhood café — exposed wooden beams, Edison
bulbs, woven rattan pendants, brick and hand-plastered walls, hanging ivy and
potted flowers, long wooden tables with linen runners, a memo pillar of sticky
notes, a cubby shelf of mismatched cups, one soft neon sign. Shoot in natural
daylight with the bulbs on; warm, bright, lived-in — not dark or moody.
Export as JPG, sRGB, long edge 2000–2400px; Next.js handles AVIF/WebP + resizing.

| Path | Ratio | Subject |
|---|---|---|
| `hero-still.jpg` | 16:9 (wide) | Optional static hero for phones / low-power devices (a photo, or a screenshot of the 3D hero scene). |
| `story/interior-window.jpg` | 4:5 | Morning light across the stone counter / window. |
| `story/pour-detail.jpg` | 3:4 | Close-up milk pour into a ceramic cup. |
| `story/founder-hands.jpg` | 4:5 | Hands around a warm cup. |
| `drinks/<slug>.jpg` | 4:5 | One per menu item — slugs are in `src/data/menu.ts` (e.g. `mew-cloud-latte.jpg`, `mew-matcha-cloud.jpg`, `strawberry-matcha.jpg`, `injeolmi-latte.jpg`). |
| `gallery/window-seat.jpg`, `rattan-lamps.jpg`, `memo-pillar.jpg`, `cup-shelf.jpg`, `edison-bulbs.jpg`, `linen-table.jpg`, `ivy-entrance.jpg`, `neon-sign.jpg`, `open-sign.jpg` | mixed | Nine atmosphere shots (see `src/components/sections/Gallery.tsx`). |
| `instagram/ig-1.jpg` … `ig-6.jpg` | 1:1 | Square feed-style crops. |

Also replace `/public/og.jpg` (1200×630) with a hero photograph for social sharing.
