export type Photo = {
  id: string;
  src: string;
  alt: string;
  place: string;
  month: string;
  note: string;
};

/** Replace these with your own, and name the photographer. The ring holds nine; all pictures are 3:2. */
export const PHOTOS: Photo[] = [
  {
    id: "cabin",
    src: "/blocks/photo-fan/cabin.webp",
    alt: "Timber lodge with lit windows between snowy firs, mirrored in a dark lake",
    place: "Lake lodge",
    month: "January",
    note: "The lamps came on in the lodge, and the open water doubled them.",
  },
  {
    id: "tea",
    src: "/blocks/photo-fan/tea.webp",
    alt: "Rows of bright green tea bushes running up into mist",
    place: "Tea hills",
    month: "March",
    note: "Mist sat on the top rows until nobody could say where the hill ended.",
  },
  {
    id: "dune",
    src: "/blocks/photo-fan/dune.webp",
    alt: "Orange sand dune with one sharp crest under a blue sky",
    place: "The tall dune",
    month: "April",
    note: "Nobody had walked on it, so the crest stayed the way the wind had left it.",
  },
  {
    id: "poppies",
    src: "/blocks/photo-fan/poppies.webp",
    alt: "Field of red poppies reaching to low blue hills",
    place: "Poppy plain",
    month: "May",
    note: "Red all the way to the hills, and not one path through it.",
  },
  {
    id: "falls",
    src: "/blocks/photo-fan/falls.webp",
    alt: "Tall waterfall dropping from a green cliff under a pink evening sky",
    place: "Green falls",
    month: "June",
    note: "Close to midnight, and still enough light to follow the river across the plain.",
  },
  {
    id: "harbour",
    src: "/blocks/photo-fan/harbour.webp",
    alt: "Red boathouses and a white house along a calm wooded shore",
    place: "Boathouse bay",
    month: "July",
    note: "The boathouses are red, the house above them is white, and the water has both.",
  },
  {
    id: "salt",
    src: "/blocks/photo-fan/salt.webp",
    alt: "Salt flat cracked into wide tiles, lilac in the evening light",
    place: "Salt flat",
    month: "August",
    note: "The salt dries into tiles. At dusk they take the colour of the sky.",
  },
  {
    id: "light",
    src: "/blocks/photo-fan/light.webp",
    alt: "White lighthouse on a rocky pier after sunset",
    place: "Pier light",
    month: "October",
    note: "The sun had gone, and the last of the orange sat just above the water.",
  },
  {
    id: "fog",
    src: "/blocks/photo-fan/fog.webp",
    alt: "Dark fir forest half hidden in low cloud",
    place: "Fir valley",
    month: "November",
    note: "The cloud came down into the trees and stayed there all morning.",
  },
];

/** The picture that stands when the page opens. */
export const START = 4;
