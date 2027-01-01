/** A part of the file: left, top, width and height as shares of it. */
type Cut = [number, number, number, number];
type File = { src: string; w: number; h: number };
export type Picture = { id: string; title: string; file: File; cut: Cut; ratio: number };

export const INCLUDED = 12;
export const EXTRA = 18;

const files = {
  row: { src: "/blocks/dash-proofs/row.webp", w: 1300, h: 803 },
  cliffs: { src: "/blocks/dash-proofs/cliffs.webp", w: 1400, h: 865 },
  fell: { src: "/blocks/dash-proofs/fell.webp", w: 1400, h: 865 },
  lake: { src: "/blocks/dash-proofs/lake.webp", w: 1100, h: 700 },
  boathouse: { src: "/blocks/dash-proofs/boathouse.webp", w: 1400, h: 1100 },
  redHouse: { src: "/blocks/dash-proofs/red-house.webp", w: 1400, h: 1100 },
  logHut: { src: "/blocks/dash-proofs/log-hut.webp", w: 1300, h: 1021 },
  snow: { src: "/blocks/dash-proofs/lodge-snow.webp", w: 933, h: 1400 },
  fog: { src: "/blocks/dash-proofs/fog.webp", w: 1400, h: 933 },
  harbour: { src: "/blocks/dash-proofs/harbour.webp", w: 1000, h: 1000 },
  light: { src: "/blocks/dash-proofs/lighthouse.webp", w: 1400, h: 858 },
  falls: { src: "/blocks/dash-proofs/falls.webp", w: 1400, h: 847 },
  shore: { src: "/blocks/dash-proofs/shore.webp", w: 787, h: 1400 },
  gables: { src: "/blocks/dash-proofs/gables.webp", w: 1200, h: 700 },
  pond: { src: "/blocks/dash-proofs/pond.webp", w: 1200, h: 700 },
  bath: { src: "/blocks/dash-proofs/bath.webp", w: 1400, h: 1284 },
} satisfies Record<string, File>;

/** Some files come twice: once whole, later as a closer or an upright frame from the same spot. */
const taken: [string, File, Cut?][] = [
  ["The boathouse", files.boathouse],
  ["Three cabins on the lake", files.row],
  ["Forest in fog", files.fog],
  ["Lodge in the snow", files.snow],
  ["Red house on the moor", files.redHouse],
  ["The harbour", files.harbour],
  ["Cliffs, late morning", files.cliffs],
  ["Log hut", files.logHut],
  ["The lighthouse", files.light],
  ["Gables at dusk", files.gables],
  ["Where sand and water meet", files.shore],
  ["Lodge, lights on", files.snow, [0, 0.3, 1, 0.42]],
  ["The waterfall", files.falls],
  ["The boathouse, upright", files.boathouse, [0.3, 0, 0.58, 1]],
  ["House by the pond", files.pond],
  ["Bath with a view", files.bath],
  ["The mountain", files.fell],
  ["Red house, close", files.redHouse, [0.3, 0.12, 0.56, 0.5]],
  ["The lighthouse, upright", files.light, [0.42, 0, 0.5, 1]],
  ["Green water", files.lake],
  ["Cliffs, upright", files.cliffs, [0.1, 0, 0.46, 1]],
  ["Harbour, the red houses", files.harbour, [0, 0.36, 1, 0.5]],
  ["The mountain, wide", files.fell, [0, 0.08, 1, 0.58]],
  ["Waves from above", files.shore, [0.2, 0.28, 0.8, 0.45]],
];

export const pictures: Picture[] = taken.map(([title, file, cut = [0, 0, 1, 1]], i) => ({
  id: String(i + 1).padStart(2, "0"),
  title,
  file,
  cut,
  ratio: (file.w * cut[2]) / (file.h * cut[3]),
}));

export const pictureOf = (id: string) => pictures.find((p) => p.id === id) ?? pictures[0];

/** What the client did the last time. */
export const earlier = {
  chosen: ["01", "04", "05", "08", "10"],
  unsure: ["06", "09", "19"],
  notes: { "05": "Could the sky be a little warmer?" } as Record<string, string>,
};
