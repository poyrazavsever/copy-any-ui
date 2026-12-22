# 01: Ceramics studio

Run on 2026-12-22 with Claude Opus 5.6 for both arms, `drapeui` 0.1.2 from npm. One run per arm, so
small differences are noise. In every picture, A (with drapeui) is on the left and B on the right; the
phone picture shows the A/B pair twice.

![Home](home.jpg)
![Classes](classes.jpg)
![Shop, dark](shop-dark.jpg)
![Phone](phone.jpg)

## Numbers

| | A, with drapeui | B, without |
| --- | --- | --- |
| Time to deliver | 24 min 18 s | 26 min 0 s |
| Tokens | 287,464 | 185,956 |
| Production build | passes | passes |
| axe violations (5 pages, 2 sizes, 2 modes) | 0 | 0 |
| Pages wider than the phone screen | 0 | 0 |
| Controls under 40px | 0 | 0 |
| Console errors | 0 | 0 |
| Script per page, compressed | 191 to 201 KB | 208 to 227 KB |
| Filter, booking with errors, basket after reload, theme switch | work | work |

## Reading

**No win for drapeui here.** Both sites are polished and the measured quality is the same, but the owner
prefers B. A
used 55% more tokens.

- Both agents picked the same heading and body fonts (Averia Serif Libre, Hanken Grotesk), the same
  main idea (the glaze line is the tide line) and close palettes. drapeui did not move the design away
  from what the model does by default.
- A read the gallery's rules, then wrote its own `DESIGN.md`, because the brief asks for something that
  belongs to nobody else. The gallery had no visible effect.
- A is calmer and more consistent. Its week of classes on a tide chart is the strongest single idea in
  either build.
- B is richer: more varied glazes and patterns, more colour between sections, a class walk-through
  that responds to the visitor, a kiln curve that draws on scroll, pots that turn.

Defects seen in the finished sites:

- **A:** on Classes, the columns jump 42px on rows whose link reads "Later dates".
- **A:** the outlined "Book" links have no visible border. `buttonVariants()` without `cn()` keeps both
  `border-transparent` and `border-border`, and the transparent one wins.
- **B:** arrow keys move focus in the filters but do not select; Space does.

## Owner's verdict

**B looks better.** The pots you can turn, and the range of glazes, make it the more memorable site.

## Why A came out plainer

A read three drapeui skills, the brief, the component and navigation references and one gallery design
(`lodge`) before writing its design. What that text says, set against what A built:

- **It mostly limits.** "One hero effect" and "up to two quiet ones" per screen, "motion is seasoning",
  calm distances of 4 to 8px, no 3D blobs. Nothing asks for something to touch, turn or play with.
- **It thinks in software products.** The signature ideas are big type, a product frame, a colour
  field, a gradient and a button detail. None is "make the thing being sold interactive". The page types
  have no local studio or shop with classes.
- **It gives a theme, not a picture.** drapeui covers colours, type, radius and small motion. The pots,
  which carry both sites, were drawn by the agents alone.

This fits the evidence but one run cannot prove it: B may also have had the luckier draw.

## What drapeui should fix

Reported by agent A and confirmed in the code or by running the command:

1. `ink-dark`, `surface-soft-dark` and similar names are ignored without a warning, although our own
   `skills/drapeui/references/design-md.md` tells people to write `ink-dark`.
2. The motion reading counts "never bounce" as a vote for bounce.
3. Button rules only reach `[data-slot="button"]`, so links styled with `buttonVariants()` miss the
   shape and size. The docs do not say so. This led to A's borderless links.
4. `drapeui lint` prints 17 warnings on a valid file and none about the ignored name in item 1.
5. `llms.txt` says the package is not on npm yet; the npm README says 50 designs.

Reported, not checked: input borders under 3:1, and the `drape-enter` utility sharing its name with
the Enter recipe's class.

## Limits

- One run per arm, and the judgement on looks is one reviewer's who knew which site was which.
- Both agents started inside a drapeui session, so they could see the name of its folder. They were
  told not to open it.
- Automated checks cover contrast and structure, not a real screen reader or a real phone.
