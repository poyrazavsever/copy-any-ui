import type { ReactNode } from "react";

type Tone =
  "coral" | "amber" | "leaf" | "teal" | "sky" | "ink" | "plum" | "rose" | "paper" | "coal";

export interface App {
  name: string;
  does: string;
  /** Extra words the search answers to. */
  tags: string;
  tone: Tone;
  /** Glyph colour on the pale tiles; the others draw in white. */
  tint?: Tone;
  glyph: ReactNode;
}

// Invented apps with glyphs drawn for this block, on a 48 grid. `.5` opacity parts are the second tone.
const half = 0.5;
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 4.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Seven to a row, front row first. */
export const apps: App[] = [
  {
    name: "Envolo",
    does: "Files every email next to the person who sent it.",
    tags: "mail inbox",
    tone: "paper",
    tint: "coral",
    glyph: (
      <>
        <path d="M7 14h34v21a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z" opacity={half} />
        <path d="M7 13a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3L24 27Z" />
      </>
    ),
  },
  {
    name: "Murmur",
    does: "Posts updates in the channel that asked for them.",
    tags: "chat messages team",
    tone: "leaf",
    glyph: (
      <>
        <path d="M24 8c10 0 18 6.3 18 14.500S34 37 24 37c-1.8 0-3.5-.2-5.1-.6L10 41l1.9-7.800C8.3 30.5 6 26.7 6 22.5 6 14.3 14 8 24 8Z" />
        <g className="cut">
          <circle cx="16" cy="22.5" r="2.6" />
          <circle cx="24" cy="22.5" r="2.6" />
          <circle cx="32" cy="22.5" r="2.6" />
        </g>
      </>
    ),
  },
  {
    name: "Dayloom",
    does: "Books meetings around the ones you already have.",
    tags: "calendar schedule",
    tone: "coal",
    glyph: (
      <>
        <path d="M8 19h32v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" opacity={half} />
        <path d="M12 9h24a4 4 0 0 1 4 4v3H8v-3a4 4 0 0 1 4-4Z" />
        <rect x="25" y="26" width="9" height="9" rx="2.5" />
      </>
    ),
  },
  {
    name: "Sumly",
    does: "Sends the invoice when the job is marked done.",
    tags: "invoices money billing accounting",
    tone: "sky",
    glyph: (
      <>
        <circle cx="19" cy="29" r="12" opacity={half} />
        <circle cx="29" cy="19" r="12" />
      </>
    ),
  },
  {
    name: "Foldwise",
    does: "Keeps contracts and files in the right folder.",
    tags: "files documents storage",
    tone: "amber",
    glyph: (
      <>
        <path d="M6 14a4 4 0 0 1 4-4h9l5 5h14a4 4 0 0 1 4 4v4H6Z" opacity={half} />
        <path d="M6 21h36v14a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" />
      </>
    ),
  },
  {
    name: "Ringlet",
    does: "Logs calls with a summary you can skim.",
    tags: "phone calls voice",
    tone: "teal",
    glyph: (
      <>
        <path d="M15 8c2 0 3 1 3.6 3l1.6 5c.4 1.4 0 2.7-1 3.600L16.5 22c2 4 5.5 7.5 9.5 9.500l2.4-2.700c.9-1 2.2-1.4 3.6-1l5 1.600c2 .6 3 1.6 3 3.6 0 4-3.3 7-7.3 7C19.5 40 8 28.5 8 15.3 8 11.3 11 8 15 8Z" />
        <path d="M28 9c6 .5 10.5 5 11 11" {...line} opacity={half} />
      </>
    ),
  },
  {
    name: "Stackle",
    does: "Moves the card when the work moves.",
    tags: "boards tasks projects",
    tone: "paper",
    tint: "ink",
    glyph: (
      <>
        <path d="M24 22 42 31 24 40 6 31Z" opacity={half} />
        <path d="M24 8 42 17 24 26 6 17Z" />
      </>
    ),
  },
  {
    name: "Basketeer",
    does: "Turns shop orders into packing lists.",
    tags: "shop orders store commerce",
    tone: "coral",
    glyph: (
      <>
        <path d="M15 20 21 8M33 20 27 8" {...line} opacity={half} />
        <path d="M6 18h36l-3.6 19a4 4 0 0 1-4 3H13.600a4 4 0 0 1-4-3Z" />
      </>
    ),
  },
  {
    name: "Nimbo",
    does: "Backs up everything once an hour.",
    tags: "cloud storage backup files",
    tone: "sky",
    glyph: (
      <>
        <circle cx="31" cy="20" r="10" opacity={half} />
        <path d="M14 38a9 9 0 0 1-1-18 11 11 0 0 1 21 3 7.6 7.6 0 0 1 0 15Z" />
      </>
    ),
  },
  {
    name: "Beaconry",
    does: "Wakes the right person, and only them.",
    tags: "alerts monitoring uptime",
    tone: "rose",
    glyph: (
      <>
        <circle cx="24" cy="24" r="17" opacity={half} />
        <circle cx="24" cy="24" r="8" />
      </>
    ),
  },
  {
    name: "Inkwright",
    does: "Collects signatures without a printer.",
    tags: "sign signature contracts documents",
    tone: "paper",
    tint: "plum",
    glyph: (
      <>
        <path d="M8 40h32" {...line} opacity={half} />
        <path d="M12 33 15 22 31 6l9 9-16 16Z" />
      </>
    ),
  },
  {
    name: "Chartle",
    does: "Draws Monday's report on Sunday night.",
    tags: "reports analytics charts numbers",
    tone: "ink",
    glyph: (
      <>
        <rect x="7" y="25" width="9" height="15" rx="2.5" opacity={half} />
        <rect x="19.5" y="17" width="9" height="23" rx="2.5" opacity={0.75} />
        <rect x="32" y="8" width="9" height="32" rx="2.5" />
      </>
    ),
  },
  {
    name: "Sprigg",
    does: "Grows the mailing list from new signups.",
    tags: "newsletter mail marketing",
    tone: "leaf",
    glyph: (
      <>
        <path d="M24 42V24" {...line} />
        <path d="M24 27C10 27 7 18 7 10c11 0 17 6 17 17Z" />
        <path d="M24 31c0-9 5-15 17-15 0 9-5 15-17 15Z" opacity={half} />
      </>
    ),
  },
  {
    name: "Lockett",
    does: "Hands out logins and takes them back.",
    tags: "passwords security login",
    tone: "coal",
    glyph: (
      <>
        <path d="M15 22v-6a9 9 0 0 1 18 0v6" {...line} opacity={half} />
        <rect x="9" y="20" width="30" height="21" rx="5" />
      </>
    ),
  },
  {
    name: "Tempora",
    does: "Counts hours so nobody fills in a sheet.",
    tags: "time tracking hours",
    tone: "plum",
    glyph: (
      <>
        <path d="M10 7h28c0 9-5 13-14 17C15 20 10 16 10 7Z" />
        <path d="M10 41h28c0-9-5-13-14-17-9 4-14 8-14 17Z" opacity={half} />
      </>
    ),
  },
  {
    name: "Formico",
    does: "Turns form answers into new records.",
    tags: "forms survey",
    tone: "amber",
    glyph: (
      <>
        <rect x="7" y="9" width="34" height="13" rx="4" />
        <rect x="7" y="26" width="34" height="13" rx="4" opacity={half} />
      </>
    ),
  },
  {
    name: "Orbita",
    does: "Keeps every contact the same everywhere.",
    tags: "contacts crm people sync",
    tone: "ink",
    glyph: (
      <>
        <ellipse
          cx="24"
          cy="24"
          rx="19"
          ry="8"
          {...line}
          opacity={half}
          transform="rotate(-28 24 24)"
        />
        <circle cx="24" cy="24" r="8" />
      </>
    ),
  },
  {
    name: "Framewell",
    does: "Drops approved designs into the task.",
    tags: "design images",
    tone: "rose",
    glyph: (
      <>
        <path d="M8 8h16v16H8Z" opacity={half} />
        <circle cx="32" cy="16" r="8" />
        <path d="M8 40 16 25l8 15Z" />
        <rect x="26" y="26" width="14" height="14" rx="2" opacity={half} />
      </>
    ),
  },
  {
    name: "Waymarkr",
    does: "Tells customers when the van is close.",
    tags: "maps delivery routes",
    tone: "paper",
    tint: "leaf",
    glyph: (
      <>
        <ellipse cx="24" cy="39" rx="12" ry="4" opacity={half} />
        <path d="M24 5c8 0 13 5.8 13 13 0 9-13 21-13 21S11 27 11 18C11 10.8 16 5 24 5Z" />
        <circle className="cut" cx="24" cy="18" r="4.5" />
      </>
    ),
  },
  {
    name: "Voxie",
    does: "Writes down what the meeting decided.",
    tags: "voice notes meeting transcript",
    tone: "coral",
    glyph: (
      <>
        <path d="M9 20v8M39 20v8" {...line} opacity={half} />
        <path d="M16.5 14v20M31.5 14v20M24 8v32" {...line} />
      </>
    ),
  },
  {
    name: "Haloop",
    does: "Repeats the boring steps on schedule.",
    tags: "automation repeat",
    tone: "teal",
    glyph: (
      <>
        <path d="M40 24a16 16 0 0 1-28 10.5" {...line} opacity={half} />
        <path d="M8 24A16 16 0 0 1 36 13.500M37 6v8.500h-8.5" {...line} />
      </>
    ),
  },
  {
    name: "Gridlet",
    does: "Reads and writes the sheet you never replaced.",
    tags: "spreadsheet table data",
    tone: "leaf",
    glyph: (
      <>
        <rect x="8" y="8" width="14" height="14" rx="3" />
        <rect x="26" y="8" width="14" height="14" rx="3" opacity={half} />
        <rect x="8" y="26" width="14" height="14" rx="3" opacity={half} />
        <rect x="26" y="26" width="14" height="14" rx="3" />
      </>
    ),
  },
  {
    name: "Tapster",
    does: "Matches card payments to open orders.",
    tags: "payments money cards",
    tone: "coal",
    glyph: (
      <>
        <rect x="5" y="11" width="38" height="26" rx="5" opacity={half} />
        <path d="M5 17h38v7H5Z" />
      </>
    ),
  },
  {
    name: "Moonrow",
    does: "Holds messages until morning.",
    tags: "focus quiet night messages",
    tone: "plum",
    glyph: (
      <>
        <path d="M40 28A17 17 0 1 1 20 8a14 14 0 0 0 20 20Z" />
        <circle cx="34" cy="14" r="4" opacity={half} />
      </>
    ),
  },
  {
    name: "Bricksby",
    does: "Ships the release notes with the release.",
    tags: "code developer releases",
    tone: "amber",
    glyph: (
      <>
        <rect x="6" y="10" width="21" height="12" rx="3" />
        <rect x="30" y="10" width="12" height="12" rx="3" opacity={half} />
        <rect x="6" y="26" width="12" height="12" rx="3" opacity={half} />
        <rect x="21" y="26" width="21" height="12" rx="3" />
      </>
    ),
  },
  {
    name: "Emberly",
    does: "Flags customers who have gone quiet.",
    tags: "support customers retention",
    tone: "paper",
    tint: "amber",
    glyph: (
      <>
        <path
          d="M25 5c2 9 13 13 13 24a14 14 0 0 1-28 0c0-6 3-9 6-12 1 4 3 5 4 5 0-7 1-12 5-17Z"
          opacity={half}
        />
        <path d="M24 25c1 4 7 6 7 11a7 7 0 0 1-14 0c0-5 6-7 7-11Z" />
      </>
    ),
  },
  {
    name: "Loopine",
    does: "Asks for feedback at the right moment.",
    tags: "reviews feedback survey",
    tone: "sky",
    glyph: (
      <path
        d="M24 24c-4-6-7-8-10.5-8a8 8 0 0 0 0 16c3.5 0 6.5-2 10.5-8s7-8 10.5-8a8 8 0 0 1 0 16C31 32 28 30 24 24Z"
        {...line}
      />
    ),
  },
  {
    name: "Trailo",
    does: "Shows who changed what, and when.",
    tags: "history audit log",
    tone: "rose",
    glyph: (
      <>
        <path d="M12 36c14 0 0-22 24-24" {...line} opacity={half} />
        <circle cx="12" cy="36" r="6" />
        <circle cx="36" cy="12" r="6" />
      </>
    ),
  },
];
