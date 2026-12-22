# Kuytu

Under the name, when needed: meze evi
Language: Turkish
Offer and audience: about twelve cold meze made the same morning, changing with the market; a few hot plates after 20.00; rakı and wine. You choose from the cupboard at the back, not from a menu. Nine tables at the end of a dead-end passage, Asmalı Mescit side of Beyoğlu. Regulars and friends in their thirties and forties who stay the whole evening.
The one action: reserve a table (form with a clear confirmation, plus the phone number)
Must keep: nothing exists, starting from zero
Likes: old enamel signs and door numbers, hand-set meyhane menus, tiled shop fronts, sites that are confident with few words
Never: beige with terracotta, rustic wood, evil-eye souvenirs, "luxury" black and gold, stock food illustrations with faces

## References (approved: lead with 1 and 2, 3 for the list, 5 for restraint)
1. https://en.wikipedia.org/wiki/Street_signs_of_Istanbul (old enamel street plate, door number): take the flatness, the certainty, the screws; one plate, one word / leave the city's sign design and its typeface
2. https://www.karakoylokantasi.com/tr: take the light, a dark passage and one bright cabinet full of food; people should feel they walked in and stopped in front of it / leave the logo, neon, tile drawing, photo
3. https://fontsinuse.com/uses/35498/judson-s-restaurant-1853-a-la-carte-menu: take only the ruled lines and the prices in a column / leave everything Victorian
5. https://stjohnrestaurant.com: take the short sentences / leave the photos, the pig, the white tablecloths

Rule: ONE enamel plate on the site, not twenty. No street-sign theme park.

## Character (approved)
Kuytu is a certain, quiet place: it says little, stands in the dark, and keeps its one light on the food.
Restrained to expressive: 5 of 10. "Quiet" must not end in an empty, timid page: the cabinet is big, colourful and generous, the thing people remember. Geometric to organic: 3 of 10, the food is the organic part. Familiar to surprising: 6 of 10.
Is: sakin, net, cömert (quiet, certain, generous)
Is not: nostaljik, gizemli, şık (nostalgic, mysterious, chic)
Voice: headings and facts dry ("Çıkmazın sonunda dokuz masa."), warmer where the guest does something ("Dolabın önüne gelin."). Tone: the note a waiter leaves on the door, two lines and a time. Turkish as spoken in Istanbul, never a translated slogan. "siz", no exclamation marks, no praise of its own food

## Colour          chosen: B, bottle green and lemon   because: the food stands out best against green, the button is the lemon on the plate
Light: page #F3F9F5, card #FFFFFF, ink #0C241D, muted #466057, line #C3D6CC, input #6E887D, passage #0F3B30, glow #2C7560
Dark: page #0B261E, card #143A2F, ink #E8F3EE, muted #9DB8AD, line #2C5446, input #66887B, passage #0A211A, glow #1F5B4A
Plate white with #0F4A3B letters (once, no blue). Lemon #F4DC2C with ink text: pressing only; thin ink outline on light. Cabinet frame #1C6B56, light #DDF0E6.
Green must come back further down the page in light mode; the lower half may not go pale and ordinary.

## The cabinet drawing (corrections to carry over)
- Every plate has its own air; nothing runs under the door frame
- Vary the vessels: deep bowl, long oval dish, small copper or glass one, a half-empty one
- Light comes from the top lamp and gets softer on lower shelves; not an icon set
- It stands on something, and its light falls on the passage floor

Theme: DESIGN.md, applied with drapeui. Lock sheet: brand/08-lock.png

## Typography      chosen: Truculenta 800 (headline) + Commissioner 400/600 (text)   because: a voice of its own over a crisp list and button
Truculenta only for the name, the big headline and section titles; word-spacing about -0.08em. Commissioner for everything else.
Headline much larger than in the sheet. Nothing under 14px; small note in ink-strength contrast (7:1 or more), not muted grey. As few styles as possible (six).
Reflex picks put aside: Fraunces, Playfair Display, Bebas Neue, Oswald, Cormorant, Instrument Serif

## Wordmark        chosen: B, the nook   because: the arm of the T shelters the last U, which is what the word means
The T also keeps a short left arm, with the Y tucked under it. Paths in brand/mark.js. "meze evi" beside or under the plate, never on it.

## Signature        chosen: A, "Gösterin, gelsin"
The visitor walks up the dark passage by scrolling (short), points at a dish and presses it; it comes down to the marble counter, its place stays empty, and an optional wish-list slip "Masanıza" goes with the reservation. Pressing it on the counter puts it back.
- In front of it, the cabinet nearly fills the screen, on a phone too: a taller cabinet with fewer dishes per shelf, not a shrunken picture
- The walk is short; the booking button is there from the first second
- First frame: huge headline, light at the end, walls, lamps or doors on either side for depth
- The glow falls off softly, no visible edge
- "Sabahtan geceye" only small and still, beside the opening hours. One pinned scene on the site
- No slider, no progress bar. Dishes are real buttons. The full priced list is also further down

## Rejected
- Signature B, misted glass: it hides the food
- Literata: bookish and thin on the button and in the list. Grenze, Kalnia. Rakkas: has no İ. Jaro: draws ü as Ü. Schibsted Grotesk: draws ₺ like a pound sign
- Colour A, blue and red: too close to a street-sign theme. Colour C, aubergine: reads as a wine bar
- Reference 4, British Transport Hotels menu cards: a patterned border drifts towards souvenir tiles

## Placeholders to replace
- street and door number (Asmalı Mescit is real), phone 0212 000 00 00 and the "after 16.00" line
- opening hours 18.00 – 01.00, kitchen until 23.00, closed on Mondays, bookable times 18.30 – 21.30, up to 8 people
- wordmark for the sign maker: `brand/kuytu.svg` (redrawn with clean stems and curves; the step sheets 06 and 08 show the earlier outline)
- all dishes, hot plates, drinks and prices (`src/lib/meze.ts`)
- the reservation form has no backend: `src/components/masa-formu.tsx` shows the confirmation without sending anything
