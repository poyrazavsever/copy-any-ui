# Benchmarks

Does drapeui help an agent that has never seen it build a better site? Each scenario is built twice
from the same prompt, by two fresh agents that run the same model at the same time.

- **A, with drapeui:** `prompt.md` plus the single line in `prompt-drapeui-line.md`: the GitHub and
  npm links, no explanation of what drapeui is or how to use it.
- **B, without:** `prompt.md` only.

Rules for both: start from an empty folder outside this repo, no look at this repo's checkout or at
the other build, no browser to check the result, no follow-up prompts. What the agent delivers first
is what gets measured.

From scenario 02 the prompt is one or two sentences, the way people really ask: the agent decides the
pages, the content and the idea. The stack (Next.js, Tailwind, shadcn/ui, no photos) is in the working
rules both arms get. The drapeui line also asks for the recipes and animations by name. When a scenario
tests changes that are not released yet, A reads them from a local copy, and its results say so.

Since this folder is public, an agent sent to the repository could find earlier results. Check A's
steps for it, and leave the run out if it read them.

**C, brand first**, joins from scenario 02. It gets A's prompt, follows `drapeui-brand`, may ask questions and
look at its own renders, and gets one review. It shows what the way of working gives, so its results are
always reported apart from A and B.

## Measuring

Build and start each site, then run the same script on each:

```sh
node benchmarks/measure.mjs http://localhost:4201 <out-dir> <path-to-axe.min.js> / /classes /booking
```

It visits every page in light and dark at 1440px and 375px, and records axe violations, sideways
overflow, small controls, console errors, script size and full-page screenshots.

## Scenarios

| # | Scenario | Outcome |
| --- | --- | --- |
| 01 | [Ceramics studio](01-ceramics-studio/results.md) | B preferred; same measured quality; A used 55% more tokens |
| 02 | [Meze restaurant](02-restaurant/results.md) | Same idea in both; A richer on desktop, broken on phones by a drapeui bug; A used 100% more tokens. A third build, brand first, came out with an idea of its own |
