export type Face =
  | { kind: "photo"; src: string; alt: string }
  | { kind: "number"; value: string; label: string; solid: boolean };

export type Topic = { id: string; name: string; text: string; faces: Face[] };

const photo = (src: string, alt: string): Face => ({ kind: "photo", src, alt });
const solid = (value: string, label: string): Face => ({
  kind: "number",
  value,
  label,
  solid: true,
});
const pale = (value: string, label: string): Face => ({
  kind: "number",
  value,
  label,
  solid: false,
});

// Tiles in reading order. Photos and numbers swap places from one topic to the next.
// Photos: Unsplash. Forest photo-1506452305024-9d3f02d1c9b5, 1421789665209-c9b2a435e3dc,
// 1544039161-b0c20826c6f6, 1580873317794-1e8b7816efbb. River 1628268656182-e765dfeab298,
// 1688799401080-a4e6fe51a861, 1565574509383-0d36da087afd, 1768232707549-3127f283efab.
// Soil 1689658855445-b1b2d50ee618, 1690374033238-d3b8941048f8, 1774526380611-d056d8c946dc,
// 1615836671404-f73edb831725.
export const topics: Topic[] = [
  {
    id: "forest",
    name: "Forest",
    text: "We stopped cutting in 2014 and planted only what used to grow here. After that, the forest did most of the work.",
    faces: [
      photo("forest-1", "Fir trees in low cloud"),
      solid("61%", "of the slope is wooded again"),
      photo("forest-2", "A young spruce on the forest floor"),
      pale("1.4M", "trees in the ground"),
      photo("forest-3", "A path through misty green woods"),
      solid("38", "bird species, up from 11"),
      photo("forest-4", "Moss over an old stump"),
      pale("0", "trees felled since 2014"),
    ],
  },
  {
    id: "river",
    name: "River",
    text: "Four old weirs came out in one summer. The water found its former bends by spring, and the trout were right behind it.",
    faces: [
      solid("27", "km running free"),
      photo("river-1", "A turquoise river winding through forest, from above"),
      pale("4", "weirs taken out"),
      photo("river-2", "Water falling between boulders"),
      solid("9×", "more trout than in 2016"),
      photo("river-3", "A stream half hidden by treetops"),
      pale("3°C", "cooler in August"),
      photo("river-4", "A stony stream bed"),
    ],
  },
  {
    id: "soil",
    name: "Soil",
    text: "Nobody visits for the soil. It still holds more carbon than every tree above it, and it starts with leaving leaves alone.",
    faces: [
      photo("soil-1", "Dark, cracked river clay"),
      pale("12", "cm of new topsoil"),
      photo("soil-2", "Orange mushrooms in moss"),
      solid("82K", "tonnes of carbon kept"),
      photo("soil-3", "Rust brown earth"),
      pale("240", "kinds of fungi counted"),
      photo("soil-4", "Fallen leaves on moss"),
      solid("5×", "more worms per spade"),
    ],
  },
];
