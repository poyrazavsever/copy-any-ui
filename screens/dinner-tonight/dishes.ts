/** Six dinners for two. The shopping list holds what the picture shows. */
export const DISHES = [
  {
    id: "clams",
    name: "Clam\npasta",
    minutes: 35,
    with: "noodles and clams",
    picture: require("./pictures/clams.webp"),
    shop: [
      ["Wide egg noodles", "250 g"],
      ["Clams, in the shell", "600 g"],
      ["Chopped tomatoes", "1 tin"],
      ["Cherry tomatoes", "a handful"],
      ["Basil", "1 bunch"],
    ],
  },
  {
    id: "salmon",
    name: "Herb\nsalmon",
    minutes: 30,
    with: "quinoa and broccoli",
    picture: require("./pictures/salmon.webp"),
    shop: [
      ["Salmon fillet", "300 g"],
      ["Broccoli", "1 head"],
      ["Quinoa", "150 g"],
      ["Celery", "2 sticks"],
      ["Parsley and almonds", "a handful"],
    ],
  },
  {
    id: "carrots",
    name: "Sweet\ncarrots",
    minutes: 25,
    with: "tomatoes and olives",
    picture: require("./pictures/saffron.webp"),
    shop: [
      ["Carrots", "5"],
      ["Small tomatoes", "250 g"],
      ["Black olives", "1 jar"],
      ["Pea shoots", "1 box"],
      ["Balsamic glaze", "a little"],
    ],
  },
  {
    id: "caesar",
    name: "Chicken\nCaesar",
    minutes: 20,
    with: "lettuce and tomato",
    picture: require("./pictures/caesar.webp"),
    shop: [
      ["Chicken breast", "300 g"],
      ["Lettuce", "1 head"],
      ["Cherry tomatoes", "250 g"],
      ["Parmesan", "60 g"],
      ["Bread, for croutons", "2 slices"],
    ],
  },
  {
    id: "cod",
    name: "Crisp\ncod",
    minutes: 25,
    with: "peas, corn and beans",
    picture: require("./pictures/cod.webp"),
    shop: [
      ["Cod, with the skin", "300 g"],
      ["Peas", "150 g"],
      ["Sweetcorn", "1 tin"],
      ["Green beans", "100 g"],
      ["Red onion", "1"],
    ],
  },
  {
    id: "garden",
    name: "Ruby\nsalad",
    minutes: 15,
    with: "corn and pomegranate",
    picture: require("./pictures/garden.webp"),
    shop: [
      ["Pomegranate", "1"],
      ["Curly lettuce", "1 head"],
      ["Sweetcorn", "1 tin"],
      ["Cucumber", "1 small"],
      ["White cheese, to grate", "80 g"],
    ],
  },
];

export type Dish = (typeof DISHES)[number];
