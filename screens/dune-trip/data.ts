import type { ImageSource } from "expo-image";

export type Moment = { time: string; title: string; text: string };
export type Place = {
  id: string;
  name: string;
  line: string;
  days: number;
  euros: number;
  leaves: string;
  ground: string;
  /** Which part of the picture stays in view when it is cropped. */
  focus: `${number}%`;
  picture: ImageSource;
  /** Always five, one for each light in theme.ts. */
  day: Moment[];
};

export const PLACES: Place[] = [
  {
    id: "saffra",
    name: "Saffra",
    line: "Red plains around one flat mountain.",
    days: 3,
    euros: 480,
    leaves: "Thursday 14 October",
    ground: "#F6BE8C",
    focus: "46%",
    picture: require("./pictures/desert.webp"),
    day: [
      {
        time: "06:10",
        title: "First light",
        text: "Tea by the fire while the mountain turns red.",
      },
      {
        time: "09:00",
        title: "Set off",
        text: "Eight flat kilometres. The camels carry the bags.",
      },
      { time: "13:00", title: "Rest", text: "Lunch and a long sleep in the shade of the rock." },
      { time: "17:30", title: "The ridge", text: "A short climb to watch the plain go quiet." },
      { time: "21:00", title: "Camp", text: "Bread from the ashes, then bed under open sky." },
    ],
  },
  {
    id: "wadi",
    name: "Wadi Orr",
    line: "A dry river between high walls.",
    days: 4,
    euros: 620,
    leaves: "Monday 18 October",
    ground: "#F3CDA4",
    focus: "45%",
    picture: require("./pictures/red.webp"),
    day: [
      {
        time: "06:20",
        title: "Cold sand",
        text: "Shoes off. The river bed is soft before the sun.",
      },
      {
        time: "09:00",
        title: "Into the walls",
        text: "Six kilometres upstream, with shade all the way.",
      },
      { time: "13:00", title: "The spring", text: "Fill the bottles and eat under the tamarisk." },
      { time: "17:15", title: "Echo bend", text: "The walls hold the last sun. Say something." },
      { time: "21:00", title: "Camp", text: "Lentils, a small fire and a strip of stars." },
    ],
  },
  {
    id: "tellin",
    name: "Tellin",
    line: "Rocks the wind has carved for ages.",
    days: 2,
    euros: 340,
    leaves: "Saturday 23 October",
    ground: "#F2C3A6",
    focus: "62%",
    picture: require("./pictures/wadi.webp"),
    day: [
      {
        time: "06:30",
        title: "Long shadows",
        text: "Coffee on the sand with the rocks to ourselves.",
      },
      {
        time: "09:15",
        title: "The carved wall",
        text: "Five easy kilometres along the old stone.",
      },
      {
        time: "13:00",
        title: "Under the ledge",
        text: "Flatbread, dates and two hours of doing nothing.",
      },
      { time: "17:00", title: "Last dune", text: "Walk up slowly. Run all the way down." },
      { time: "20:45", title: "Camp", text: "Soup, blankets and a story from the guide." },
    ],
  },
];
