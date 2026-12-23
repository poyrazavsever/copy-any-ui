---
name: copy-any-ui-brand
description: Build a small brand kit with the user, one step at a time, before any page is designed - brief, references, character, colour, typography, wordmark, pictures and the one interactive idea - and save it as BRAND.md and DESIGN.md. Use at the start of any new website or app, when there is no brand or design system yet, when the user asks for a brand, identity, palette or font pairing, or when a site's type and colour look generic or messy. Run it before copy-any-ui-direct. Skip it when the project already has a DESIGN.md or brand guide the user is happy with.
---

# copy-any-ui brand

A page looks generic when its colours, type and pictures were picked while building. This skill settles them first, with the user, in small steps. Each step shows something real, asks for a reaction, and waits.

## The rhythm of every step

1. **Ask for a reference.** One line, every time: "Is there anything you like for this: a site, a sign, a menu, a photo, a record sleeve?" Links, files and descriptions all count. "No" is a fine answer.
2. **Show two or three real options** (the brief and the character are words only). Rendered, with the brand's own name and words in them. Never a list of hex codes or font names alone.
3. **Say which one you would pick, and why,** in a sentence.
4. **Stop and wait.** One step per message. Silence, a finished render or your own taste is not a yes.
5. **Write the choice down** in `BRAND.md` before moving on. A later step never quietly changes an earlier one.

If the user mixes options ("the colours of A, calmer"), make that and show it once more.

### When nobody is there to answer

If the user said to just go ahead, or you are running without them, still take every step in order: find references yourself, make the options, choose, and write down what you chose and what you rejected. Tell them at the end which choices are the easiest to change. Do not skip the steps; skipping is what produces the generic page.

## The steps

### 1. Brief

Read what you already have first: the request, the repository, any files. Then ask only for what is missing, in one short message:

- the name, spelled exactly, and the language of the site
- what it offers and who comes for it
- what already exists and must stay: a logo, colours, fonts, a sign over the door
- the one thing a visitor should do
- how the pictures will be made: their own files, an image tool they pay for, or drawn in code. Look at what is installed first, and see [pictures](references/pictures.md) for the question

Never invent facts that a customer could rely on, such as an address, a price, a certificate or a review. If the page needs one, use a clear placeholder and list it at the end.

### 2. References

Follow [references](references/references.md). Collect three to five: from the user if they have any, otherwise found by you. Show them as one picture board with a link and two lines under each: what to take, what to leave. At least one should come from outside web design. Ask which they like and **what exactly they like about it**; people often like the type and dislike the colours.

No design starts without at least three references you can name.

### 3. Character

Place the brand on three scales and show it as one sentence the user can correct:

- restrained to expressive
- geometric to organic
- familiar to surprising

Then write three words it is and three it is not. "Warm, dry, unhurried. Not rustic, not cute, not luxurious." The second list does most of the work.

### 4. Colour

Show two or three palettes, each on a small real layout (heading, text, button, a card, a coloured section), in light and dark. For each: four to six colours, where each one comes from in the brand's world, and what each is for. One colour is for pressing; it is used for nothing else. Body text needs 4.5:1, borders of inputs 3:1.

### 5. Typography

Follow [typography](references/typography.md). Show two or three pairs set in the brand's real words: a headline, a paragraph, a price or date, a button, a small label. Check every letter and sign the language needs.

### 6. Wordmark

Set the name in the chosen display face and refine it: spacing, one altered letter at most. Offer two or three. If the user has a logo, use it untouched. A drawn symbol is a separate job; only make one when asked.

### 7. Pictures

Follow [pictures](references/pictures.md). Decide which pictures are drawn in code, which are made with the user's image tool and which must be real photos. Show one picture in two or three styles, set on a piece of the page. Nothing that costs money or uploads a file happens before the user has agreed to the tool, the number and the limit.

### 8. The one thing to play with

Choose the signature with "Make something people would show a friend" in [copy-any-ui-direct](../copy-any-ui-direct/SKILL.md) and the rules in [interaction](../copy-any-ui-direct/references/interaction.md). Draw two or three ideas as three small frames each: what the visitor sees, what they do, what happens. Prefer the least expected one that still explains itself.

### 9. Lock it

- Write `DESIGN.md` from the choices, following [the format](../copy-any-ui/references/design-md.md), and apply it with the [copy-any-ui](../copy-any-ui/SKILL.md) skill.
- Finish `BRAND.md` (below) and show one page with everything on it: wordmark, colours, type, a picture, a button, a field, a card.
- Show the page plan with it: the sections in order, one line each, no two built the same way.
- Ask for a last yes to both. Then hand over to [copy-any-ui-direct](../copy-any-ui-direct/SKILL.md) for the pages.

## Showing options

Put each step's options in one HTML file, for example `brand/04-colour.html`, side by side and labelled A, B, C, and open it for the user or render it to an image. Load the real fonts. Look at the render yourself before you show it, and fix what you would be embarrassed by. Leave the `brand/` folder out of the production build.

## BRAND.md

Keep it to one screen. It is the memory of the project, and every later page starts by reading it.

```markdown
# <Name>

Language:
Offer and audience:
The one action:
Must keep:

## References
- <link>: what we take from it / what we leave

## Character
Is:            Is not:

## Colour          chosen: B   because:
## Typography      chosen: A   because:
## Wordmark        chosen: C
## Pictures        made with:   style:   agreed limit:
## Signature       what the visitor does, and what happens

## Rejected
- <option>: why

## Placeholders to replace
```

## Changing it later

Change the brand first, then the pages. A new palette means updating `BRAND.md` and `DESIGN.md` and applying again; type, wordmark and signature stay as they were.
