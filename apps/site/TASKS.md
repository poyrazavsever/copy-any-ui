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
| 2.1 | Neobrutalism | https://dribbble.com/shots/26909451 | done (blockprint) |
| 2.2 | Glassmorphism | https://dribbble.com/shots/27072441 | done (frost) |
| 2.3 | Bento grid | https://dribbble.com/shots/25960339 | done (tidepool) |
| 2.4 | 80s retro | https://dribbble.com/shots/26822511 | done (sundown) |
| 2.5 | Pixel / retro | https://dribbble.com/shots/26745998 | in review (gauge) |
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

## 2b. Section previews (heroes and other sections, built as a batch)

The owner asked (2026-12-21) for previews that are not dashboards: five heroes and five other
landing sections, built closely after a reference with its motion, reviewed together. References
from recent.design (Dribbble rate-limited us). Remaining 2.6-2.20 dashboard styles wait until
this batch is reviewed.

| # | Kind | Reference | Status |
|---|---|---|---|
| S1 | Hero: typewriter | recent.design/i/mjy0sgn-dreamvision-typing-app-website | done (ribbon) |
| S2 | Hero: newspaper | recent.design/i/792e5r8-the-blue-hour-newspaper | done (broadsheet) |
| S3 | Hero: spiral portfolio | recent.design/i/75d9sps-n233-agency-hero-exploration | done (orbit) |
| S4 | Hero: waitlist | recent.design/i/4956kld-ship27-waitlist-page | done (parcel) |
| S5 | Hero: type renderer | recent.design/i/kkq4tkf-webgpu-html-text-renderer | done (kern) |
| S6 | Feature accordion | recent.design/i/iw18rhk-doze-feature-section | done (sprout) |
| S7 | Customer stories | recent.design/i/q1jsa1k-cloudflare-customer-story-cards | done (strata) |
| S8 | Footer | recent.design/i/yq2q9mt-meridian-animated-train-footer | done (viaduct) |
| S9 | Product showcase | recent.design/i/0czighg-stripe-press-shelf | done (folio) |
| S10 | Activity / about | recent.design/i/prks09l-contributions-graph-color-theme | done (lattice) |

## 2c. Second section batch: 24 more, to reach 50

The owner loved S1-S10 (2026-12-21) and asked for 24 more distinct sections (3-4 heroes), from
Collect UI, Behance, recent.design and Dribbble, with real care for mobile. References came from
Collect UI categories (collectui.com/designs/<category>-ui-design-inspiration).

| # | Kind | Reference | Status |
|---|---|---|---|
| S11 | Hero: habit coach, striped app frame | collectui hero-section | in review (dewpoint) |
| S12 | Hero: inline mascots in the headline | collectui hero-section | in review (potluck) |
| S13 | Hero: notes agent, integration lines | collectui hero-section | in review (marginalia) |
| S14 | Hero: dot-matrix world clock board | collectui text-effect | in review (splitflap) |
| S15 | Pricing over a landscape | collectui pricing | in review (larch) |
| S16 | Testimonials portrait grid | collectui testimonials | in review (chorus) |
| S17 | FAQ as a chat | collectui faq | in review (murmur) |
| S18 | Sign-up over a painting | collectui sign-up | in review (gouache) |
| S19 | 404 with bezier construction | collectui 404-page | in review (bezier) |
| S20 | Checkout, two panels | collectui checkout | in review (brass) |
| S21 | Chart showcase | collectui statistics | in review (voltage) |
| S22 | Music player: cassette | collectui music-player | in review (cassette) |
| S23 | Week calendar | collectui calendar | in review (docket) |
| S24 | Blog index | collectui blog | in review (dispatch) |
| S25 | Onboarding: connect sources | collectui onboarding | in review (rolodex) |
| S26 | Team list with portraits | collectui about-us | in review (roster) |
| S27 | Focus timer wheel | collectui countdown-timer | in review (tumbler) |
| S28 | Photo wall gallery | collectui gallery | in review (scatter) |
| S29 | Product page | collectui single-product | in review (joinery) |
| S30 | Invoice marked as paid | collectui invoice | in review (tally) |
| S31 | Events list | collectui event-listing | in review (rsvp) |
| S32 | Settings window | collectui settings-page | in review (fernleaf) |
| S33 | Notification stack | collectui notification | in review (chime) |
| S34 | Locations map, survey record | collectui map | in review (fieldbook) |

## 2d. Third section batch: 20 more, to reach 70

The owner asked (2026-12-21) for 20 more distinct sections from Dribbble, Behance and Collect UI,
with care for motion and quality. References came from Collect UI categories
(collectui.com/designs/<category>-ui-design-inspiration); take the style, never copy the shot.

| # | Kind | Reference | Status |
|---|---|---|---|
| S35 | Hero: flight search, boarding pass | collectui flight-search | in review (atlas) |
| S36 | Hero: app launch, sliding phone | collectui mobile-app | in review (pocket) |
| S37 | Hero: studio reel, kinetic type | collectui portfolio | in review (marquee) |
| S38 | Live activities in a phone island | collectui dynamic-island | in review (isle) |
| S39 | Verification code | collectui otp-code | in review (latch) |
| S40 | Direct messages | collectui direct-messaging | in review (parley) |
| S41 | File upload | collectui file-upload | in review (hopper) |
| S42 | Trip itinerary with route map | collectui itinerary | in review (waypoint) |
| S43 | Comment thread | collectui comments | in review (remark) |
| S44 | Delivery tracking | collectui status-update | in review (courier) |
| S45 | Before and after photo grade | collectui image-slider | in review (darkroom) |
| S46 | Changelog | collectui activity-feed | in review (almanac) |
| S47 | Plan comparison table | collectui table | in review (versus) |
| S48 | Speaker badge on a lanyard | collectui user-profile | in review (lanyard) |
| S49 | Wallet | collectui e-wallet | in review (billfold) |
| S50 | Stay booking, date range | collectui date-picker | in review (lodge) |
| S51 | Job board | collectui job-listing | in review (guild) |
| S52 | Contact form | collectui contact-us | in review (postmark) |
| S53 | Survey, one question at a time | collectui form | in review (riddle) |
| S54 | Palette generator | collectui color-picker | in review (prism) |

## 2e. Fourth section batch: 20 more, to reach 90

The owner asked (2026-12-21) for 20 more, then stopped the first attempt: its specs were written
from category names alone and looked generic. Rule from then on: **no design without a concrete
reference shot.** Each row below names the one shot the design takes its style from (palette, type,
layout, shapes, mood); never copy the shot, and draw our own art (no photos, logos, real brands,
real clubs or artworks). A video-call section was dropped: every reference for it depends on photos
of people.

| # | Kind | Reference | Status |
|---|---|---|---|
| S55 | Leaderboard | https://dribbble.com/shots/27718857 | in review (podium) |
| S56 | Cinema seat picker | https://dribbble.com/shots/26913481 | in review (matinee) |
| S57 | Kanban board | https://dribbble.com/shots/26563282 | in review (trellis) |
| S58 | Command palette | https://dribbble.com/shots/27739109 | in review (beacon) |
| S59 | Grocery cart | https://dribbble.com/shots/27865122 | in review (basket) |
| S60 | Recipe | https://dribbble.com/shots/26510669 | in review (larder) |
| S61 | E-reader | https://dribbble.com/shots/25472131 | in review (quire) |
| S62 | Breathing exercise | https://dribbble.com/shots/25514481 | in review (exhale) |
| S63 | Flashcards | https://dribbble.com/shots/27503683 | in review (cue) |
| S64 | Plant care | https://dribbble.com/shots/26811489 | in review (terrarium) |
| S65 | Roadmap timeline | https://dribbble.com/shots/11958643 | in review (trailhead) |
| S66 | Integrations | https://dribbble.com/shots/27461229 | in review (switchboard) |
| S67 | Podcast episode | https://dribbble.com/shots/27956647 | in review (wavelength) |
| S68 | API playground | https://dribbble.com/shots/23041429 | in review (relay) |
| S69 | Live auction (UI only, our own art) | https://dribbble.com/shots/22775171 | in review (gavel) |
| S70 | Product customizer hero | https://dribbble.com/shots/27526023 | in review (swatch) |
| S71 | Match centre (invented clubs) | https://dribbble.com/shots/27462094 | in review (fixture) |
| S72 | Video editor timeline | https://dribbble.com/shots/16932506 | in review (splice) |
| S73 | Festival line-up hero | https://dribbble.com/shots/27913532 | in review (lineup) |
| S74 | Mortgage calculator | https://dribbble.com/shots/27571815 | in review (abode) |

## 3. awesome-design-md in the gallery

- [ ] Show the designs from awesome-design-md (`npx drapeui apply awesome/<folder>`) in the
      gallery, each with a "from awesome-design-md" label and a link to its source. Try a few
      first and look at what comes out before adding all of them.

## 4. Motion pages

- [x] A floating bottom bar on the recipes pages, like a phone's tab bar: jump to a category,
      back to the top. (`app/(site)/motion/motion-dock.tsx`; done)
- [ ] More recipes and live demos, a few at a time.

## 4c. Motion page: new topics (built as a batch, 2026-12-21)

The owner asked for many more motion demos of common components, from Collect UI and similar
references, verified by me and reviewed in bulk: popups, dropdowns, sliders, progress, tables,
infographics, accordions, icons, many more loaders, more text effects and background patterns.

| Topic key | Name | Demos | Status |
|---|---|---|---|
| loaders | Loaders | 14 | in review |
| popup | Popups and popovers | 12 | in review |
| dropdown | Dropdowns and menus | 10 | in review |
| slider | Sliders and carousels | 12 | in review |
| progress | Progress | 10 | in review |
| table | Tables | 9 | in review |
| infographic | Infographics | 10 | in review |
| accordion | Accordions | 9 | in review |
| icon | Animated icons | 13 | in review |
| text, background | More text effects and patterns | 17 | in review |

