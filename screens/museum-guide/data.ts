import type { ImageSource } from "expo-image";
import { type Paint, paints } from "./theme";

/** Something to look at: where it is, as a share of the picture's width and height. */
export type Point = { x: number; y: number; text: string };
export type Painting = {
  /** The number on the wall: the room first, then the place in it. */
  number: string;
  title: string;
  painter: string;
  year: string;
  picture: ImageSource;
  seconds: number;
  /** The first words of the recording. */
  spoken: string;
  points: [Point, Point, Point];
};
export type Room = { number: string; name: string; paint: Paint; paintings: [Painting, Painting] };

export const MUSEUM = "Lindholt Museum";

export const ROOMS: Room[] = [
  {
    number: "1",
    name: "Dressed up",
    paint: paints.red,
    paintings: [
      {
        number: "11",
        title: "Merrymakers at Shrovetide",
        painter: "Frans Hals",
        year: "around 1616",
        picture: require("./pictures/hals.webp"),
        seconds: 105,
        spoken: "It is the last feast before Lent, and nobody here plans to be sensible.",
        points: [
          {
            x: 0.53,
            y: 0.41,
            text: "Most likely a boy in costume. Women did not act on the Dutch stage at this time.",
          },
          {
            x: 0.58,
            y: 0.56,
            text: "Look at the collar up close and the lace turns into quick strokes of white.",
          },
          {
            x: 0.1,
            y: 0.61,
            text: "Food hangs around this man's neck, an egg among it. Shrovetide was for eating before the fast.",
          },
        ],
      },
      {
        number: "12",
        title: "Hermann von Wedigh III",
        painter: "Hans Holbein the Younger",
        year: "1532",
        picture: require("./pictures/holbein.webp"),
        seconds: 92,
        spoken: "A young merchant from Cologne looks past you, and waits for you to read the wall.",
        points: [
          {
            x: 0.83,
            y: 0.3,
            text: "The gold letters give his age: aetatis suae 29. Those on the left give the year, 1532.",
          },
          {
            x: 0.835,
            y: 0.735,
            text: "The ring carries the arms of his family, traders from Cologne.",
          },
          {
            x: 0.33,
            y: 0.945,
            text: "The slip in the book quotes the Roman playwright Terence: truth breeds hatred.",
          },
        ],
      },
    ],
  },
  {
    number: "2",
    name: "Light from the left",
    paint: paints.green,
    paintings: [
      {
        number: "21",
        title: "Young Woman with a Water Pitcher",
        painter: "Johannes Vermeer",
        year: "around 1662",
        picture: require("./pictures/vermeer.webp"),
        seconds: 118,
        spoken: "Nothing happens in this room. She opens a window, and that is enough.",
        points: [
          {
            x: 0.07,
            y: 0.28,
            text: "The window is on the left, as in most of Vermeer's rooms. All the light comes from here.",
          },
          {
            x: 0.72,
            y: 0.74,
            text: "Look under the rim of the basin. The red of the carpet is mirrored in the metal.",
          },
          {
            x: 0.86,
            y: 0.17,
            text: "A map hangs on the wall. Vermeer painted maps in several of his pictures.",
          },
        ],
      },
      {
        number: "22",
        title: "Self-Portrait",
        painter: "Rembrandt van Rijn",
        year: "1660",
        picture: require("./pictures/rembrandt.webp"),
        seconds: 110,
        spoken: "He is in his fifties, he has lost his house, and he does not look away.",
        points: [
          {
            x: 0.49,
            y: 0.33,
            text: "The light falls on the forehead, and the paint is thickest there too.",
          },
          {
            x: 0.5,
            y: 0.17,
            text: "A hat like this was long out of fashion. Rembrandt liked to wear one as a painter.",
          },
          {
            x: 0.36,
            y: 0.66,
            text: "Below the neck he stops early. The coat is a few broad strokes of brown.",
          },
        ],
      },
    ],
  },
  {
    number: "3",
    name: "Talk of Paris",
    paint: paints.grey,
    paintings: [
      {
        number: "31",
        title: "Young Lady in 1866",
        painter: "Edouard Manet",
        year: "1866",
        picture: require("./pictures/manet.webp"),
        seconds: 98,
        spoken: "A woman in a pink gown, a parrot, and very little else to go on.",
        points: [
          {
            x: 0.5,
            y: 0.14,
            text: "Victorine Meurent. She also sat for Manet's Olympia, and became a painter herself.",
          },
          { x: 0.39, y: 0.24, text: "She lifts a small bunch of violets to smell them." },
          {
            x: 0.94,
            y: 0.51,
            text: "The grey parrot is her only company. Some see the five senses in this picture, with the bird for hearing.",
          },
        ],
      },
      {
        number: "32",
        title: "Madame X",
        painter: "John Singer Sargent",
        year: "1883 to 1884",
        picture: require("./pictures/sargent.webp"),
        seconds: 124,
        spoken: "When this was first shown in Paris, people stood in front of it and were cross.",
        points: [
          {
            x: 0.56,
            y: 0.35,
            text: "This strap first hung off her shoulder. After the outcry of 1884 Sargent painted it back up.",
          },
          {
            x: 0.5,
            y: 0.2,
            text: "Virginie Gautreau, born in Louisiana and well known in Paris. He hides her name behind an X.",
          },
          {
            x: 0.24,
            y: 0.66,
            text: "He drew her in many poses before he found this one, with the arm turned on the table.",
          },
        ],
      },
    ],
  },
];

const ALL = ROOMS.flatMap((room) => room.paintings.map((painting) => ({ room, painting })));
export const find = (number: string) => ALL.find(({ painting }) => painting.number === number);

/** What is open and half heard when a page is opened directly. */
export const OPEN = "21";
export const HEARD = 34;

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
