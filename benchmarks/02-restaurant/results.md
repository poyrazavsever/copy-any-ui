# 02: Meze restaurant

Run on 2026-12-22 with Claude Opus 5.6 for both arms, one run each. A read an unreleased copy of this
repo (the loosened direction rules and the four new `object` recipes) and used `drapeui` 0.1.2 from npm.
A is on the left in the first two pictures. A third build, C, was made later with the brand-first skill; see
[C, brand first](#c-brand-first). All three are on [drapeui.com/benchmarks](https://drapeui.com/benchmarks/meze-restaurant).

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

## C, brand first

Run on the same day, after the changes above, with the same model and the same prompt as A. C read drapeui
from a copy of `main` without this folder. It was told that somebody was there to answer, and it followed
[`drapeui-brand`](../../skills/drapeui-brand/SKILL.md): brief, references, character, colour, typography,
wordmark, signature, lock. The project owner asked Claude to give the answers in their place. The
[brand file](BRAND.md) records every choice and what was turned down.

![C, whole page](../../apps/site/public/benchmarks/meze-restaurant/c-desktop.webp)

The opening scene is pinned, so the picture shows it as three moments. All three builds run on
[the benchmark's page](https://drapeui.com/benchmarks/meze-restaurant), where you can use them.

| | C, brand first | A | B |
| --- | --- | --- | --- |
| Agent's working time | 51 min (23 brand, 16 build, 12 corrections) | 20 min | 13 min |
| Tokens the agent wrote | 169,974 | 87,292 | 57,993 |
| axe violations (2 sizes, 2 modes) | 0 | 0 | 0 |
| Page width on a 375px phone | 375px | 587px | 375px |
| Type styles on the page | 11 | 17 | 15 |
| Script, compressed | 160 KB | 180 KB | 243 KB |

Tokens are counted here from each agent's log as output only, the one figure that is comparable across a
session with pauses. The table at the top uses the harness's own total, so the two do not match.

**What changed.** A and B both opened on a tray to turn, in aubergine and orange. C has neither. The owner's
line "you choose from the cabinet, not from a menu" and the reference of a lit restaurant on a dark street
became the site: scrolling walks you down a passage to the cabinet, a pressed dish moves to the counter, and
the list goes with the booking. There is no slider.

**Tried in a script** at 375, 1280x640, 1440 and 1920: the walk, choosing dishes by mouse and touch, the slip,
form errors, the confirmation and its focus. In a recording of the scene, 1 of 905 frames took over 34ms.

**The review.** The first version came back with eight notes: a press on the distant cabinet did nothing, door
frames ran behind the headline, two lamps looked like one broken one, the food was small, small type stayed
tiny at 1920, the opening hours were ordinary, the drawn name had a kink, and on phones the shelf above
covered part of most dishes. All eight were fixed in one round.

**What it says about drapeui:**

- Fixed now: `enter-lines` cut off the tail of `Ç`; the brand skill contradicted itself on when to draw
  options; rules added for pressing things that are not in reach yet and for checking letters by eye.
- Type is calmer than in A and B but 11 styles is still over the skill's own limit of eight.
- Open: an `input` colour in `DESIGN.md` was reported as ignored without a warning, the heading weight only
  reaches the design's own text sizes, and control heights are fixed in px, so they do not grow with the page.

**Not a fair race, on purpose.** C could ask, look at its own renders and correct itself after a review; A and
B could not. The run shows what the new way of working gives, not which model or library is better. The
project owner has not judged C yet.

## Limits

One run per arm, and the reviewer knew which site was which.
