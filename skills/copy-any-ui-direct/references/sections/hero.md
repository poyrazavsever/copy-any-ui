# Hero

The first screen. It has one job: say what this is, for whom, and what to do next. Every variant below keeps the headline as real text, one primary button and at most one secondary action.

Variant ids (`hero/…`) are what you name in the direction.

## hero/statement

A very large headline, a one-line subhead and one button. Nothing else above the fold.

- **Character:** quiet voice, high boldness through type alone. Calm motion.
- **Fits:** premium, editorial, product launches, studios, any design with a striking display font.
- **Layout:** left-aligned or centred, headline at 56–96px with tight tracking (the design's `display` style), lots of space. The subhead is muted and at most two lines.
- **Motion:** split reveal by word on load, about 400ms in total. Nothing else moves.
- **Seen on:** Apple's product pages, where one sentence carries the screen; Linear's homepage headline.
- **Avoid when:** the product is hard to picture from words alone. Then use `hero/product-frame`.

## hero/object

The thing the business makes or serves, drawn large, and the visitor can turn it, open it or change it. The headline sits beside or over it.

- **Character:** any temperature, high boldness. The object carries the personality, so the type can stay simple.
- **Fits:** makers, food and drink, shops, hardware, music, anything with a physical thing at its centre.
- **Layout:** the object takes at least half the screen and may run off the edge. Text keeps clear ground of its own.
- **Motion:** it settles once on load in a way that hints it can be moved, then it waits for the hand. See the `object` recipes.
- **Seen on:** product pages where the watch, shoe or car can be rotated and configured.
- **Avoid when:** there is no single thing to show. Then use `hero/scene`.

## hero/scene

A drawn place that the visitor can change: the hour, the weather, the season, the crowd.

- **Character:** warm, high boldness.
- **Fits:** venues, travel, food places, events, anything whose appeal is being there.
- **Layout:** full width, with the headline on calm ground inside the drawing. Check its contrast in every state.
- **Motion:** driven by scrolling or by pressing something in the scene, never by a slider. Small life in it is welcome if it stops off screen.
- **Seen on:** illustrated landing pages whose landscape follows the time of day.
- **Avoid when:** the page is about a task. A scene in front of a form is a delay.

## hero/product-frame

Headline and button above, a large real screenshot of the product below or beside, in a crafted frame (window chrome, soft shadow, hairline border, sometimes a slight perspective tilt).

- **Character:** cool to neutral, quiet to medium voice. Calm or lively.
- **Fits:** SaaS, dashboards, developer tools, anything with a good-looking UI.
- **Layout:** stacked (text centred above a wide screenshot that bleeds past the fold) or split (text left, screenshot right, cropped at the edge). The screenshot uses the app's own copy-any-ui theme, so it matches the page.
- **Motion:** the frame rises and un-blurs once on load; optionally a very slow parallax on scroll. A spotlight or glow behind the frame on dark designs.
- **Seen on:** Linear and Vercel, which show the real product large and early; Stripe's dashboards shown inside device frames.
- **Avoid when:** the UI isn't ready or isn't attractive yet. A weak screenshot is worse than none.

## hero/live-demo

The hero *is* the product: an interactive input, editor, terminal or configurator the visitor can use right away.

- **Character:** technical or playful, lively motion. High boldness.
- **Fits:** developer tools (a command to copy, a code editor that runs), generators, AI products, calculators.
- **Layout:** short headline, then the demo as the largest element. Give it a sensible default state so it looks alive before anyone touches it.
- **Motion:** typewriter for the default input, then real responses. Keep it deterministic and fast.
- **Seen on:** developer tools that put an install command and a terminal first; Vercel's templates and deploy flows.
- **Avoid when:** the demo needs an account or a slow API to work.

## hero/split-story

Two columns: a problem-solution headline and a short list of three outcomes on the left, an illustration or product crop on the right.

- **Character:** warm or neutral, medium voice, lively. Familiar.
- **Fits:** friendly B2B and B2C products, where visitors need a little explanation before they believe it.
- **Layout:** text column 5/12, image 7/12. Outcomes are short phrases with small icons that match the design's stroke and radius, not emoji.
- **Motion:** stagger the outcomes in after the headline.
- **Seen on:** Notion's earlier homepages, warm illustrations beside clear claims; Mailchimp's friendly tone.
- **Avoid when:** you'd be tempted to fill the right side with a generic stock illustration.

## hero/colour-field

The whole first screen is the primary colour (or a gradient within the design's palette), with type knocked out in the on-primary colour.

- **Character:** loud voice, high boldness, lively or springy. Warm or cool.
- **Fits:** consumer apps, campaigns, events, playful brands.
- **Layout:** full-bleed colour, huge type, the button in an inverted style (on-primary background, primary text).
- **Motion:** a slow ambient gradient shift or grain on the field; a magnetic primary button.
- **Seen on:** Stripe's famous animated gradient behind its headline; bold campaign pages from consumer brands.
- **Avoid when:** the design is calm or premium-quiet, or the primary colour fails contrast with its on-colour (copy-any-ui will have adjusted it; check).

## hero/ambient-dark

A dark canvas with one soft light: an aurora, a glow behind the headline, a subtle grid or grain. Text is bright, the product appears below.

- **Character:** cool, quiet, premium-technical. Calm motion.
- **Fits:** AI, infrastructure, security, developer tools on dark designs (nightshift, dusk, terminal).
- **Layout:** centred headline, a small badge above it ("New: …"), primary and secondary buttons, then a product frame.
- **Motion:** aurora or grain background, very slow. Glow border on the primary button. Nothing else.
- **Seen on:** Linear's dark pages with gradient glows; Raycast's and Vercel's dark launch pages.
- **Avoid when:** the design is light, or the audience is non-technical and warm. It's also the most over-used AI look: make the light come from the design's own primary hue, never a default purple-blue.

## Picking quickly

| If the dials say… | Use |
| --- | --- |
| quiet + airy + bold type | `hero/statement` |
| the UI is the selling point | `hero/product-frame` |
| technical + try-before-reading | `hero/live-demo` |
| warm + needs explaining | `hero/split-story` |
| loud + playful | `hero/colour-field` |
| dark design + technical + premium | `hero/ambient-dark` |
