export type Time = "day" | "night";

export const days = [
  { id: "fri", name: "Friday", date: "9", head: "Wren Hollow", late: "Nine Lanterns" },
  { id: "sat", name: "Saturday", date: "10", head: "Oda Marsh Band", late: "Low Ember" },
  { id: "sun", name: "Sunday", date: "11", head: "Tall Paper", late: "Mothlight" },
] as const;
export type DayId = (typeof days)[number]["id"];

/** The rest of the bill, by time of day: a middle size and a small size. */
export const rest = {
  day: {
    mid: ["Ines Calder", "Fir & Sons", "Bramble Radio", "The Slow Post", "Juna Reed"],
    small: [
      "Kettle Choir",
      "Osk",
      "Pine Marten",
      "Lido Lido",
      "Hedge School",
      "Marl",
      "Anna Tarn",
      "Goodnight Barn",
      "Plum Street Brass",
      "Tove Lind",
    ],
  },
  night: {
    mid: ["DJ Nettle", "Kiln Room", "Sable Sound", "Undertow 45"],
    small: [
      "Phosphor",
      "Mira Volt",
      "Owl Hours",
      "Dub Orchard",
      "Slow Magnet",
      "Peat",
      "Black Kite",
      "Radio Fungi",
    ],
  },
} as const;

export const hero = {
  day: { place: "Ashmere Forest", big: "9–11", under: "July 2027" },
  night: { place: "After dark", big: "23–05", under: "The Kiln & The Hollow" },
} as const;

/** One day, two days, all three. */
export const prices = [0, 79, 139, 179] as const;
export const pitch = 35;

export const routes = [
  {
    name: "By train",
    text: "Ashmere Halt is two hours from the city on the forest line. Shuttle buses meet every train from Friday noon and leave again until Monday at 14:00.",
  },
  {
    name: "By bike",
    text: "Follow the canal path for 38 km, then the yellow arrows. There is a guarded barn for a thousand bikes and a mechanic who works for coffee.",
  },
  {
    name: "By car",
    text: "Parking is €20 per car, or free with four people inside. Fields open Friday at 9:00. Leave the keys with the marshal if you plan to stay for the night stages.",
  },
] as const;
