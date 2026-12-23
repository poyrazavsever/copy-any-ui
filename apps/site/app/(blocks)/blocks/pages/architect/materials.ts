/** Surfaces from Poly Haven (CC0): sandstone_cracks, marble_rock_02, marble_rock_01, granite_tile,
 * white_oak_veneer, smoked_walnut_veneer, black_oak_veneer, curly_teddy_natural, rough_linen,
 * poly_wool_herringbone. Colour maps are regraded, height maps give the relief. */
export type Material = {
  id: string;
  name: string;
  note: string;
  /** How deep the surface is, and how often it repeats over the height of the wall. */
  relief: number;
  repeat: number;
};

export const families: { name: string; items: Material[] }[] = [
  {
    name: "Stone",
    items: [
      { id: "limestone", name: "Limestone", note: "Cleft, from Trevi", relief: 3.4, repeat: 0.8 },
      { id: "sandstone", name: "Sandstone", note: "Split face", relief: 3, repeat: 1 },
      { id: "fossil", name: "Fossil bed", note: "Unfilled", relief: 3.2, repeat: 0.9 },
      { id: "basalt", name: "Basalt", note: "Honed, 40 cm", relief: 1.5, repeat: 0.8 },
    ],
  },
  {
    name: "Wood",
    items: [
      { id: "oak", name: "White oak", note: "Brushed, oiled", relief: 0.7, repeat: 1.1 },
      { id: "walnut", name: "Walnut", note: "Smoked", relief: 0.7, repeat: 1 },
      { id: "black-oak", name: "Black oak", note: "Iron stained", relief: 0.8, repeat: 1.1 },
    ],
  },
  {
    name: "Textile",
    items: [
      { id: "boucle", name: "Bouclé", note: "Undyed wool", relief: 2.2, repeat: 1.2 },
      { id: "linen", name: "Linen", note: "Washed twice", relief: 0.9, repeat: 1.3 },
      { id: "herringbone", name: "Loden", note: "Grey, 600 g", relief: 0.9, repeat: 1.4 },
    ],
  },
];
