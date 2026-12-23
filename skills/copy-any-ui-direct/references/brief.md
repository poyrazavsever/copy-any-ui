# The brief

A short request is an invitation, not a gap. When someone says only "a site for my café", decide the name, the character and the idea yourself, and make them specific: a street, a speciality, an owner with an opinion.

Turn what the user says into five dials, a page type and, if needed, three questions.

## The five dials

| Dial | Low | High |
| --- | --- | --- |
| **Temperature** | cool, precise, technical (greys, blues, mono details) | warm, human, friendly (warm neutrals, round shapes, illustrations of people) |
| **Density** | airy: few things per screen, big type, lots of space | dense: tables, many cards, small type, information first |
| **Voice** | quiet: let the product speak, muted colour, little decoration | loud: big colour, big type, strong contrast, personality in every section |
| **Motion** | calm: fades and short rises, nothing bounces | springy: overshoot, playful hovers, things that react to the pointer |
| **Boldness** | familiar layouts people already know | unusual layouts, asymmetry, oversized type, surprising sections |

copy-any-ui's motion presets map onto the motion dial: **calm**, **lively** (the middle) and **springy**.

## Requests → dials

| They say | Temperature | Density | Voice | Motion | Boldness | Start from |
| --- | --- | --- | --- | --- | --- | --- |
| "premium", "high-end", "luxury" | cool–neutral | airy | quiet | calm | medium | paper, slate, harbor |
| "modern SaaS", "like Linear", "sleek" | cool | medium | quiet | calm–lively | medium | nightshift, slate |
| "friendly", "approachable", "for everyone" | warm | airy | medium | lively | low | meadow, sorbet |
| "playful", "fun", "Gen Z", "less corporate" | warm | medium | loud | springy | high | citrus, sorbet |
| "trustworthy", "serious", "for banks", "enterprise" | cool | medium–dense | quiet | calm | low | ledger, harbor |
| "technical", "for developers", "hacker" | cool | dense | medium | lively | medium | terminal, nightshift |
| "editorial", "magazine", "storytelling" | neutral | airy | medium | calm | high | paper, notebook |
| "bold", "make it pop", "stand out" | any | medium | loud | lively | high | citrus, dusk |
| "minimal", "clean", "simpler" | neutral | airy | quiet | calm | low | paper, slate |
| "it looks AI-generated", "generic", "like every other app" | keep | keep | one step louder | keep | one step bolder | clean the tells first, then give it one signature (see below) |
| "like Stripe" / "like Apple" / any site | read [sites.md](sites.md) | | | | | the closest gallery design, or `awesome/<site>` |

When they name a site, use the site's dials from [sites.md](sites.md) and borrow its *principles*, never its look wholesale.

### A signature

Generic pages lack one memorable thing. Give every site one, made from what the business does. The best ones answer the visitor's hand:

- **The thing itself, in your hands:** turn it, open it, take it apart.
- **The process, played through:** raw to finished, one stage at a time, as they scroll.
- **A choice that changes the picture:** pick a material, a strength or a size and see it at once.
- **The place, at another time:** the same view through a day, a tide or a season, as they scroll.
- **An instrument from the trade:** a working dial, scale, mixer, map or departure board that shows real facts.

Find it by listing ten nouns and five verbs from the trade, then pairing the least expected two that still make sense.

Quieter signatures suit pages about ideas or software:

- **Type as image:** one oversized, tightly set headline (editorial, bold).
- **A product frame:** the real UI shown large, in a crafted frame, maybe tilted or layered (SaaS, technical).
- **A colour field:** one section that floods the screen with the primary colour (bold, playful).
- **A living background:** a slow ambient gradient or grain behind the hero only (calm, dark designs).
- **A tactile detail:** springy buttons, a magnetic call to action, a hand-drawn underline (playful, warm).

## Page types and their story

| Page | Section order | The one action |
| --- | --- | --- |
| SaaS landing | hero → proof (logos) → features → product in depth → proof (quote/numbers) → pricing → FAQ → CTA → footer | start a trial / sign up |
| Developer tool | hero with install command → code or terminal demo → features → integrations → docs links → community proof → CTA | copy the command / read the docs |
| Product launch | hero (big statement) → the problem → the product, step by step → proof → waitlist CTA | join the waitlist |
| Portfolio | hero (name + one line) → selected work, large → about → contact | get in touch |
| Agency / studio | hero (manifesto) → work → services → clients → contact | start a project |
| E-commerce product | product gallery + buy box → details → reviews → related | add to cart |
| Event | hero (name, date, place) → speakers → schedule → venue → tickets | buy a ticket |
| Workshop / studio / maker | hero with the made thing → how it is made → pieces or classes → the people → visit | book or buy |
| Café / restaurant / bar | hero → what is served, in the open → the place and the people → hours and address → book | book a table |
| Shop | hero with one product → the range → why these → visit or delivery | buy |
| Hotel / venue | the place → rooms or spaces → what is around → prices → book | check dates |
| Local service (salon, clinic, garage, gym) | what you do and for whom → services with prices → the people → where and when → book | book |
| Blog / docs home | title + search → featured → latest → categories | read |
| App dashboard | not a landing page: focus on [components.md](components.md) and density; no hero | the task at hand |

## Questions to ask

Only when you can't infer the answer. One message, at most three, each with your default:

1. **"Who is this for, in a few words?"** *(default: what the page's copy implies)*
2. **"What's the one thing a visitor should do?"** *(default: the most prominent button)*
3. **"How brave should I be: familiar, a bit distinctive, or a real statement?"** *(default: a bit distinctive)*

Optional, when it changes the answer: "Is there a site whose feel you like?" and "Do you have real screenshots or numbers I can use?"
