# 02: Meze restaurant

Run on 2026-12-22 with Claude Opus 5.6 for both arms, one run each. A read an unreleased copy of this
repo (the loosened direction rules and the four new `object` recipes) and used `drapeui` 0.1.2 from npm.
A is on the left in every picture.

![Whole page](page.jpg)
![Phone](phone.jpg)

## Numbers

| | A, with drapeui | B, without |
| --- | --- | --- |
| Time to deliver | 20 min 28 s | 13 min 20 s |
| Tokens | 258,997 | 129,697 |
| Production build | passes | passes |
| axe violations (2 sizes, 2 modes) | 0 | 0 |
| Page width on a 375px phone | **587px, broken** | 375px |
| Script, compressed | 180 KB | 243 KB |
| Slow frames while dragging the tray (over 34ms) | 0 | 0 |
| Dark mode | yes | no (not asked for) |

Tried by hand in a script on both: dragging the tray changes the dish, and adding it fills the table.
The booking forms were not tried.

## Reading

- **The same idea again.** Both open on a meze tray to turn, with nearly the same headline ("Tepsi
  geldi"), an aubergine tray, and a table that fills with what you pick. The new signature rule did not
  cause this: B found it alone.
- **A goes further.** It has two more things to play with, a topik that comes apart and the street from
  17.00 to 00.30, plus dark mode. Its page has more variety. 14 recipes are in use; in scenario 01 it
  was three.
- **B is tidier.** Its first screen is better balanced and its full menu can go on the table. In A the
  tray's slider runs off the right edge and the add button sits at the fold at 1440 by 900.
- **On a phone A is broken, and drapeui caused it** (next section).

## Owner's verdict

**A looks better this time.** Three things to change:

- Turning the tray and opening the topik with something that looks like a progress bar is not
  understood. The topik and the street should move with scrolling.
- Typography is weak on both sites. Measured on the page, A uses 17 combinations of size, weight and
  family and B uses 15, and both set the loud display face on dish names as well as headlines.
- drapeui should not start with the page. It should settle the brand first, step by step, asking for a
  reference each time.

Acted on after this run: the `drapeui-brand` skill, the interaction and typography rules, slider-free
`object` recipes with a new `pin-scrub`, and items 1 to 3 below.

## What drapeui should fix

1. **Recipe CSS beats Tailwind utilities.** The recipes inject their CSS outside any cascade layer, so
   `.drape-nav-pill { display: flex }` wins over `hidden md:flex`. That is what widened A's page: with the
   same CSS in a layer it measures 375px. 104 of 109 recipes inject CSS the same way.
2. `turn-object` takes the pointer on press, so nothing drawn on it can be clicked; it cannot be turned
   from outside or settle on a stop; and "degrees" and "% apart" are fixed in English.
3. `layer-stack` mixes px and %, so it comes apart wrongly when scaled.
4. Nothing checks a font against the site's language. A's body font (Schibsted Grotesk) draws the lira
   sign ₺ like a pound sign, so every price reads as pounds, and A reports that its heading font has no İ.
5. `lively` in a design's description is not recognised (reported by A, not checked).
6. Still open from scenario 01: `ink-dark` ignored without a warning, lint noise (19 warnings now), and
   no word on links styled as buttons.

## Limits

One run per arm, and the reviewer knew which site was which.
