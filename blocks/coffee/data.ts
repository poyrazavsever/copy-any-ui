// Photos, all from Unsplash. Cup: photo-1549652127-2e5e59e86a7a. Beans: 1587049016823-69ef9d68bd44.
// Latte: 1506188044630-210826194885. Bar: 1767973198381-ad489dc8f351.
// Counter: 1796315550320-bf55e227b732. Sugar croissant: 1661750646636-d9a565c6c55c.
// Butter croissant: 1633998908137-d50f3d02e498. Tray: 1712262583546-8caaeb0e4761.

export type Drink = { name: string; note: string; price: number };

export const menu: Record<string, Drink[]> = {
  Coffee: [
    { name: "Espresso", note: "Double, house blend", price: 2.8 },
    { name: "Cortado", note: "Half coffee, half warm milk", price: 3.4 },
    { name: "Flat white", note: "Short, with silky milk", price: 3.7 },
    { name: "Cappuccino", note: "Dry foam, grated cocoa", price: 3.8 },
    { name: "Honey latte", note: "Somerset heather honey", price: 4.3 },
    { name: "Filter", note: "One farm, changes on Monday", price: 3.2 },
  ],
  Iced: [
    { name: "Iced latte", note: "The one in the picture", price: 4.2 },
    { name: "Cold brew", note: "Steeped for eighteen hours", price: 4 },
    { name: "Iced mocha", note: "Dark chocolate, sea salt", price: 4.6 },
    { name: "Espresso tonic", note: "Slice of grapefruit", price: 4.4 },
    { name: "Orange cloud", note: "Fresh juice under a double", price: 4.7 },
    { name: "Affogato", note: "Vanilla ice cream, hot shot", price: 5 },
  ],
  Tea: [
    { name: "Breakfast", note: "Loose leaf, proper pot", price: 3 },
    { name: "Earl Grey", note: "Bergamot, light body", price: 3 },
    { name: "Matcha latte", note: "Whisked by hand", price: 4.5 },
    { name: "Chai", note: "Simmered with ginger", price: 4 },
    { name: "Fresh mint", note: "From the back yard", price: 2.8 },
    { name: "Hojicha", note: "Roasted, low caffeine", price: 3.6 },
  ],
  Baked: [
    { name: "Butter croissant", note: "Out of the oven at 7:10", price: 3.1 },
    { name: "Almond croissant", note: "Yesterday's, twice baked", price: 3.8 },
    { name: "Cheese scone", note: "Westcombe cheddar", price: 3.3 },
    { name: "Banana bread", note: "Toasted, salted butter", price: 3.5 },
    { name: "Cardamom bun", note: "Weekends only", price: 3.6 },
    { name: "Oat cookie", note: "Raisins, no apology", price: 2.4 },
  ],
};

export const pairing: Drink = {
  name: "Croissant and flat white",
  note: "Before eleven",
  price: 5.9,
};

export const shops = [
  {
    id: "North Street",
    address: "41 North Street, Bristol",
    phone: "0117 496 0142",
    photo: "/blocks/coffee/bar.webp",
    alt: "Tiled bar on North Street with a row of tan leather stools",
    hours: [
      ["Mon to Fri", 6.5, 18],
      ["Saturday", 7.5, 18],
      ["Sunday", 8, 16],
    ] as [string, number, number][],
  },
  {
    id: "Gloucester Road",
    address: "209 Gloucester Road, Bristol",
    phone: "0117 496 0178",
    photo: "/blocks/coffee/counter.webp",
    alt: "Long counter on Gloucester Road, green front, plants and wooden tables",
    hours: [
      ["Mon to Fri", 7, 17],
      ["Saturday", 8, 17],
      ["Sunday", 9, 15],
    ] as [string, number, number][],
  },
];

export const clock = (h: number) => `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;
export const pounds = (n: number) => `£${n.toFixed(2)}`;
