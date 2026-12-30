export type Building = {
  id: string;
  name: string;
  street: string;
  /** Minutes on foot from the stop before. */
  minutes: number;
  year: number;
  floors: number;
  photo: number;
  look: string;
  /** What the voice says. `at` is the second at which a line starts. */
  voice: { at: number; line: string }[];
  /** Length of the recording in seconds. */
  length: number;
  read: string[];
};

export const WALK = { distance: "2.4 km" };

export const STOPS: Building[] = [
  {
    id: "corn",
    name: "Corn Corner",
    street: "1 Mercer Square",
    minutes: 0,
    year: 2011,
    floors: 14,
    photo: require("./pictures/corn.webp"),
    look: "Stand right at the edge. The two sides fold away from you like a book.",
    voice: [
      { at: 0, line: "You are standing where the old grain market used to be." },
      { at: 8, line: "The gold panels are painted steel, not metal leaf." },
      { at: 16, line: "Each floor is a little shorter than the one below." },
      { at: 25, line: "That is why it seems to lean away from you." },
    ],
    length: 34,
    read: [
      "The grain market burned down in 1987 and the corner stayed empty for twenty years. The city asked for a building people could find without a map.",
      "The panels are plain steel in one colour. In the morning they look brown. Come back at five and they are gold.",
    ],
  },
  {
    id: "loom",
    name: "Loom House",
    street: "22 Spindle Street",
    minutes: 7,
    year: 2016,
    floors: 7,
    photo: require("./pictures/loom.webp"),
    look: "Find the one big opening. It is a shared balcony, five metres deep.",
    voice: [
      { at: 0, line: "Seven floors, and only one of them breaks the pattern." },
      { at: 9, line: "The opening belongs to everyone who lives here." },
      { at: 17, line: "In summer they hang a film screen on the back wall." },
      { at: 26, line: "Look at the brick. It is laid on its side." },
    ],
    length: 35,
    read: [
      "Weavers worked on this street until the sixties. The long white bricks are set like threads, one row over, one row under.",
      "The deep balcony was a fight. It cost the builder two flats, and it is the reason most people stay.",
    ],
  },
  {
    id: "north",
    name: "North Row",
    street: "9 Tanner Hill",
    minutes: 5,
    year: 1998,
    floors: 5,
    photo: require("./pictures/north.webp"),
    look: "No two windows line up. Each one is turned to catch its own hour of sun.",
    voice: [
      { at: 0, line: "This side faces north, so it hardly gets any sun." },
      { at: 8, line: "The architect turned every window a few degrees." },
      { at: 17, line: "The brick parts are left over from the old tannery." },
      { at: 27, line: "Count the balconies. Two of them are only drawn on." },
    ],
    length: 36,
    read: [
      "A north wall is the cheap side of a building. Here it became the front, because the street is on this side and so are the neighbours.",
      "The tannery that stood here gave its bricks. You can still see numbers stamped on some of them.",
    ],
  },
  {
    id: "seven",
    name: "Rose Door",
    street: "30 Cinnamon Row",
    minutes: 6,
    year: 1924,
    floors: 3,
    photo: require("./pictures/seven.webp"),
    look: "The door is older than the house. It came here from a school by the river.",
    voice: [
      { at: 0, line: "The oldest stop on the walk, and the smallest." },
      { at: 8, line: "A baker built it with his two sisters in 1924." },
      { at: 16, line: "They mixed brick dust into the paint to get this pink." },
      { at: 26, line: "The family still repaints it every fourth spring." },
    ],
    length: 35,
    read: [
      "Nobody drew plans for this house. The baker marked the rooms on the ground with flour and the builders started the next morning.",
      "The pink is lime paint with ground brick. Every coat turns out a little different, so the wall has never had the same colour twice.",
    ],
  },
  {
    id: "weir",
    name: "Weir Hall",
    street: "4 Lower Quay",
    minutes: 9,
    year: 2007,
    floors: 2,
    photo: require("./pictures/weir.webp"),
    look: "Go inside, it is free. Stand under the glass and look straight up.",
    voice: [
      { at: 0, line: "From the quay you see a plain grey box. Go in." },
      { at: 9, line: "The walls lean over you like water going over an edge." },
      { at: 18, line: "All the daylight comes through one strip of glass." },
      { at: 27, line: "This is the last stop. The benches are by the river." },
    ],
    length: 36,
    read: [
      "The hall was built next to the weir, and the sound of the water comes in through the floor. Concerts here start without a word.",
      "The leaning walls hold each other up. Take one away and the roof would come down, so there is not a single column in the room.",
    ],
  },
];
