export type Paper = {
  id: string;
  name: string;
  /** Which masthead style the paper is set in. */
  face: "black" | "didone" | "poster" | "italic" | "roman";
  layout: "wide" | "side" | "banner";
  stock: "cream" | "salmon" | "white";
  date: string;
  short: string;
  city: string;
  price: string;
  headline: string;
  byline: string;
  photo: string;
  alt: string;
  body: string[];
};

// Photos: Unsplash, turned into halftone prints. photo-1526970498195-e45b3ea092b1,
// photo-1502073360-e9d7f21d79f3, photo-1486357641016-fe5bb6e043b4,
// photo-1599582386002-a10937f7d4a8, photo-1540056145750-91179d279b66
export const papers: Paper[] = [
  {
    id: "bell",
    name: "The Harbour Bell",
    face: "black",
    layout: "wide",
    stock: "cream",
    date: "Saturday, 14 March 2026",
    short: "14 Mar",
    city: "Port Annet",
    price: "Two pounds",
    headline: "Lighthouse Takes Its First Guests in 140 Years",
    byline: "By Tamsin Orrell, on the rocks",
    photo: "coast",
    alt: "A striped lighthouse on a rocky point above a pale sea",
    body: [
      "The door is four inches thick and it still sticks. Behind it, up a stair that turns nine times, two people from Leeds are frying eggs in what used to be the oil store.",
      "They are the first paying guests at Annet Point since the lamp was lit in 1886. The company that let them in is called Keeper, and it has the keys to six more.",
      "The rules are short. Bring food. Mind the third step. Do not touch the lamp, which still turns, and which ships still use.",
      "Local opinion was divided until the open day, when four hundred people climbed up to look and the bakery sold out by ten.",
      "The harbour master, who opposed the plan twice, has booked a weekend in May. He would like it known that he is paying full price.",
      "Continued on page 4.",
    ],
  },
  {
    id: "meridian",
    name: "Meridian",
    face: "didone",
    layout: "side",
    stock: "salmon",
    date: "Thursday, 2 April 2026",
    short: "2 Apr",
    city: "Weekend Money",
    price: "No. 8,112",
    headline: "The Quietest Room in Europe Has 214 Stairs",
    byline: "By Jonas Albrecht",
    photo: "tower",
    alt: "The top of a white lighthouse against an empty sky",
    body: [
      "There is no lift, no lobby and no minibar. There is a waiting list of eleven months.",
      "Keeper buys nothing. It leases towers that would otherwise be painted once a decade and forgotten, then spends about a year on each one: lime plaster, a decent stove, one very good bed.",
      "A third of every booking goes back into the building. On paper that looks like a poor way to run a hotel. The paper now shows a profit.",
      "The founders are calm about growth. There are only so many lighthouses, they point out, and nobody is making new ones.",
      "What they do have is a list. It runs to forty towers between Bergen and Cádiz, each with a note on the roof, the road and the nearest place to buy bread. Nine are marked in green.",
      "A room costs the same in January as in July. The founders tried the usual way for one season and found that it made people check the price again on the stairs.",
      "Guests stay three nights on average and write long letters afterwards. A whole shelf of the office is given over to them, filed by weather.",
      "Asked about a second product, they looked briefly worried, and offered more tea.",
    ],
  },
  {
    id: "gannet",
    name: "Daily Gannet",
    face: "poster",
    layout: "banner",
    stock: "white",
    date: "Monday 20 April 2026",
    short: "20 Apr",
    city: "Coast edition",
    price: "80p",
    headline: "We slept in the lamp room",
    byline: "Our man Pete climbs up and refuses to come down",
    photo: "stripes",
    alt: "A black and white striped lighthouse under heavy clouds",
    body: [
      "It goes round. All night. And you know what? By two in the morning you love it.",
      "The Gannet sent me to find the catch. I looked under the bed. I looked in the stove. I counted the stairs twice, which I do not advise after pudding.",
      "There is no catch. There is a kettle, a view of everything, and a seal who turns up at seven.",
      "My editor has asked for the key back. My editor can come and get it.",
    ],
  },
  {
    id: "weekend",
    name: "The Long Weekend",
    face: "italic",
    layout: "wide",
    stock: "cream",
    date: "Issue 31, Early Summer",
    short: "9 May",
    city: "Places to be left alone",
    price: "Free with your paper",
    headline: "Two Nights, One Lamp, No Signal",
    byline: "Words by Noor Haddad",
    photo: "sea",
    alt: "A small lighthouse standing alone in a wide, calm sea",
    body: [
      "The boat leaves you with a crate of food and a radio that reaches one person. Her name is Ines and she will ask how the bread turned out.",
      "By the first evening you have stopped checking the time. The tide does that for you, twice a day, against the bottom step.",
      "We read. We slept ten hours. We argued about a gull. On the second night fog came in and the whole room glowed each time the beam went past.",
      "Pack wool, matches and one long book. Leave the speaker at home, because the sea is loud enough and has better timing.",
      "Going back was the hard part. The city had all its lights on and none of them turned.",
    ],
  },
  {
    id: "ledger",
    name: "Northern Ledger",
    face: "roman",
    layout: "side",
    stock: "white",
    date: "Friday, 5 June 2026",
    short: "5 Jun",
    city: "Late edition",
    price: "£2.40",
    headline: "Who Turned the Lights Back On?",
    byline: "By Ruth Castellane",
    photo: "night",
    alt: "A lighthouse with its lamp lit under a sky full of stars",
    body: [
      "For thirty years the towers along this coast looked after themselves. A timer, a bulb, a visit in spring.",
      "Now there is smoke from the chimneys again. Seven stations have reopened under Keeper, each with a caretaker who lives within sight of the door.",
      "Most of the caretakers are former fishermen. One taught chemistry. All of them can tell you the exact character of their light: two flashes, a pause of ten seconds, two more.",
      "On a wet Tuesday we walked up to Skerrin Head with the youngest of them, a baker's daughter who took the post at twenty-four. She lit the stove, checked the glass for salt and wrote one line in the log.",
      "The log goes back to 1871. The entries are mostly about wind. In the margin of a page from 1903 somebody has written that the tea is finished, and underlined it twice.",
      "Keeper pays the wages from the rooms, and has asked for no public money so far. The council, surprised, has sent a thank-you card.",
      "The coastguard says call-outs near the reopened towers have fallen by a fifth. Somebody, it turns out, is looking out of the window.",
    ],
  },
];
