export type Story = {
  id: string;
  head: string;
  by: string;
  picture?: { src: string; alt: string };
  /** The first paragraph is what stands on the page; unfold the story for the rest. */
  text: string[];
};

export const stories = {
  ferry: {
    id: "ferry",
    head: "The ferry came in backwards again",
    by: "Ida Morrow, at the quay",
    picture: {
      src: "/blocks/daily-paper/ferry.svg",
      alt: "Engraving of a small ferry reaching the quay stern first at sunrise",
    },
    text: [
      "The 7.10 from Low Island reached Pellwick stern first yesterday, for the third time this month. Captain Ada Renn says the front ramp sticks in cold weather and the back one does not, and that a ferry has no opinion about which way it is going.",
      "The forty-one people on board had already worked it out. Regulars now queue at the wrong end of the car deck before the boat leaves, which makes it the right end when it arrives.",
      "Only the milk van was caught out. Its driver, Tom Hale, had to reverse the full length of the deck, up the ramp and most of the way along Quay Street before he found somewhere to turn.",
      "A new hinge has been ordered. It is coming from the mainland, by ferry, and is expected on Thursday. Captain Renn has asked that nobody cheer.",
      "Until then the harbour office advises passengers to face the way they feel happiest. Those who get seasick should sit in the middle, where it makes no difference.",
    ],
  },
  bell: {
    id: "bell",
    head: "Church bell to be tuned after forty years flat",
    by: "Oren Pike",
    text: [
      "The bell of St Brannock’s has been a little flat since it was dropped in 1986. On Monday it comes down to be put right.",
      "Not everybody is pleased. The choir learned to sing to it, and a generation of Pellwick children can only hum the wedding march in the wrong key.",
      "“It will sound like somebody else’s town,” said Nell Averill, who has lived under the tower for sixty years and sets her eggs by it.",
      "The work takes nine days. During that time the hours will be struck by hand on a length of railway line, kindly lent by the boatyard, by whoever is passing.",
    ],
  },
  gull: {
    id: "gull",
    head: "Gull eats the minutes",
    by: "Ida Morrow",
    text: [
      "Tuesday’s council meeting has no official record. A herring gull came in by the window at item four and left with item one to three.",
      "The clerk gave chase as far as the slipway. Two pages were recovered from the water, and they were about parking.",
      "Members agreed to vote again from memory. The new bench was approved a second time, by a larger margin. The rise in mooring fees was not remembered by anyone.",
      "The window will stay open. It was a warm evening, the chair said, and the bird had raised some fair points.",
    ],
  },
  nets: {
    id: "nets",
    head: "The net menders are looking for young hands",
    by: "Words by Jonah Feld",
    picture: {
      src: "/blocks/daily-paper/nets.svg",
      alt: "Engraving of fishing nets drying between poles beside a beached boat",
    },
    text: [
      "There are five people left in Pellwick who can mend a herring net, and the youngest of them is seventy-one. On Saturday mornings they will now teach anyone who brings a thumb and some patience.",
      "The work is one knot, made about nine thousand times. “You learn it in ten minutes,” says Marta Quill, “and then you learn it for thirty years.”",
      "The nets hang on the long poles behind the ice house, as they always have. Tears are found with the palm of the hand, not with the eyes, so it is best done with a conversation going.",
      "Eleven people came to the first morning. Two were tourists who had asked the way to the toilets. They stayed until lunch, and one of them, it is said, has the hands for it.",
      "Saturdays from eight, behind the ice house. Tea is provided. Bring a knife you like.",
    ],
  },
  bread: {
    id: "bread",
    head: "One loaf, all night, no hurry",
    by: "From the bakery on Salt Lane",
    picture: {
      src: "/blocks/daily-paper/loaf.svg",
      alt: "Engraving of a round loaf with a cross cut into its crust, on a cloth",
    },
    text: [
      "Bea Loman has baked for the early boats since she was nineteen. Her harbour loaf needs four things and one night, and she has finally agreed to write it down.",
      "In the evening, stir 500 grams of flour, 350 of cool water, 10 of salt and a piece of yeast as big as a pea. Do not knead it. Cover the bowl and go to bed.",
      "In the morning the dough will be twice the size and full of itself. Fold it over four times, turn it upside down and leave it for an hour while you find your boots.",
      "Heat a heavy pot in the oven at 240 degrees. Drop the loaf in, cut a cross in the top, put on the lid. Thirty minutes covered, fifteen without.",
      "“Then wait until it stops talking,” says Bea. A good crust crackles as it cools. Cut it when it has gone quiet.",
    ],
  },
  bench: {
    id: "bench",
    head: "Who keeps moving the bench?",
    by: "Oren Pike",
    text: [
      "It stood by the lifeboat house on Sunday. By Wednesday it was outside the library, facing the sea, and somebody had oiled it.",
      "The bench is oak, seats four and needs three people to lift. Nobody has seen three people.",
      "It has now had six addresses since Easter. In each of them the view was better than in the last, and the wind a little less.",
      "The council has decided not to look into it. Whoever it is, a spokeswoman said, seems to know what they are doing.",
    ],
  },
  sails: {
    id: "sails",
    head: "Everybody home by four, and Wren first",
    by: "Jonah Feld, from the harbour wall",
    picture: {
      src: "/blocks/daily-paper/sails.svg",
      alt: "Engraving of five small sailing boats racing under a low sun",
    },
    text: [
      "Nineteen boats went out for the Autumn Cup and nineteen came back, which the club counts as the better result. Wren, sailed by the Aske sisters, was first round the lighthouse and never looked behind her.",
      "The wind was fresh from the west until noon and then thought about it for an hour. Those who had brought sandwiches did well in this part of the race.",
      "Second was Old Money, by the length of a paddle. Third was Biscuit, whose crew of three has a combined age of thirty-four and had to be home for tea.",
      "The prize for last place, a very large cabbage, went to the harbour master for the fourth year running. He says he is not doing it on purpose. He has also stopped buying cabbage.",
      "The next race is on the first Sunday of spring. Boats of any size may enter, as long as they float at the start.",
    ],
  },
} satisfies Record<string, Story>;

export type StoryId = keyof typeof stories;

export const tides = [
  { day: "Today", low: "05.12", high: "11.24", next: "17.38" },
  { day: "Tomorrow", low: "06.01", high: "12.13", next: "18.26" },
  { day: "Day after", low: "06.50", high: "13.02", next: "19.15" },
];

export const notices = [
  {
    head: "For sale",
    text: "Rowing boat, blue. One careful owner, one who was not. Ask for Piet at the slipway.",
  },
  {
    head: "Found",
    text: "Left boot, size 43, in the harbour. Still warm. Harbour office, mornings.",
  },
  { head: "Wanted", text: "Accordion player for a small band. Must not know any more sea songs." },
];
