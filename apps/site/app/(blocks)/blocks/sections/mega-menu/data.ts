export type Category = { name: string; photo: string; links: string[] };
export type MenuItem = { id: string; label: string; align?: "end"; categories: Category[] };

// Unsplash photos, no people. Credits: Ellen Qin, Phillip Goldsberry, Sunguk Kim and others on unsplash.com.
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=520&h=460&fit=crop&q=80&auto=format`;

export const backdrop =
  "https://images.unsplash.com/photo-1724582586529-62622e50c0b3?w=2000&q=80&auto=format";

export const menus: MenuItem[] = [
  {
    id: "furniture",
    label: "Furniture",
    categories: [
      {
        name: "Chairs",
        photo: photo("1554104707-a76b270e4bbb"),
        links: ["Dining chairs", "Armchairs", "Desk chairs", "Rockers", "Outdoor"],
      },
      {
        name: "Sofas",
        photo: photo("1555041469-a586c61ea9bc"),
        links: ["Two seat", "Three seat", "Corner", "Daybeds"],
      },
      {
        name: "Tables",
        photo: photo("1632800617920-42b872bf40fa"),
        links: ["Dining", "Coffee", "Side", "Desks", "Extending", "Made to size"],
      },
      {
        name: "Storage",
        photo: photo("1594620302200-9a762244a156"),
        links: ["Bookcases", "Sideboards", "Wall shelves", "Hallway"],
      },
      {
        name: "Beds",
        photo: photo("1522771739844-6a9f6d5f14af"),
        links: ["Frames", "Headboards", "Bedside tables"],
      },
      {
        name: "Stools",
        photo: photo("1503602642458-232111445657"),
        links: ["Bar height", "Counter height", "Low"],
      },
    ],
  },
  {
    id: "rooms",
    label: "Rooms",
    categories: [
      {
        name: "Living room",
        photo: photo("1618220179428-22790b461013"),
        links: ["Small spaces", "Reading corners", "Rugs that fit"],
      },
      {
        name: "Kitchen",
        photo: photo("1600585152220-90363fe7e115"),
        links: ["Island seating", "Breakfast nooks", "Open shelves", "Pendants"],
      },
      {
        name: "Bedroom",
        photo: photo("1540518614846-7eded433c457"),
        links: ["Under-bed storage", "Guest rooms"],
      },
      {
        name: "Study",
        photo: photo("1518455027359-f3f8164ba6bd"),
        links: ["Desks under 120 cm", "Task lamps", "Cable-free"],
      },
    ],
  },
  {
    id: "objects",
    label: "Objects",
    categories: [
      {
        name: "Lighting",
        photo: photo("1513506003901-1e6a229e2d15"),
        links: ["Pendants", "Floor lamps", "Table lamps", "Bulbs", "Spare shades"],
      },
      {
        name: "Ceramics",
        photo: photo("1565193566173-7a0ee3dbe261"),
        links: ["Vases", "Cups", "Seconds"],
      },
      {
        name: "Rugs",
        photo: photo("1600166898405-da9535204843"),
        links: ["Flat weave", "Wool pile", "Runners", "Samples"],
      },
    ],
  },
  {
    id: "showrooms",
    label: "Showrooms",
    align: "end",
    categories: [
      {
        name: "Porto",
        photo: photo("1497366811353-6870744d04b2"),
        links: ["Tue to Sat, 10 to 18", "Book a visit", "Directions"],
      },
      {
        name: "Ghent",
        photo: photo("1524758631624-e2822e304c36"),
        links: ["Wed to Sun, 11 to 19", "Book a visit", "Directions"],
      },
    ],
  },
];

export const plainLinks = ["Journal", "Contact"];
