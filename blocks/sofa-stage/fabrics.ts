/** Five covers. `kind` picks the weave in the shader; colours are linear-looking sRGB hexes. */
export type Fabric = {
  id: string;
  name: string;
  price: number;
  kind: number;
  colour: string;
  second: string;
  still: string;
  /** The cover of the small pillow that goes with it. */
  pillow: number;
};

export const fabrics: Fabric[] = [
  {
    id: "tomato",
    name: "Tomato wool",
    price: 1690,
    kind: 0,
    colour: "#cb3a22",
    second: "#ef6a45",
    still: "/blocks/sofa-stage/tomato.webp",
    pillow: 1,
  },
  {
    id: "butter",
    name: "Butter cord",
    price: 1590,
    kind: 1,
    colour: "#e9b84c",
    second: "#f3cf74",
    still: "/blocks/sofa-stage/butter.webp",
    pillow: 4,
  },
  {
    id: "ink",
    name: "Ink velvet",
    price: 1840,
    kind: 2,
    colour: "#212d63",
    second: "#7d92e6",
    still: "/blocks/sofa-stage/ink.webp",
    pillow: 0,
  },
  {
    id: "snow",
    name: "Snow bouclé",
    price: 1920,
    kind: 3,
    colour: "#e9e2d3",
    second: "#fbf6ea",
    still: "/blocks/sofa-stage/snow.webp",
    pillow: 2,
  },
  {
    id: "picnic",
    name: "Picnic check",
    price: 1640,
    kind: 4,
    colour: "#efe6d4",
    second: "#3f7a5a",
    still: "/blocks/sofa-stage/picnic.webp",
    pillow: 0,
  },
];
