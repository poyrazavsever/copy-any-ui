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

From scenario 03 both arms may ask questions and look at their own renders, and both get one round of corrections,
so there is no separate C. The facts in the answers are the same for both. If one arm uses a paid tool the other
does not have, its results say so first.

## Measuring

Build and start each site, then run the same script on each:

```sh
node benchmarks/measure.mjs http://localhost:4201 <out-dir> <path-to-axe.min.js> / /classes /booking
```

It visits every page in light and dark at 1440px and 375px, and records axe violations, sideways
overflow, small controls, console errors, script size and full-page screenshots.

## Showing it on the site

Every build runs on [drapeui.com/benchmarks](https://drapeui.com/benchmarks) as a static copy, inside a browser
window and a phone. For a new scenario, in a copy of each delivered site:

1. In `next.config.ts` set `output: "export"`, `basePath: "/benchmarks/live/<name>"` and
   `images: { unoptimized: true }`, and turn `cacheComponents` and `partialPrefetching` off.
2. Put the base path in front of files loaded from `public/`, and give the saved theme its own key: the copies
   share an origin with drapeui.com.
3. Build, and copy `out/` to `apps/site/public/benchmarks/live/<name>`. On Windows, rename the
   `__next.<route>/__PAGE__.txt` files to `__next.<route>.__PAGE__.txt`.
4. Add the scenario to `apps/site/lib/benchmarks.ts`.

Change nothing else, so people see what the agent delivered. Dates in a copy stay at the day it was made.

## Scenarios

| # | Scenario | Outcome |
| --- | --- | --- |
| 01 | [Ceramics studio](01-ceramics-studio/results.md) | B preferred; same measured quality; A used 55% more tokens |
| 02 | [Meze restaurant](02-restaurant/results.md) | Same idea in both; A richer on desktop, broken on phones by a drapeui bug; A used 100% more tokens. A third build, brand first, came out with an idea of its own |
| 03 | [Dental clinic](03-dental-clinic/results.md) | Both strong. A more memorable, drawn with an image tool B did not have; B more pages in half the time |
