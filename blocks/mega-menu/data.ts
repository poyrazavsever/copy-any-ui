export type Category = { name: string; photo: string; links: string[] };
export type MenuItem = { id: string; label: string; align?: "end"; categories: Category[] };

// Unsplash photos, no people. Credits: Ellen Qin, Phillip Goldsberry, Sunguk Kim and others on unsplash.com.

export const backdrop = "/blocks/mega-menu/backdrop.webp";

export const menus: MenuItem[] = [
  {
    id: "furniture",
    label: "Furniture",
    categories: [
      {
        name: "Chairs",
        photo: "/blocks/mega-menu/chairs.webp",
        links: ["Dining chairs", "Armchairs", "Desk chairs", "Rockers", "Outdoor"],
      },
      {
        name: "Sofas",
        photo: "/blocks/mega-menu/sofas.webp",
        links: ["Two seat", "Three seat", "Corner", "Daybeds"],
      },
      {
        name: "Tables",
        photo: "/blocks/mega-menu/tables.webp",
        links: ["Dining", "Coffee", "Side", "Desks", "Extending", "Made to size"],
      },
      {
        name: "Storage",
        photo: "/blocks/mega-menu/storage.webp",
        links: ["Bookcases", "Sideboards", "Wall shelves", "Hallway"],
      },
      {
        name: "Beds",
        photo: "/blocks/mega-menu/beds.webp",
        links: ["Frames", "Headboards", "Bedside tables"],
      },
      {
        name: "Stools",
        photo: "/blocks/mega-menu/stools.webp",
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
        photo: "/blocks/mega-menu/living.webp",
        links: ["Small spaces", "Reading corners", "Rugs that fit"],
      },
      {
        name: "Kitchen",
        photo: "/blocks/mega-menu/kitchen.webp",
        links: ["Island seating", "Breakfast nooks", "Open shelves", "Pendants"],
      },
      {
        name: "Bedroom",
        photo: "/blocks/mega-menu/bedroom.webp",
        links: ["Under-bed storage", "Guest rooms"],
      },
      {
        name: "Study",
        photo: "/blocks/mega-menu/study.webp",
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
        photo: "/blocks/mega-menu/lighting.webp",
        links: ["Pendants", "Floor lamps", "Table lamps", "Bulbs", "Spare shades"],
      },
      {
        name: "Ceramics",
        photo: "/blocks/mega-menu/ceramics.webp",
        links: ["Vases", "Cups", "Seconds"],
      },
      {
        name: "Rugs",
        photo: "/blocks/mega-menu/rugs.webp",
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
        photo: "/blocks/mega-menu/showroom-1.webp",
        links: ["Tue to Sat, 10 to 18", "Book a visit", "Directions"],
      },
      {
        name: "Ghent",
        photo: "/blocks/mega-menu/showroom-2.webp",
        links: ["Wed to Sun, 11 to 19", "Book a visit", "Directions"],
      },
    ],
  },
];

export const plainLinks = ["Journal", "Contact"];
