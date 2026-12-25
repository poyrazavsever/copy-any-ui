import type { Look } from "./face";

export type Letter = {
  name: string;
  town: string;
  bought: string;
  short: string;
  long: string;
  look: Look;
  /** Width of the card; 1 is about one and a half times its height. */
  wide: number;
};

/** Two rows. The colours follow the order of the cards. */
export const rows: Letter[][] = [
  [
    {
      name: "Marit Dale",
      town: "Bergen",
      bought: "Calathea, medium",
      short: "It opens its leaves when I put the kettle on. I have started saying good morning.",
      long: "It opens its leaves when I put the kettle on. I have started saying good morning, and last week I caught my husband doing the same from the hallway. He says he was talking to the cat. We do not have a cat.",
      look: { skin: 0, hair: "bun", tone: "sand", wear: "teal", extra: "glasses" },
      wide: 1.1,
    },
    {
      name: "Tomasz Wilk",
      town: "Gdansk",
      bought: "Rubber plant, tall",
      short: "Your driver carried it up five floors and then asked if it had a name. It does now.",
      long: "Your driver carried it up five floors, put it by the window, stepped back and asked if it had a name. It does now. Greta is two leaves taller than in April and has the best view in the building.",
      look: { skin: 1, hair: "crop", tone: "brown", wear: "navy", extra: "beard" },
      wide: 1.25,
    },
    {
      name: "Adaeze Obi",
      town: "Leeds",
      bought: "String of hearts",
      short: "I forget everything. The little card on the pot told me when, and it is still alive.",
      long: "I forget everything: keys, birthdays, one time a whole suitcase. The little card on the pot just says Sundays, one small glass. That I can do. It has grown down past the shelf and is now after the radio.",
      look: { skin: 4, hair: "afro", tone: "black", wear: "coral" },
      wide: 1.05,
    },
    {
      name: "Jules Perrin",
      town: "Lyon",
      bought: "Olive tree, small",
      short: "It lost half its leaves in the first week. You wrote back in an hour. It is fine.",
      long: "It lost half its leaves in the first week and I wrote you a rather dramatic email. You answered in an hour: it is only sulking, leave it be. I left it be. There are eleven new shoots and I owe you an apology.",
      look: { skin: 1, hair: "curls", tone: "ginger", wear: "green" },
      wide: 1.2,
    },
    {
      name: "Hana Sato",
      town: "Utrecht",
      bought: "Three ferns",
      short: "My bathroom has no window worth the name. The ferns have not noticed.",
      long: "My bathroom has no window worth the name, and I told you so. You sent three ferns and a note that said trust us. That was in January. I now have to move a fern to reach the soap.",
      look: { skin: 1, hair: "bob", tone: "black", wear: "plum" },
      wide: 1,
    },
    {
      name: "Callum Reid",
      town: "Glasgow",
      bought: "Snake plant",
      short: "I was away for seven weeks. It looked at me as if I had just been to the shop.",
      long: "I was away on a boat for seven weeks and nobody came to water it, because I forgot to ask. When I got home it looked at me as if I had just been to the shop. That is the kind of friend I need.",
      look: { skin: 0, hair: "hat", tone: "ginger", wear: "coral", extra: "beard" },
      wide: 1.2,
    },
    {
      name: "Inés Robledo",
      town: "Valencia",
      bought: "Lemon tree",
      short: "One lemon. We cut it into nine slices, one for every person at the table.",
      long: "One lemon. It took until October. We cut it into nine slices, one for every person at the table, and my father, who grew up between lemon trees, said it was a very good lemon. He does not say that.",
      look: { skin: 2, hair: "long", tone: "brown", wear: "blue" },
      wide: 1.05,
    },
  ],
  [
    {
      name: "Bashir Karimi",
      town: "Malmö",
      bought: "Monstera, large",
      short: "It came wrapped like a lamp and stood straight. Not one torn leaf on the stairs.",
      long: "It came wrapped like a lamp, in the rain, and stood straight when the paper came off. Not one torn leaf. My daughter kept the paper and has built a second, larger monstera out of it.",
      look: { skin: 3, hair: "quiff", tone: "black", wear: "coral", extra: "beard" },
      wide: 1.2,
    },
    {
      name: "Wren Abbott",
      town: "Bristol",
      bought: "Desk cactus",
      short: "It flowered on the day I handed in my notice. I am taking that as a yes.",
      long: "It sat next to my screen for two years and did nothing at all. Then it flowered on the day I handed in my notice. I am taking that as a yes. We both work from the kitchen now.",
      look: { skin: 1, hair: "bob", tone: "blue", wear: "navy", extra: "glasses" },
      wide: 1,
    },
    {
      name: "Oskar Lind",
      town: "Turku",
      bought: "Fiddle leaf fig",
      short: "I had killed two before this one. You told me why. Third time it worked.",
      long: "I had killed two of these before I found you, and you were kind enough to ask how. It was the radiator. It was always the radiator. The third one stands a metre to the left and could not be happier.",
      look: { skin: 0, hair: "bald", tone: "sand", wear: "plum", extra: "glasses" },
      wide: 1.25,
    },
    {
      name: "Leila Haddad",
      town: "Marseille",
      bought: "Jasmine, climbing",
      short: "The whole stairwell smells of it in May. The neighbours have stopped complaining.",
      long: "The whole stairwell smells of it in May. The man on the second floor, who has complained about my bicycle, my music and my boots, knocked last week to ask what it was called. I wrote it down for him.",
      look: { skin: 2, hair: "curls", tone: "black", wear: "green" },
      wide: 1.1,
    },
    {
      name: "Dev Raman",
      town: "Dublin",
      bought: "Pilea, two",
      short: "I gave one away and it had babies. Then those had babies. Please send pots.",
      long: "I bought two and gave one to my sister. Hers had babies, mine had babies, and those have babies. Everyone at work has one. I am out of friends without a pilea, so please send pots.",
      look: { skin: 3, hair: "crop", tone: "black", wear: "plum" },
      wide: 1.2,
    },
    {
      name: "Edith Moreau",
      town: "Ghent",
      bought: "Orchid, white",
      short: "I am 81 and I have always been told orchids are difficult. They are not.",
      long: "I am 81 and all my life I have been told that orchids are difficult. They are not. They want to be left alone and looked at now and then. I understand them completely. Mine is on its third flowering.",
      look: { skin: 0, hair: "bun", tone: "grey", wear: "navy" },
      wide: 1.05,
    },
    {
      name: "Kofi Mensah",
      town: "Hamburg",
      bought: "Palm, two metres",
      short: "It does not fit under the ceiling any more. I would like a taller flat, please.",
      long: "You said it would grow slowly. It did not hear you. The top leaf has reached the ceiling and is now going sideways towards the lamp. I would like a taller flat, please, or a very honest talk with a palm.",
      look: { skin: 4, hair: "hat", tone: "black", wear: "blue" },
      wide: 1.15,
    },
  ],
];
