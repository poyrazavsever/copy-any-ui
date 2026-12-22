# Pictures

Drawing everything in code has a ceiling. Shapes and diagrams come out well; food, people, rooms, fabric and light come out thin. So before drawing, find out what the user can make pictures with.

## Pick the right kind for each picture

| The picture | Best made as |
| --- | --- |
| A diagram, a cutaway, a chart, an icon, a shape that changes | code (SVG), so every part can move and be pressed |
| Food, objects, materials, places, characters, a scene with light | an image tool, in one agreed style |
| The real product, team, room or result | the user's own photos, never a generated stand-in |

Most good sites mix them: generated objects as cut-outs, moved and pressed by code.

## Ask what they have

Look first, without spending anything: is a command installed, is a variable set? Check only that it exists; never print a key. Then ask once, in the brief:

> "How should the pictures be made? I can use your own photos or files, an image tool you already pay for (Higgsfield, ChatGPT, fal.ai, Google or another), or draw them in code, which is free but plainer. I found <what is installed>. I would use <your pick>."

| They have | A way in |
| --- | --- |
| Photos, a logo, old drawings | ask for the folder; use these first |
| Higgsfield | the `higgsfield` CLI, or its skills if the agent has them; `higgsfield generate cost` tells the price first |
| ChatGPT plan | Codex signed in with that plan; ask it for the picture with `$imagegen` |
| fal.ai | an API key in `FAL_KEY` with the fal client or CLI |
| Google | the Antigravity CLI they are signed in to, or a Gemini API key |
| An image tool inside this agent | use that; nothing to set up |
| Nothing, or no wish to pay | draw in code, or use open-licence pictures (Openverse, museum collections) and note each licence |

These tools change often. Read the tool's own help or docs before the first call instead of guessing commands.

## Get a yes before anything costs

A subscription being there is not permission to use it. Before the first picture, say **which tool, how many pictures, roughly what it costs, and the most you will spend**, and wait for a yes. Ask again before going past it.

- Installing a tool, making an account, signing in and entering a key or payment details are the user's to do. Give them the one command and wait.
- Keys live in the environment or an ignored `.env` file. Never in code, in a prompt, in `BRAND.md` or in a message.
- Uploading a user's file to a tool sends it to another company. Say so and ask, above all for photos of people.
- With nobody there to answer, don't spend: draw in code and list the pictures you would have made.

## One style before many pictures

1. Write the style in a few lines from the brand: medium, line, light, viewpoint, background, and the palette as hex codes. Name materials and techniques, not a living artist or another brand.
2. Make **one** picture in two or three styles. Show them on a real piece of the page, not alone.
3. After the choice, make the rest with the same style text and the chosen picture as the reference, so they look like one hand made them.

## Make them usable

- **Separate things that move.** One object per picture on a transparent or flat background, same angle and light. A finished scene in one flat image can only be looked at.
- **No words in pictures.** Text is HTML. Logos and wordmarks are drawn as vectors.
- **Look at each one at full size.** Hands, teeth, letters, counts, edges and leftovers of the background. Make it again or crop; don't hope nobody sees.
- **Ship them light:** AVIF or WebP at the size shown, with width, height and alt text. Load what is on the first screen first, the rest lazily.
- **Keep a record** in `BRAND.md`: tool, style text and what each file is, so the next picture can match.

## Don't mislead

A generated picture must not pose as proof. No generated staff, customers, results, before and after, or "our" dish, room or product as if photographed. An illustration is fine when it plainly is one. If a real photo belongs there, leave a marked placeholder and list it.
