export type Kind = "film" | "pictures" | "layouts" | "papers";
export type Entry = {
  id: string;
  /** The folder it lies in, "" for the top of the drive, "bin" for the bin. */
  in: string;
  /** Where it lay before it went into the bin. */
  was?: string;
  name: string;
  /** A folder has no kind and no size of its own. */
  kind?: Kind;
  mb: number;
  /** Day of 2027, zero and below is last year. */
  day: number;
  by: string;
  pic?: string;
};

export const TOP = "";
export const BIN = "bin";
/** The whole disk in MB. */
export const DISK = 500_000;
export const TODAY = 77;

export const kinds: { id: Kind; name: string; one: string }[] = [
  { id: "film", name: "Film", one: "Film" },
  { id: "pictures", name: "Pictures", one: "Picture" },
  { id: "layouts", name: "Layouts", one: "Layout" },
  { id: "papers", name: "Papers", one: "Paper" },
];

const harbour = "/blocks/dash-files/harbour.webp";
const lighthouse = "/blocks/dash-files/lighthouse.webp";
const salt = "/blocks/dash-files/salt.webp";
const tea = "/blocks/dash-files/tea.webp";
const shore = "/blocks/dash-files/shore.webp";
const bench = "/blocks/dash-files/bench.webp";
const arches = "/blocks/dash-files/arches.webp";
const wall = "/blocks/dash-files/wall.webp";

const folder = (id: string, where: string, name: string, day: number): Entry => ({
  id,
  in: where,
  name,
  mb: 0,
  day,
  by: "Solveig",
});

type Line = [name: string, kind: Kind, mb: number, day: number, by: string, pic?: string];
const files = (where: string, lines: Line[]): Entry[] =>
  lines.map(([name, kind, mb, day, by, pic]) => ({
    id: `${where || "top"} ${name}`,
    in: where,
    name,
    kind,
    mb,
    day,
    by,
    pic,
  }));

export const start: Entry[] = [
  folder("coast", TOP, "Coast calendar", 76),
  folder("tea", TOP, "Tea hills book", 74),
  folder("salt", TOP, "Salt lake film", 77),
  folder("house", TOP, "Concrete house", 69),
  ...files(TOP, [
    ["Lighthouse cover.tif", "pictures", 1_200, 77, "Hamish", lighthouse],
    ["Studio reel.mov", "film", 18_400, 75, "Anouk", salt],
    ["Window poster.svg", "layouts", 800, 74, "Rafiq", harbour],
    ["Price list.pdf", "papers", 12, 71, "Solveig"],
    ["Morning on the bench.tif", "pictures", 900, 68, "Hamish", bench],
    ["Print quotes.pdf", "papers", 8, 64, "Solveig"],
    ["Surf from above.tif", "pictures", 1_400, 61, "Anouk", shore],
    ["Packing list.pdf", "papers", 5, 58, "Rafiq"],
  ]),
  folder("coast-print", "coast", "For the printer", 76),
  folder("coast-old", "coast", "Left out", 52),
  ...files("coast", [
    ["March, harbour.tif", "pictures", 2_600, 76, "Hamish", harbour],
    ["June, surf.tif", "pictures", 2_900, 73, "Hamish", shore],
    ["October, lighthouse.tif", "pictures", 2_400, 72, "Anouk", lighthouse],
    ["Calendar pages.svg", "layouts", 4_700, 76, "Rafiq", harbour],
    ["Captions.pdf", "papers", 15, 70, "Solveig"],
  ]),
  ...files("coast-print", [
    ["Calendar, final.pdf", "layouts", 3_200, 76, "Rafiq", lighthouse],
    ["Cover, final.pdf", "layouts", 1_100, 76, "Rafiq", harbour],
  ]),
  ...files("coast-old", [
    ["Harbour, noon.tif", "pictures", 2_500, 52, "Hamish", harbour],
    ["Surf, second flight.tif", "pictures", 2_700, 50, "Hamish", shore],
  ]),
  folder("tea-raw", "tea", "Camera cards", 47),
  ...files("tea", [
    ["Green slopes.tif", "pictures", 3_100, 74, "Anouk", tea],
    ["Chapter one.svg", "layouts", 5_600, 74, "Rafiq", tea],
    ["Chapter two.svg", "layouts", 6_300, 70, "Rafiq", tea],
    ["Contract with the printer.pdf", "papers", 20, 66, "Solveig"],
  ]),
  ...files("tea-raw", [
    ["Card 1, fog.zip", "pictures", 24_800, 47, "Anouk", tea],
    ["Card 2, sun.zip", "pictures", 21_200, 46, "Anouk", tea],
  ]),
  folder("salt-takes", "salt", "All takes", 77),
  ...files("salt", [
    ["Rough cut 4.mov", "film", 38_500, 77, "Anouk", salt],
    ["Rough cut 3.mov", "film", 36_900, 71, "Anouk", salt],
    ["Title card.svg", "layouts", 600, 75, "Rafiq", salt],
    ["Shot list.pdf", "papers", 10, 60, "Solveig"],
  ]),
  ...files("salt-takes", [
    ["Day 1, dawn.mov", "film", 52_300, 55, "Anouk", salt],
    ["Day 2, wind.mov", "film", 47_800, 56, "Anouk", salt],
    ["Day 3, dusk.mov", "film", 44_100, 77, "Anouk", salt],
  ]),
  ...files("house", [
    ["Arches.tif", "pictures", 2_200, 69, "Hamish", arches],
    ["Bench, ten o'clock.tif", "pictures", 2_300, 67, "Hamish", bench],
    ["Wall, late light.tif", "pictures", 1_800, 67, "Hamish", wall],
    ["Client booklet.svg", "layouts", 1_700, 69, "Rafiq", arches],
    ["Invoice 118.pdf", "papers", 30, 69, "Solveig"],
  ]),
];

const DAYS = 86_400_000;
export const dateOf = (day: number) =>
  day === TODAY
    ? "Today"
    : day === TODAY - 1
      ? "Yesterday"
      : new Date(Date.UTC(2027, 0, 1) + (day - 1) * DAYS).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        });

export const size = (mb: number) =>
  mb === 0
    ? "Empty"
    : mb >= 1000
      ? `${(mb / 1000).toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} GB`
      : `${mb} MB`;

/** Everything inside a folder, however deep. */
export const inside = (all: Entry[], id: string): Entry[] =>
  all.filter((e) => e.in === id).flatMap((e) => (e.kind ? [e] : [e, ...inside(all, e.id)]));
export const weigh = (list: Entry[]) => list.reduce((a, e) => a + e.mb, 0);
export const weightOf = (all: Entry[], e: Entry) => (e.kind ? e.mb : weigh(inside(all, e.id)));

/** The folders from the top down to this one. */
export const pathTo = (all: Entry[], id: string): Entry[] => {
  const e = all.find((x) => x.id === id);
  return e ? [...pathTo(all, e.in), e] : [];
};
export const placeName = (all: Entry[], id: string) =>
  id === BIN ? "Bin" : (all.find((e) => e.id === id)?.name ?? "Shared drive");

/** A folder can not go into itself, and nothing moves to where it already is. */
export const canGo = (all: Entry[], ids: string[], to: string) =>
  ids.some((id) => all.find((e) => e.id === id)?.in !== to) &&
  !ids.some((id) => id === to || pathTo(all, to).some((e) => e.id === id));
