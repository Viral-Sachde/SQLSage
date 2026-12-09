# SQLsage design system

Derived from three reference screenshots. Principle: **flat, square, loud colour, quiet type.** Tokens live in `app/globals.css`; pattern tiles in `components/patterns.ts`.

## Logo
A pixel "S" on an ink square, drawn from the same squares as everything else (`components/Logo.tsx`, `public/icon.svg`). Its five rows run pink → orange → yellow → green → blue: a database going from critical to healthy. Wordmark: **SQL** bold + sage regular, tight tracking. On ink backgrounds the tile gets a 2px white keyline.

## Responsive rules
QA-checked at 320, 360, 375, 390, 414, 430, 600, 768, 820, 1024, 1280 and 1440px with every demo state open. Rules that keep it clean: every grid track is `minmax(0, 1fr)`; code wraps below 640px; long identifiers ellipsize; segmented controls never wrap; the agent map widens its nodes below 480px.

## Colour
| Token | Hex | Use |
| --- | --- | --- |
| `--ink` | #131313 | Title bars, code, grounds of every pattern, primary buttons |
| `--paper` | #FFFFFF | Panels, captions, page |
| `--pink` | #FF63A5 | Hero accent, "mapped / trained" state, slider thumb, full-bleed section ground |
| `--blue` | #038CFF | Stage grounds, selection, verified relationships |
| `--cyan` | #00C2FF | Companion to blue, avatars |
| `--orange` | #FF8F14 | "Processing", sequential scan, inferred relationships |
| `--green` | #22D17B | Healthy / "done" state, audit section ground, plan-added findings |
| `--yellow` | #FFD21F | Warnings, "next up" callouts, ticker text |
| `--teal` / `--coral` | #0DB5B0 / #FF8A65 | Diamond pattern only |
| `--gray` / `--dim` / `--line` | #4A4A4A / #8A8A8A / #E0E0E0 | Body copy / meta / 2px borders |

Rules: colour comes from pattern and state, never gradients or shadows with blur. Maximum two accent colours per stage.

## Type
- **Sans**: Inter Tight. Headings weight 400 to 600, tracking `-0.04em` to `-0.06em`, line-height 0.9 to 1. Hero is light (400), section names are heavy (600).
- **Mono**: IBM Plex Mono, UPPERCASE for labels, status words, title bars and fine print.
- Scale: hero `clamp(48, 8.4vw, 112)`, section name `clamp(56, 8vw, 104)`, caption `clamp(20, 2.2vw, 30)` gray weight 500, body 16 to 17.

## Shape and space
- Radius 0, no exceptions. No circles anywhere: avatars, dots, status markers and pattern swatches are all square.
- 2px `--line` border on white panels, 2px `--ink` on active ones. Offset hard shadow (`10px 10px 0`) on windows, no blur.
- Spacing: 4 / 8 / 16 / 24 / 40 / 72 / 120. Max content width 1200.

## Header and footer
- **Header**: mono ticker strip above a ruled bar. Numbered tabs (01 Ask, 02 Map, 03 Audit, 04 Scale) each flood a different accent on hover. Pink CTA.
- **Footer**: six-colour stripe, a `SELECT * FROM sqlsage.promises;` result table, then the wordmark as seven colour tiles that lift on hover.

## Signature components
- **Card**: pattern *stage* on top, 2px ink rule, white *caption* beneath: big name left, gray one-sentence description right.
- **Window**: black mono title bar over white body (`LIVE CHAT`, `DATA SOURCES` in the references). Holds every interactive demo.
- **Row**: checkbox, status bar, mono status (`QUEUED` gray, `PROCESSING` orange, `MAPPED` pink), meta.
- **Agent map** (hero): the SQLsage agent as a framed square, wired to square database nodes with orthogonal lines; square packets flow along them.
- **Pattern swatch**: a full-width pattern band on top of a tile. Never cropped to a circle.
- **Patterns**: nested-square checkerboard (`checker(a, b)`) and outlined diamonds (`diamonds(a, b)`), generated as SVG data URIs.
- **Buttons**: square, 2px ink border. Primary is ink, hover turns pink with a hard offset shadow. Secondary is outline.

## Voice
Short, concrete, second person. State what it does and what it will not do. No "supercharge", no "seamless". Label guesses as guesses.

## Motion
Short state transitions only (pulse on "processing", bar widths, packets on the agent map, ticker). All motion is disabled under `prefers-reduced-motion`.

## Pages
Shared chrome (ticker, header, footer) lives in `app/layout.tsx`; every sub-page opens with `PageHero` (copy left, square collage with the page number right).

| Page | Signature components |
| --- | --- |
| `/` | Agent map, Audit, Optimize, Scale, Ask demos |
| `/features` | Check matrix (30 checks as a periodic table, filter by category), audit pipeline stepper, bento of six capabilities with mini visuals, CLI/SDK/Web tabs |
| `/about` | Origin story as a `git log` with rail and expandable commits, six principles that flip into SQL constraints, five-layer architecture stack |
| `/security` | "Six walls" defence bars that rise by layer, egress policy simulator (hosted vs local model), "try to break it" statement guard |
| `/contact` | Ticket composer with live ticket preview that opens a prefilled GitHub issue, channel cards, FAQ accordion |
