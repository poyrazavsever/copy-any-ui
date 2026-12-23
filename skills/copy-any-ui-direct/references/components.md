# Components

copy-any-ui already sets each component's colours, radius, height, padding, shadow and border from the design. This file is about the next step: **treatments**, the small decisions that give components character. Apply them with Tailwind classes on the project's own shadcn components, through the theme's variables, so a later `copy-any-ui apply` still retunes them.

## How far to go

Go only as far as the request needs, in this order:

1. **Tokens.** Change the DESIGN.md (`components.button-primary`, `card`, `input`, `badge`) and re-apply. Affects every instance, survives updates.
2. **Variants.** Add a `variant` to the shadcn component (`buttonVariants`, a `Card` prop) for a treatment used in a few places.
3. **Wrappers.** A small component in `components/` that renders the shadcn one with extra structure (a card with a header image, a button with an icon slot).
4. **One-offs.** Classes on a single instance. Only for the hero or a signature moment.

Never fork shadcn components to change their look; tokens and variants cover it.

## Buttons

| Treatment | Character | How |
| --- | --- | --- |
| **Solid** | any | the default `bg-primary`; one per screen should be the clear primary action |
| **Pill** | friendly, playful, modern | `rounded-full`, slightly more horizontal padding |
| **Hard shadow** | playful, bold, "neo-brutalist" | 2px border in `--foreground`, an offset shadow with no blur; press moves it into the shadow |
| **Soft glow** | dark, premium-technical | a coloured shadow from `--primary` at low opacity; glow-border recipe for the main CTA |
| **Underline link** | editorial, quiet | text with an animated underline instead of a button for secondary actions |
| **Arrow** | any, lively | trailing arrow that nudges on hover (arrow-nudge recipe) |
| **Magnetic** | playful, springy | magnetic recipe on the single most important button only |

Rules: the press state always responds (`cui-press`). Icon-only buttons have a label. Two buttons side by side never share the same weight.

## Cards

| Treatment | Character | How |
| --- | --- | --- |
| **Flat with hairline** | calm, trustworthy, dense | border only, no shadow (`shadow: none`, `borderWidth: 1px` in the DESIGN.md) |
| **Floating** | warm, friendly | soft layered shadow, no border; lift on hover |
| **Outlined bold** | playful, bold | 2px border in the foreground colour, hard shadow |
| **Glass** | dark, premium | translucent surface over an ambient background, `backdrop-blur`, a 1px light inner border |
| **Spotlight** | dark, technical | spotlight recipe; only in grids |
| **Media-first** | editorial, e-commerce | image bleeds to the edges, text below, no inner padding around the image |

Rules: not every box is a card. Group related content with space and a heading first; reach for a card only when items are peers.

## Inputs

| Treatment | Character | How |
| --- | --- | --- |
| **Boxed** | any | the default; the design sets height and radius |
| **Filled** | friendly, mobile-feeling | `bg-muted`, no border until focus |
| **Underlined** | editorial, quiet | bottom border only, larger text; keep a visible focus state |
| **Large search** | tools, docs | 48–56px tall, an icon, a keyboard shortcut hint (`⌘K`) |

Rules: labels stay visible (no placeholder-only labels); errors are text, not just red borders.

## Badges

Small tags for status and categories. Calm designs: muted background, small radius. Playful designs: pills in the accent colour. Technical designs: mono face, uppercase, tracking. One accent badge per screen; status colours come from the theme (`destructive`, `chart-*`), never ad-hoc hex values.

## Tables and dense data

- Right-align numbers, use tabular figures (`tabular-nums`), and the mono face for IDs.
- Row hover is a background change only; never move rows.
- Dense designs: 36–40px rows, sticky header, zebra striping off. Airy designs: 52–56px rows.

## Navigation inside apps

- Sidebar for more than six sections; top tabs for fewer.
- The active item uses `--sidebar-primary` or a sliding indicator; don't rely on colour alone.
- Command palette (`⌘K`) for technical and dense products.

## Empty, loading and error states

These are where products show care, and where AI-generated apps show none.

- **Empty:** one sentence on what will appear here, and the action that fills it. An illustration only if the design has an illustration style.
- **Loading:** skeletons shaped like the real content for anything over 300ms; spinners only inside buttons.
- **Error:** what happened, in plain words, and what to do. Keep what the user typed.
