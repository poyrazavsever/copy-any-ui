/** Your plants: how each one is doing, how much it needs (in ml), and when it is next. */
export const PLANTS = [
  {
    name: "Monstera",
    says: "Thirsty since Tuesday",
    needs: 350,
    next: "Friday",
    picture: require("./pictures/monstera.webp"),
  },
  {
    name: "Peace lily",
    says: "Last drink was a week ago",
    needs: 250,
    next: "Sunday",
    picture: require("./pictures/lily.webp"),
  },
  {
    name: "Pilea",
    says: "Dry on top, damp below",
    needs: 150,
    next: "Saturday",
    picture: require("./pictures/pilea.webp"),
  },
  {
    name: "Snake plant",
    says: "Only wants a sip, once a month",
    needs: 100,
    next: "next month",
    picture: require("./pictures/snake.webp"),
  },
  {
    name: "Kentia palm",
    says: "Likes its soil a little damp",
    needs: 300,
    next: "Monday",
    picture: require("./pictures/palm.webp"),
  },
];

type Plant = (typeof PLANTS)[number];

/** What the plant says for itself, by how much it has had. */
export function sentence(plant: Plant, ml: number) {
  if (ml === 0) return plant.says;
  if (ml < plant.needs) return "Keep going, it is drinking";
  if (ml <= plant.needs * 1.2) return `That is enough until ${plant.next}`;
  return "A bit much, but it will forgive you";
}
