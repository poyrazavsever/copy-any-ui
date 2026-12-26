export type FormId =
  "spumellaria" | "nassellaria" | "acantharia" | "phaeodaria" | "diatom" | "coccolith";

export type Form = {
  id: FormId;
  name: string;
  size: string;
  made: string;
  text: string;
  room: string;
  minutes: number;
  still: string;
};

/** In the order of the rooms. */
export const forms: Form[] = [
  {
    id: "spumellaria",
    name: "Spumellaria",
    size: "0.15 mm",
    made: "Glass",
    text: "Radiolarians that build in balls. One lattice sits inside another, and straight beams hold them apart.",
    room: "Climb into a shell four metres wide and look out through its windows.",
    minutes: 15,
    still: "/blocks/museum/spumellaria.webp",
  },
  {
    id: "nassellaria",
    name: "Nassellaria",
    size: "0.2 mm",
    made: "Glass",
    text: "Radiolarians with a top and a bottom. The small head grows first, then the chest, then the skirt.",
    room: "Ninety bells in a row, from the narrowest skirt to the widest.",
    minutes: 10,
    still: "/blocks/museum/nassellaria.webp",
  },
  {
    id: "acantharia",
    name: "Acantharia",
    size: "0.3 mm",
    made: "Strontium sulfate",
    text: "Twenty spines, always in five rings of four. After death they dissolve in the sea and leave almost no fossils.",
    room: "Twenty Spines, this spring’s exhibition. Turn the big one by hand.",
    minutes: 20,
    still: "/blocks/museum/acantharia.webp",
  },
  {
    id: "phaeodaria",
    name: "Phaeodaria",
    size: "2 mm",
    made: "Glass and organic matter",
    text: "Nets of hollow rods from the deep. They were filed under radiolarians until their genes said otherwise.",
    room: "The dark room. Your eyes need a minute, then the nets appear.",
    minutes: 10,
    still: "/blocks/museum/phaeodaria.webp",
  },
  {
    id: "diatom",
    name: "Diatoms",
    size: "0.1 mm",
    made: "Glass",
    text: "Algae that live in a box with a lid. Together they make about a fifth of the oxygen produced on Earth.",
    room: "Eight microscopes and a tray of harbour water, fresh every morning.",
    minutes: 20,
    still: "/blocks/museum/diatom.webp",
  },
  {
    id: "coccolith",
    name: "Coccolithophores",
    size: "0.01 mm",
    made: "Chalk",
    text: "Algae that wear plates of chalk. The white cliffs of Dover are largely made of plates like these.",
    room: "A block of chalk to touch, and what is in one pinch of it.",
    minutes: 10,
    still: "/blocks/museum/coccolith.webp",
  },
];
