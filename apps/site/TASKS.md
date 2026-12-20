# Site tasks

The work on drapeui.com, in order. One task at a time: build it, show every page, get a yes,
tick it, move on. Anyone (or any machine) picking this up starts at the first unticked box.

## Rules for every design preview

Each design gets a preview that looks like a real product, built from a real reference. Not
allowed, anywhere:

- sparkle or "AI" icons, decorative glows and coloured shadows the DESIGN.md doesn't ask for
- tinted card footers, cards inside cards, boxes for the sake of boxes
- tabs that hide two switches (the old Email / Push tab)
- secondary buttons that fail contrast
- an app shell that moves when the page changes: the sidebar and top bar stay put, only the
  content changes
- tables without real columns: they need aligned numbers, selection, a header that reads like
  a product's, and pagination

Each preview has three pages (overview, a list, settings), presses on buttons, a transition
between pages, and an action that reports back (toast). All of it on the design's own motion.

## 1. Fix the 11 designs we have, one by one

| # | Design | Reference | Status |
|---|---|---|---|
| 1.1 | Ledger | Stripe dashboard: payments, customers table, settings in sections | done |
| 1.2 | Dusk | Music app for artists (Spotify for Artists): player bar, songs, profile; glow removed from DESIGN.md | done |
| 1.3 | Nightshift | Linear issue tracker: grouped issues, j/k/x/s keys, ⌘K palette, cycles, team settings | done |
| 1.4 | Notebook | Notion: overview and customers kept; settings as a Notion page with select properties | done |
| 1.5 | Paper | Printed magazine: editorial kept; settings as a mail-in subscription coupon | done |
| 1.6 | Terminal | TUI: btop overview with live log, k9s table, vim-style config | done |
| 1.7 | Harbor | Help Scout support inbox: three panes, replies, happiness report, mailbox settings | done |
| 1.8 | Slate | Attio-style CRM: drag-and-drop pipeline, sortable companies grid, stage editor | done |
| 1.9 | Citrus | Luma-style event organiser: countdown, door check-in, event page with poster preview | done |
| 1.10 | Meadow | Hipcamp-style campsite host: arrivals, week-on-site calendar, booking replies, listing editor | done |
| 1.11 | Sorbet | Streaks-style habit tracker: tappable pastel habits, perfect-day celebration, month calendar, new-habit preview | done |

## 2. New designs from the references

Each one: a DESIGN.md in `designs/`, its own preview, a gallery card. References were collected
on Dribbble (2026-12-20); take the style, never copy the shot.

| # | Style | Reference | Status |
|---|---|---|---|
| 2.1 | Neobrutalism | https://dribbble.com/shots/26909451 | todo |
| 2.2 | Glassmorphism | https://dribbble.com/shots/27072441 | todo |
| 2.3 | Bento grid | https://dribbble.com/shots/25960339 | todo |
| 2.4 | 80s retro | https://dribbble.com/shots/26822511 | todo |
| 2.5 | Pixel / retro | https://dribbble.com/shots/26745998 | todo |
| 2.6 | Pastel neumorph | https://dribbble.com/shots/27274551 | todo |
| 2.7 | Monochrome | https://dribbble.com/shots/26908029 | todo |
| 2.8 | Botanical editorial | https://dribbble.com/shots/27958105 | todo |
| 2.9 | Editorial analytics | https://dribbble.com/shots/27811128 | todo |
| 2.10 | Trading terminal | https://dribbble.com/shots/27391480 | todo |
| 2.11 | Swiss | https://dribbble.com/shots/22018152 | todo |
| 2.12 | Claymorphism | https://dribbble.com/shots/27508244 | todo |
| 2.13 | Warm grey | https://dribbble.com/shots/26354558 | todo |
| 2.14 | Futuristic gradient | https://dribbble.com/shots/26790638 | todo |
| 2.15 | Skeuomorphic | https://dribbble.com/shots/26838304 | todo |
| 2.16 | Dark neon | https://dribbble.com/shots/27372540 | todo |
| 2.17 | Playful | https://dribbble.com/shots/27866033 | todo |
| 2.18 | Luxury | https://dribbble.com/shots/27694897 | todo |
| 2.19 | Dark investment | https://dribbble.com/shots/27937629 | todo |
| 2.20 | Clean payments | https://dribbble.com/shots/26446179 | todo |

## 3. awesome-design-md in the gallery

- [ ] Show the designs from awesome-design-md (`npx drapeui apply awesome/<folder>`) in the
      gallery, each with a "from awesome-design-md" label and a link to its source. Try a few
      first and look at what comes out before adding all of them.

## 4. Motion pages

- [x] A floating bottom bar on the recipes pages, like a phone's tab bar: jump to a category,
      back to the top. (`app/(site)/motion/motion-dock.tsx`; done)
- [ ] More recipes and live demos, a few at a time.
