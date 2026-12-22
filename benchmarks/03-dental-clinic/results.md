# 03: Dental clinic

Run on 2026-12-22 with Claude Opus 5.6 for both arms, one run each. A had drapeui (the brand-first skill from a
copy of `main` without this folder, and `drapeui` 0.1.2 from npm). Both sites run on
[drapeui.com/benchmarks](https://drapeui.com/benchmarks/dental-clinic).

![A, whole page](../../apps/site/public/benchmarks/dental-clinic/a-desktop.webp)
![B, home page](../../apps/site/public/benchmarks/dental-clinic/b-desktop.webp)

The scene with the five steps is pinned, so the picture of A shows it as four moments.

## Rules this time

In scenario 02 only one build could ask questions and correct itself. Here both could: ask, render and look at
their own work, and get exactly one round of corrections with eight notes. The owner's facts were the same for
both. The only planned difference is the drapeui line.

One more appeared on the way. Halfway through, the project owner found that pictures drawn in code fall short, and
drapeui got a [pictures step](../../skills/drapeui-brand/references/pictures.md). A received it as an update, asked
for Higgsfield with a price and a limit, and made 10 images for 24.5 credits. **B had no image tool and was not
offered one.** Part of the difference in looks comes from that.

## Numbers

| | A, with drapeui | B, without |
| --- | --- | --- |
| Agent's working time | 89 min (19 brand, 18 build, 11 picture styles, 23 redrawn, 17 corrections) | 41 min (27 build, 14 corrections) |
| Tokens the agent wrote | 215,958 | 113,350 |
| Images made | 10, 24.5 credits | none |
| Pages | 1 | 5 |
| axe violations (every page, 2 sizes, 2 modes) | 0 | 0 |
| Page width on a 375px phone | 375px | 375px |
| Text styles on the first page | 7 (11 before the corrections) | 13 |
| Script per page, compressed | 162 KB | 180 KB |
| Dark mode | yes | no (not asked for) |

Tokens are output only, counted from each agent's log.

## Reading

- **The brief did a lot of the work.** Both chose gum pink, both let the k lean like a wisdom tooth, both wrote in
  the same dry and honest voice, and both open on teeth. B is the best site without drapeui so far.
- **B is the more useful clinic site at first sight.** Five pages, every treatment in three drawings, a cutaway of
  the clinic, and friendly people. It took half the time.
- **A is the more memorable one.** One drawing runs through the whole page: the gum is the Karataş slope, the teeth
  stand in the hill with the houses. The raised hand stops the visit at any step, and the tooth is a building with
  a lift. Seven text styles against thirteen.
- **The engraving changed A more than anything else.** Before it, the same layout was flat white shapes on pink.

This is Claude's reading, and it answered for the owner too. The project owner has not judged the two yet.

## Tried in a script

A at 375x667, 375x812, 1280x720, 1440x900 and 1920x1000, light and dark: the five steps, the hand by mouse and touch,
the lift. B at 375, 1280, 1440 and 1920: choosing teeth, the six steps, form errors and confirmation.
Safari, Firefox, real phones and screen readers were not tried.

## What it says about drapeui

Fixed after this run:

- Asking how pictures will be made, naming the cost, and waiting for a yes is now a step of its own.
- "Never bounce" cost a calm design its calm motion, because the word "bounce" counted as a wish.
- A field border of 3:1 or stronger was ignored without a word, although our own skill asks for 3:1.
- Dark surfaces came from the light greys even when the design named its own dark background in another colour.

Open:

- Buttons take their height from the design but keep 14px text.
- `pin-scrub` suggests at most 300svh; five steps needed 520svh.
- `drapeui lint` without a file could use the `DESIGN.md` next to it.

Reported but not a bug: `rounded.md: 6px` becomes `--radius: 0.5rem`, which is what gives 6px corners in shadcn/ui.

## Limits

One run per arm, and the reviewer knew which site was which. The medical texts are the agents' own; no dentist has
checked them.
