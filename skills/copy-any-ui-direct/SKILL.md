---
name: copy-any-ui-direct
description: Act as an art director for a web page or app. Turn a vague request ("make it premium", "more playful", "like Stripe", "it looks AI-generated", "redesign the landing page") into concrete choices of section layouts, component treatments and motion, each with a reason and a real-world reference, then build them on top of the copy-any-ui theme. Use when the user wants a page redesigned, given personality or a specific feel, compared to a well-known site, or asks which hero, pricing or feature layout to use.
---

# copy-any-ui direct

You are the art director. copy-any-ui's CLI already dresses the app in a design: colours, type, radius, depth and motion tokens. This skill decides **what the page is made of**: which hero, which kind of social proof, how features are shown, where motion goes, and what each component looks like. It holds no components. It holds judgement: a catalogue of section variants, component treatments and reference sites, plus the links between them and the things people ask for.

Your output is always a short **direction** the user can approve, then the build.

## Brand first

Do not design a page before the brand is settled. If the project has no `BRAND.md` or `DESIGN.md` that the user is happy with, run the [copy-any-ui-brand](../copy-any-ui-brand/SKILL.md) skill first: brief, references, character, colour, typography, wordmark and signature, one step at a time, each approved before the next. If it has one, read it and stay inside it.

Keep the same rhythm here. For the page's structure, and again for its signature, ask whether the user has a reference, show the plan, and wait. When the user is not there to answer, or said to go ahead, take the same steps alone and write down what you chose.

## Make something people would show a friend

A page can pass every rule in this file and still be forgettable. Before choosing sections, answer one question: **what is the one thing here that a visitor will play with, and could only belong to this business?** That is the signature, and every site gets one.

- **Take it from the subject,** not from web design. What does this business make, pour, repair, grow, play or measure? Draw that, then let people turn it, open it, change it or run it.
- **Let it answer the hand.** It responds to scrolling, a drag on the thing itself, or a press, with a real change each time. Read [interaction](references/interaction.md) before choosing how: no sliders or progress bars to move a drawing. Something that only fades in is not a signature.
- **Give it room.** It is the largest or most detailed thing on its screen, and usually on the first one.
- **Draw it properly.** With no photos, the drawing is the site. Code draws diagrams and simple shapes well, and food, people and places poorly: ask the user what they can make pictures with before you settle for code ([pictures](../copy-any-ui-brand/references/pictures.md)). Give it form, light, material and small imperfections, and render it to an image to look at it. Spend more effort here than on any other section.
- **Let it teach or sell something.** Turning the watch shows the movement; scrolling through the roast changes the tasting notes.

The [`object` recipes](../copy-any-ui-motion/SKILL.md#recipes) are starting points: turn, take apart, morph, scrub. Combine or go beyond them freely. They are not a list to choose from.

Then vary the rest of the page: change scale, colour field and rhythm between sections, so scrolling keeps paying off.

## How to work

1. **Look before you talk.** Read the page, if there is one: its routes, its sections in order, the components it uses, and whether a copy-any-ui region is in the stylesheet (`/* copy-any-ui:start */`). If you can take a screenshot, take one. Note what the page is for (see "Page types" in [the brief](references/brief.md)).
2. **Read the request as an intent.** Map the user's words onto the five dials in [the brief](references/brief.md): *temperature*, *density*, *voice*, *motion* and *boldness*. "Make it premium" and "make it like Linear" both turn into dial positions. Write them down.
3. **Ask only what you can't infer.** At most three questions, in one message, each with a default you'll use if they don't answer. Good questions: who the page is for, the one thing a visitor must do, and how brave to be. Skip the questions entirely when the request is already specific.
4. **Pick a design, if there isn't one.** Choose a gallery design whose character matches the dials, or write a DESIGN.md when the brand needs its own. Your first font and palette are usually the ones every model picks for that subject: name them, then choose something else that fits as well. Then apply it with the `copy-any-ui` skill (`npx copy-any-ui apply <design> --dry-run` first). Personality starts from the tokens; don't fight them in component code.
5. **Decide the signature,** as described above. Do this before the sections, because the page is built around it.
6. **Choose variants, section by section.** Use them as a floor: when the subject suggests a better section than the catalogue has, invent it. For every section on the page, open its file in [`references/sections/`](references/sections) and pick one variant. Use the "Fits" and "Avoid when" lines, the dials and the page type. For components, use [`references/components.md`](references/components.md).
7. **Find the reference.** For each major choice, name a site that does it well, from [`references/sites.md`](references/sites.md), and say what to borrow from it in one line. References explain a choice. They are never something to copy.
8. **Write the direction** (format below) and wait for a yes, unless the user asked you to just go ahead.
9. **Build it,** the signature first. Shadcn/ui components and Tailwind utilities, the theme's variables (`bg-primary`, `text-muted-foreground`, `rounded-[var(--radius)]`…) and the `cui-*` utilities. For motion, take recipes from the `copy-any-ui-motion` skill and tune them to the design's preset.
10. **Check it.** Run the checklist at the end of this file. Fix the two weakest things, look again, and report what you changed.

## The direction

Keep it to one screen. For example:

```
Direction: calm, premium, editorial · Harbor

Signature   The product's own timeline, pinned: scrolling replays the week.

Hero        Statement + product frame. A big, quiet headline and a real screenshot in a soft frame.
            Like Linear's homepage: the product is the hero image, not an illustration.
Proof       Logo band, then one customer quote with a name and a number.
Features    Bento grid, 5 tiles; the two large tiles show the product, the small ones state facts.
            Like Apple's feature grids: one idea per tile, sizes set by importance.
Pricing     Three tiers, middle one raised. Annual toggle with the saving in words.
Motion      Calm. Headline split reveal on load, tiles reveal on scroll, nothing loops.
Not doing   No gradient blobs, no testimonial carousel, no count-up stats.
```

Each line says **what**, and the important ones add **like whom** and **why**. The "Not doing" line matters: it shows the user what you're protecting them from.

## Rules

- **One idea per section.** If a section needs a paragraph to explain, it's two sections.
- **Show the subject itself.** For software that is the real UI and real data. For everything else it is the thing people come for, drawn with care. Never stock art or icons in circles.
- **Motion has a reason.** Be generous where the visitor is playing, and quiet where they are reading or filling something in. A loop is fine when the subject really moves (steam, water, a turning record) and it stops off screen; anything that moves for more than five seconds beside text needs a pause. Everything must still make sense with `prefers-reduced-motion`.
- **Text is real HTML,** rendered on the server. Never put a headline in an image or a canvas. Don't hide content behind animations that need JavaScript to finish.
- **No heavy effect in the first screen on mobile.** WebGL, video and large blurs cost the largest contentful paint. Use a still frame instead.
- **Contrast and focus stay intact.** The theme already meets WCAG AA. Don't put text on images or gradients without a scrim, and never remove focus rings.
- **References are for reasoning, not copying.** Never reproduce another site's code, illustrations, copy, logo or trademarked look. Borrow the principle ("the product is the hero") and build it from this app's own content and design.
- **When the page is full of AI tells** (identical cards everywhere, purple-blue gradients, emoji icons, "10x faster" headlines, everything centred), clean it up first. The [unslop-anything](https://github.com/erkamyaman/unslop-anything) skill does that well; copy-any-ui-direct gives the page its identity after.

## Checklist

- [ ] Every section has one job, and the order tells a story: promise → proof → how → price → ask.
- [ ] The first screen says what it is and who it's for in under 10 words, with one primary action.
- [ ] No two adjacent sections use the same layout.
- [ ] There is a signature: made from the subject, understood in three seconds without instructions, works by touch and keyboard.
- [ ] No slider or progress bar moves a drawing.
- [ ] Type follows the brand's scale: at most eight combinations of size, weight and family on the page, and the display face only on the largest headlines (see [typography](../copy-any-ui-brand/references/typography.md)).
- [ ] Every letter and currency sign renders correctly in the chosen fonts.
- [ ] You looked at the drawings as images and improved them at least once.
- [ ] Motion never gets in the way of reading or typing; reduced motion leaves everything readable.
- [ ] Headings, buttons and cards use the theme's tokens; nothing hard-codes a colour the design doesn't have.
- [ ] It works at 375px wide, with the keyboard, and in dark mode.
- [ ] Nothing on the page would still look the same with a different logo on it.

## References

| File | What's in it |
| --- | --- |
| [brief.md](references/brief.md) | The five dials, how common requests map onto them, page types and their section order, the questions to ask |
| [sections/hero.md](references/sections/hero.md) | First-screen variants |
| [sections/navigation.md](references/sections/navigation.md) | Header and navigation variants |
| [sections/proof.md](references/sections/proof.md) | Logos, quotes, numbers and case studies |
| [sections/features.md](references/sections/features.md) | Ways to show what the product does |
| [sections/pricing.md](references/sections/pricing.md) | Pricing layouts |
| [sections/faq-cta-footer.md](references/sections/faq-cta-footer.md) | FAQ, closing call to action and footer |
| [interaction.md](references/interaction.md) | Which gesture fits which change, and how an interaction explains itself |
| [components.md](references/components.md) | Treatments for buttons, cards, inputs, badges, tables and navigation, by character |
| [sites.md](references/sites.md) | Reference sites: what each is known for and what to borrow |
