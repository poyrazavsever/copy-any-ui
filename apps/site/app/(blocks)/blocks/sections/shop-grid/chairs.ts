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

// Cut out from Unsplash photos by Hongly Oung and YU Carla (oak), ObjectType RAW (bent, spoon),
// Sam Moghadam (wing), Rabie Madaci (block), Gahara Putra (perch), Jake Nackos (shell),
// Rodrigo Rodrigues | WOLF Λ R T (rung). The second finishes are recoloured.
export const chairs: Chair[] = [
  {
    id: "oak",
    name: "Tove",
    type: "Chairs",
    material: "Wood",
    size: "54 × 79 cm",
    price: 420,
    scale: 0.96,
    finishes: [
      ["pale oak", "#dcc08f"],
      ["smoked oak", "#6b4636"],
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
    type: "Armchairs",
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
    id: "block",
    name: "Mason",
    type: "Armchairs",
    material: "Moulded",
    size: "61 × 78 cm",
    price: 310,
    scale: 0.86,
    finishes: [
      ["terracotta", "#b9653f"],
      ["bone", "#d6cdbd"],
    ],
  },
  {
    id: "bent",
    name: "Arlo",
    type: "Chairs",
    material: "Wood",
    size: "50 × 84 cm",
    price: 380,
    scale: 1.02,
    finishes: [
      ["honey beech", "#d09a55"],
      ["black lacquer", "#353231"],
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
    id: "shell",
    name: "Cala",
    type: "Chairs",
    material: "Moulded",
    size: "47 × 82 cm",
    price: 295,
    scale: 1,
    finishes: [
      ["amber", "#b8690f"],
      ["putty", "#aaa08f"],
    ],
  },
];
