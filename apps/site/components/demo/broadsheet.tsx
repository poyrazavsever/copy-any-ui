"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { at, type Page } from "./parts";

/*
 * Broadsheet: the front page of a paper that only prints quiet news. Newsprint, black ink, a
 * huge serif masthead whose O is a slowly waxing moon, rules everywhere, justified columns.
 */

type Story = {
  section: string;
  page: string;
  teaser: string;
  head: string;
  deck: string;
  by: string;
  body: string[];
};

const STORIES: Story[] = [
  {
    section: "Weather",
    page: "A2",
    teaser: "Fog stays put for a third morning",
    head: "Fog Declines to Leave the Harbour, Citing Unfinished Business",
    deck: "Ferries run on the horn and on good faith. Forecasters now expect it to stay for the regatta, and possibly the bake sale.",
    by: "By Ada Merriweather · Harbour desk",
    body: [
      "The fog arrived on Thursday at a little after six and has shown no interest in going anywhere since. By Saturday it had settled over the breakwater in a manner one fisherman described as \u201cpractically residential.\u201d",
      "Harbourmaster Tobias Lund said the port had adapted. Boats leave on the half hour, sound their horns twice and are trusted to come back. All fourteen did so yesterday, one with an extra crate of mackerel nobody could account for.",
      "The Met office gives the fog a sixty per cent chance of lifting by Tuesday, though it gave the same figure on Friday. Residents have begun leaving the porch lights on at noon. \u201cIt\u2019s not unpleasant,\u201d said Mrs. Odile Brand, 81, from her bench on the quay. \u201cIt just means you meet people a little later than usual, and closer.\u201d",
      "The regatta committee will meet on Monday to decide whether a race can be held in conditions where the finish line cannot be seen from the start. A vote is expected to be close, and conducted mostly by ear.",
    ],
  },
  {
    section: "Neighbours",
    page: "A4",
    teaser: "Ladder borrowed in 2009 returned",
    head: "Man on Alder Street Returns a Ladder He Borrowed in 2009",
    deck: "The ladder, a six-rung aluminium model, came back with a note, a fresh coat of paint and a jar of plum jam.",
    by: "By Felix Okonjo · Local",
    body: [
      "At 8:14 on Sunday morning, Gerald Pike, 67, carried a stepladder the forty metres from number 12 to number 31 Alder Street and leaned it carefully against the hedge, where it had last stood during the spring of 2009.",
      "\u201cI kept meaning to,\u201d Mr. Pike said. \u201cThen it became the thing I kept meaning to do, and that is a hard thing to stop being.\u201d The ladder had been used, by his count, for nine gutters, two kites and one cat.",
      "Its owner, Ruth Haldane, said she had long since bought another ladder and had forgotten the first one entirely, but was glad to have it back. She has offered Mr. Pike the use of either, at no particular deadline.",
      "Neighbours report that the jam is excellent.",
    ],
  },
  {
    section: "Science",
    page: "B1",
    teaser: "Every star over the allotments counted",
    head: "Allotment Astronomer Counts Every Star Above the Leeks: 2,114",
    deck: "A recount is planned for Thursday if the sky allows. Cloud cover has been asked to keep the evening free.",
    by: "By Priya Castellane · Science",
    body: [
      "Wren Abbott has kept plot 9 at the Millbrook allotments for twenty-two years, and for the last four of them she has stayed after dark on clear nights with a folding chair, a red torch and a tally counter borrowed from the cricket club.",
      "On Tuesday she finished. Working in squares marked out by the bean poles, she counted 2,114 stars visible to the naked eye above the site, not including two satellites and what she believes was an owl.",
      "Dr. Henrik Saule of the county observatory said the figure was \u201centirely plausible for a dark rural sky\u201d and that he would very much like to borrow the method. The allotment committee has voted to turn off the shed light from now on.",
      "Ms. Abbott says she will count again in the spring, when the leeks are lower.",
    ],
  },
  {
    section: "Lost & found",
    page: "C3",
    teaser: "Library cat named head of returns",
    head: "Library Cat Named Head of Returns After Eleven Years on the Desk",
    deck: "Marmalade, a ginger tom of uncertain age, takes up the post on Monday. His first act was to lie down on it.",
    by: "By Hollis Varga · Town",
    body: [
      "The Eastgate branch library has appointed its cat, Marmalade, as head of returns, formalising a position he has held in practice since he walked in during a thunderstorm in 2015 and declined to leave.",
      "Librarian June Ashworth said the appointment changed very little. \u201cHe already sits on the returns trolley. Now there is a small brass sign that says he is allowed to.\u201d Late fees, she added, remain the responsibility of the humans.",
      "Patrons have been asked not to place books on Marmalade, even when he is in the way. Overdue books returned this week will be stamped with a paw, at the cat\u2019s discretion.",
      "The library is open Tuesday to Saturday. Marmalade keeps his own hours.",
    ],
  },
  {
    section: "Arts",
    page: "D1",
    teaser: "Brass band plays the same eight bars until dusk",
    head: "Brass Band Rehearses the Same Eight Bars Until Dusk, and No One Minds",
    deck: "The Saltmarsh Silver Band has been on bar 41 since Wednesday. The town has started humming along.",
    by: "By Marguerite Doll · Arts",
    body: [
      "There is a key change at bar 41 of the overture the Saltmarsh Silver Band will play at the winter concert, and it has been giving the second cornets trouble since the first rehearsal in October.",
      "On Wednesday conductor Ivo Penrose decided they would play it until it was right. They played it until the light went. They came back on Thursday and played it until the light went again.",
      "Neighbours of the band hall say they have grown fond of the eight bars, and several now whistle them at the bus stop, mostly in the wrong key. \u201cWe\u2019re all on the same journey,\u201d said one.",
      "The concert is on the 19th. Tickets are four pounds and a mince pie is included.",
    ],
  },
];

const SIDE = {
  section: "Coast",
  head: "Tide Comes In on Time for the 4,018th Day Running",
  deck: "Officials describe the streak as \u201cextremely on brand.\u201d",
  body: [
    "The tide at Pellow Sands came in at 6:42 yesterday evening, as the tables said it would, extending a run of punctual arrivals that local records trace back to the summer of 2015.",
    "Lifeguard Sami Roche, who keeps the log, said he no longer finds it surprising but still writes it down. \u201cSomeone should,\u201d he said. The tide is expected again at 7:31 tonight.",
    "Beachgoers are reminded that the tide also goes out, reliably, about six hours later.",
  ],
};

const CSS = `
.broadsheet-settle{transform-origin:50% 0;animation:broadsheet-settle 1100ms cubic-bezier(.22,1,.36,1) both}
@keyframes broadsheet-settle{from{opacity:0;transform:perspective(1400px) rotateX(24deg) rotate(-2.5deg) scale(.92) translateY(40px)}}
.broadsheet-set{animation:broadsheet-set 700ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--drape-index,0) * 110ms + 450ms)}
@keyframes broadsheet-set{from{opacity:0;transform:translateY(8px);filter:blur(2px)}}
.broadsheet-ink{animation:broadsheet-ink 420ms cubic-bezier(.22,1,.36,1) both}
@keyframes broadsheet-ink{from{opacity:0;transform:translateY(6px);filter:blur(1.5px)}}
.broadsheet-shade{transform:translateX(30px);animation:broadsheet-phase 18s linear infinite}
@keyframes broadsheet-phase{from{transform:translateX(-96px)}to{transform:translateX(96px)}}
.broadsheet-ul{background:linear-gradient(currentColor,currentColor) 0 100%/0% 1px no-repeat;transition:background-size 260ms cubic-bezier(.22,1,.36,1)}
.broadsheet-tease:hover .broadsheet-ul,.broadsheet-tease[aria-pressed="true"] .broadsheet-ul{background-size:100% 1px}
@media (prefers-reduced-motion: reduce){
  .broadsheet-settle,.broadsheet-set,.broadsheet-ink,.broadsheet-shade{animation:none}
}
`;

const PAPER = "bg-[#F3EFE4] dark:bg-[#1A1916]";
const MONO = "font-mono text-[9px] tracking-[0.12em] uppercase";
const RULE = "border-[#161412]/25 dark:border-[#ECE6D7]/25";

function Moon() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className="mx-[0.02em] inline-block size-[0.74em] translate-y-[0.02em] align-baseline"
    >
      <defs>
        <clipPath id={`${id}-disc`}>
          <circle cx="50" cy="50" r="41" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" />
      <g clipPath={`url(#${id}-disc)`}>
        <rect width="100" height="100" className="fill-[#2D4A93] dark:fill-[#C9D3F0]" />
        <circle cx="38" cy="36" r="9" className="fill-[#3D5CA8] dark:fill-[#AFBDE4]" />
        <circle cx="62" cy="60" r="12" className="fill-[#284282] dark:fill-[#B6C3E8]" />
        <circle cx="34" cy="66" r="5" className="fill-[#3D5CA8] dark:fill-[#AFBDE4]" />
        <circle cx="66" cy="30" r="4" className="fill-[#284282] dark:fill-[#B6C3E8]" />
        <circle
          cx="50"
          cy="50"
          r="44"
          className="broadsheet-shade fill-[#E4DFD2] dark:fill-[#2A2925]"
        />
      </g>
    </svg>
  );
}

export function BroadsheetShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [lead, setLead] = useState(0);
  // Headlines set in with a stagger once; later swaps ink in quickly instead.
  const [swapped, setSwapped] = useState(false);
  const set = swapped ? "" : "broadsheet-set";
  const s = STORIES[lead];

  return (
    <div className="relative h-[38rem] overflow-hidden bg-[#E7E2D6] text-foreground dark:bg-[#0F0E0C]">
      <style href="broadsheet-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-x-hidden overflow-y-auto px-3 pt-4 @xl:px-6 @3xl:px-10">
        <article
          className={cn(
            PAPER,
            "broadsheet-settle relative mx-auto max-w-[60rem] px-4 pt-3 pb-10 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_18px_40px_-18px_rgba(40,30,10,0.35)] @xl:px-6 dark:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)]",
          )}
        >
          {/* the fold */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-[56%] hidden w-10 bg-[linear-gradient(90deg,transparent,rgba(0,0,0,0.05)_45%,rgba(255,255,255,0.35)_52%,transparent)] @3xl:block dark:bg-[linear-gradient(90deg,transparent,rgba(0,0,0,0.35)_45%,rgba(255,255,255,0.04)_52%,transparent)]"
          />

          <div
            className={cn(
              MONO,
              RULE,
              "broadsheet-set flex justify-between gap-4 border-b pb-1.5 text-muted-foreground",
            )}
            style={at(0)}
          >
            <span>Est. 1911 · Printed by lamplight</span>
            <span className="hidden @2xl:inline">“All the news that kept until morning”</span>
            <span className="hidden @xl:inline">Late quiet edition</span>
          </div>

          <h1
            aria-label="The Night Owl"
            className="broadsheet-set py-1 text-center font-heading text-[clamp(2.2rem,11.5cqw,6.4rem)] leading-[1] font-medium tracking-[-0.025em] whitespace-nowrap"
            style={at(1)}
          >
            The Night <Moon />
            wl
          </h1>

          <div
            className={cn(
              MONO,
              RULE,
              "broadsheet-set flex flex-wrap justify-between gap-x-4 border-y-[3px] border-double py-1",
            )}
            style={at(2)}
          >
            <span>Vol. CXV · No. 355</span>
            <span>Monday, December 21, 2026</span>
            <span className="hidden @xl:inline">Moon: waxing, 63%</span>
            <span>Price: one good morning</span>
          </div>

          <nav
            aria-label="Sections"
            className={cn(
              RULE,
              "broadsheet-set grid grid-cols-2 border-b @2xl:grid-cols-5 @2xl:divide-x @2xl:divide-[#161412]/20 dark:@2xl:divide-[#ECE6D7]/20",
            )}
            style={at(3)}
          >
            {STORIES.map((x, i) => (
              <button
                key={x.section}
                type="button"
                aria-pressed={i === lead}
                onClick={() => {
                  setLead(i);
                  setSwapped(true);
                }}
                className="broadsheet-tease px-2 py-2 text-left last:col-span-2 @2xl:last:col-span-1"
              >
                <span
                  className={cn(MONO, "flex items-center justify-between text-muted-foreground")}
                >
                  <span className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "size-[5px] transition-colors",
                        i === lead ? "bg-foreground" : "border border-current",
                      )}
                    />
                    {x.section}
                  </span>
                  <span>{x.page}</span>
                </span>
                <span className="mt-1 block text-[12px] leading-[1.3]">
                  <span className="broadsheet-ul">{x.teaser}</span>
                </span>
              </button>
            ))}
          </nav>

          <div className="mt-4 grid gap-5 @3xl:grid-cols-[1fr_15rem]">
            <section key={lead} className="broadsheet-ink min-w-0">
              <p className={cn(MONO, "text-muted-foreground")}>{s.section}</p>
              <h2
                className={cn(
                  set,
                  "mt-1 font-heading text-[1.6rem] leading-[1.06] font-medium tracking-[-0.01em] text-balance @3xl:text-[2.1rem]",
                )}
                style={at(4)}
              >
                {s.head}
              </h2>
              <p
                className={cn(set, "mt-2 text-[14px] leading-[1.35] italic text-balance")}
                style={at(5)}
              >
                {s.deck}
              </p>
              <p
                className={cn(MONO, RULE, set, "mt-2 border-b pb-2 text-muted-foreground")}
                style={at(6)}
              >
                {s.by}
              </p>
              <div
                className={cn(
                  set,
                  "mt-3 columns-1 gap-5 text-[11.5px] leading-[1.42] [column-rule:1px_solid_color-mix(in_oklab,currentColor_18%,transparent)] @xl:columns-2 @3xl:columns-3",
                )}
                style={at(7)}
              >
                {s.body.map((p, i) => (
                  <p
                    key={p.slice(0, 16)}
                    lang="en"
                    className={cn(
                      "mb-2 text-justify hyphens-auto",
                      i === 0 &&
                        "first-letter:float-left first-letter:mt-[0.06em] first-letter:mr-1.5 first-letter:font-heading first-letter:text-[3.5em] first-letter:leading-[0.8] first-letter:font-semibold",
                    )}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </section>

            <aside
              className={cn(
                RULE,
                "broadsheet-set min-w-0 border-t pt-4 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-5",
              )}
              style={at(5)}
            >
              <p className={cn(MONO, "text-muted-foreground")}>{SIDE.section}</p>
              <h3 className="mt-1 font-heading text-[1.3rem] leading-[1.1] font-medium">
                {SIDE.head}
              </h3>
              <p className="mt-1.5 text-[12.5px] italic">{SIDE.deck}</p>
              <div className={cn(RULE, "mt-2 border-t pt-2 text-[11.5px] leading-[1.42]")}>
                {SIDE.body.map((p) => (
                  <p key={p.slice(0, 16)} lang="en" className="mb-2 text-justify hyphens-auto">
                    {p}
                  </p>
                ))}
              </div>
              <p className={cn(MONO, RULE, "mt-3 border-t pt-1.5 text-muted-foreground")}>
                Tide tables, A6 · Crossword, D8
              </p>
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
}
