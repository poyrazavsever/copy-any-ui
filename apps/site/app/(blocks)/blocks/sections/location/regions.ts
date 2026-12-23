// Photos: Unsplash, by Daniel J. Schwarz (alps), Seth Kane (fjords), Salim (highlands), Maksym
// Kaharlytskyi (douro), David Iordan (carpathians) and Doga Dogan (cappadocia).

export type Region = {
  name: string;
  /** Position in map units, projected from the real latitude and longitude. */
  x: number;
  y: number;
  zoom: number;
  hut: string;
  detail: string;
  photo: string;
  alt: string;
};

export const regions: Region[] = [
  {
    name: "Alps",
    x: -41.3,
    y: 57.4,
    zoom: 1.7,
    hut: "Tarn Hut",
    detail: "2,140 m, 28 beds",
    photo: "/sections/location/alps.jpg",
    alt: "Dark timber hut on a grass slope at sunset",
  },
  {
    name: "Fjords",
    x: -57.8,
    y: -195.4,
    zoom: 1.6,
    hut: "Skarv Hut",
    detail: "860 m, 16 beds",
    photo: "/sections/location/fjords.jpg",
    alt: "Red cabin on stilts beside a fjord",
  },
  {
    name: "Highlands",
    x: -172.1,
    y: -143.8,
    zoom: 1.9,
    hut: "Corrie Hut",
    detail: "610 m, 12 beds",
    photo: "/sections/location/highlands.jpg",
    alt: "White cottage alone in a wide green glen",
  },
  {
    name: "Douro",
    x: -287.3,
    y: 107.6,
    zoom: 1.75,
    hut: "Terrace Hut",
    detail: "540 m, 20 beds",
    photo: "/sections/location/douro.jpg",
    alt: "Vine terraces above the Douro river",
  },
  {
    name: "Carpathians",
    x: 127.5,
    y: 68,
    zoom: 1.7,
    hut: "Sorrel Hut",
    detail: "1,480 m, 24 beds",
    photo: "/sections/location/carpathians.jpg",
    alt: "Green valley below cloudy limestone cliffs",
  },
  {
    name: "Cappadocia",
    x: 281.2,
    y: 156.8,
    zoom: 1.75,
    hut: "Tuff Hut",
    detail: "1,220 m, 18 beds",
    photo: "/sections/location/cappadocia.jpg",
    alt: "Carved rock towers under a dusty sky",
  },
];
