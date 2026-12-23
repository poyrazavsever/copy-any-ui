export const types = ["Chairs", "Armchairs", "Stools"] as const;
export const materials = ["Wood", "Fabric", "Moulded"] as const;

export type Chair = {
  id: string;
  name: string;
  type: (typeof types)[number];
  material: (typeof materials)[number];
  size: string;
  price: number;
  /** Relative height on the tile, so a stool does not tower over a chair. */
  scale: number;
  finishes: [name: string, swatch: string][];
};

// Cut out from Unsplash photos by ObjectType RAW (spoon), Sam Moghadam (wing), Gahara Putra (perch)
// and Rodrigo Rodrigues | WOLF Λ R T (rung), the second finishes recoloured. Ring, tub, pebble and drum
// are our own renders.
export const chairs: Chair[] = [
  {
    id: "ring",
    name: "Tove",
    type: "Armchairs",
    material: "Wood",
    size: "78 × 74 cm",
    price: 690,
    scale: 0.7,
    finishes: [
      ["clay wool", "#c4643c"],
      ["sage wool", "#7f8f72"],
    ],
  },
  {
    id: "spoon",
    name: "Pim",
    type: "Chairs",
    material: "Moulded",
    size: "48 × 81 cm",
    price: 185,
    scale: 1,
    finishes: [
      ["olive", "#837d56"],
      ["graphite", "#3f3c3b"],
    ],
  },
  {
    id: "wing",
    name: "Aldous",
    type: "Chairs",
    material: "Fabric",
    size: "58 × 96 cm",
    price: 640,
    scale: 1.04,
    finishes: [
      ["ash wool", "#8f8a87"],
      ["brick wool", "#a45341"],
    ],
  },
  {
    id: "rung",
    name: "Lark",
    type: "Stools",
    material: "Wood",
    size: "36 × 74 cm",
    price: 140,
    scale: 1,
    finishes: [
      ["raw pine", "#e3c8a5"],
      ["black stain", "#3b3837"],
    ],
  },
  {
    id: "tub",
    name: "Mason",
    type: "Armchairs",
    material: "Fabric",
    size: "84 × 76 cm",
    price: 720,
    scale: 0.7,
    finishes: [
      ["moss", "#5d6b46"],
      ["straw", "#c9a35a"],
    ],
  },
  {
    id: "perch",
    name: "Hob",
    type: "Stools",
    material: "Fabric",
    size: "40 × 62 cm",
    price: 165,
    scale: 0.88,
    finishes: [
      ["salt felt", "#cfcfce"],
      ["mustard felt", "#a87a22"],
    ],
  },
  {
    id: "pebble",
    name: "Cala",
    type: "Chairs",
    material: "Fabric",
    size: "96 × 78 cm",
    price: 560,
    scale: 0.66,
    finishes: [
      ["oat", "#d8cfc0"],
      ["plum", "#7d5a63"],
    ],
  },
  {
    id: "drum",
    name: "Arlo",
    type: "Stools",
    material: "Fabric",
    size: "58 × 40 cm",
    price: 240,
    scale: 0.5,
    finishes: [
      ["harbour blue", "#3f5872"],
      ["rose", "#cf8b7a"],
    ],
  },
];
