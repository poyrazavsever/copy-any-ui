/* What is really set, drawer by drawer. Replace these with the cookies of your own site. */

export type Bake = "chip" | "jam" | "ring" | "butter";
export type Cookie = {
  name: string;
  does: string;
  lasts: string;
  bake: Bake;
  /** Where it lies: part of the width, and rem from the front of the drawer. */
  x: number;
  y: number;
};
export type Drawer = { id: string; title: string; why: string; fixed?: boolean; cookies: Cookie[] };

export const drawers: Drawer[] = [
  {
    id: "needed",
    title: "Needed",
    why: "The shop breaks without.",
    fixed: true,
    cookies: [
      {
        name: "kite_session",
        does: "Keeps you signed in while you walk from page to page.",
        lasts: "until you close the browser",
        bake: "butter",
        x: 0.27,
        y: 0.7,
      },
      {
        name: "kite_form",
        does: "Checks that an order really came from you.",
        lasts: "until you close the browser",
        bake: "chip",
        x: 0.7,
        y: 2.3,
      },
      {
        name: "kite_choice",
        does: "Remembers what you decide here, so we ask once.",
        lasts: "6 months",
        bake: "ring",
        x: 0.3,
        y: 5.7,
      },
    ],
  },
  {
    id: "comfort",
    title: "Language and basket",
    why: "For when you return.",
    cookies: [
      {
        name: "kite_basket",
        does: "Your basket is still full when you return.",
        lasts: "14 days",
        bake: "jam",
        x: 0.29,
        y: 1.3,
      },
      {
        name: "kite_lang",
        does: "Your language, so you choose it once.",
        lasts: "1 year",
        bake: "ring",
        x: 0.73,
        y: 0.5,
      },
      {
        name: "kite_currency",
        does: "Pounds or euros.",
        lasts: "1 year",
        bake: "butter",
        x: 0.62,
        y: 5,
      },
    ],
  },
  {
    id: "visits",
    title: "Counting visits",
    why: "Shows which pages fail.",
    cookies: [
      {
        name: "count_visit",
        does: "Counts you once instead of ten times. No name, no address.",
        lasts: "30 days",
        bake: "chip",
        x: 0.7,
        y: 1.1,
      },
      {
        name: "count_path",
        does: "Which pages you opened, in which order.",
        lasts: "until you close the browser",
        bake: "jam",
        x: 0.27,
        y: 0.6,
      },
    ],
  },
  {
    id: "ads",
    title: "Advertising",
    why: "Good for us, not for you.",
    cookies: [
      {
        name: "ad_from",
        does: "Which advert brought you here.",
        lasts: "30 days",
        bake: "ring",
        x: 0.26,
        y: 1.6,
      },
      {
        name: "ad_seen",
        does: "How often you have seen our adverts.",
        lasts: "90 days",
        bake: "chip",
        x: 0.71,
        y: 0.5,
      },
      {
        name: "ad_match",
        does: "Lets advertisers know you again on other websites.",
        lasts: "13 months",
        bake: "jam",
        x: 0.66,
        y: 5.3,
      },
    ],
  },
];
