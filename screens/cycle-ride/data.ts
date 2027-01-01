export type RouteId = "lake" | "mill" | "hills";
export type Turn = { at: number; way: "left" | "right"; road: string };
export type Route = {
  id: RouteId;
  name: string;
  /** Kilometre and height above the sea, in metres. The climb, the time and the speed all come from this. */
  heights: [km: number, metres: number][];
  turns: Turn[];
  /** Kilometres where you have to stop, such as a light. */
  stops: number[];
  /** The round on the map, 400 by 370, all in one scale. */
  way: [x: number, y: number][];
};

export const ROUTES: Route[] = [
  {
    id: "lake",
    name: "Round the lake",
    heights: [
      [0, 210],
      [2, 204],
      [5, 206],
      [8, 212],
      [11, 205],
      [14, 216],
      [16.5, 208],
      [18.4, 210],
    ],
    turns: [
      { at: 1.6, way: "left", road: "Shore Path" },
      { at: 9.2, way: "left", road: "Ferry Road" },
      { at: 16.1, way: "right", road: "Ford Street" },
    ],
    stops: [16.3],
    way: [
      [196, 262],
      [227, 250],
      [251, 225],
      [285, 219],
      [311, 242],
      [309, 279],
      [279, 300],
      [240, 297],
      [214, 285],
    ],
  },
  {
    id: "mill",
    name: "Mill valley",
    heights: [
      [0, 210],
      [3, 216],
      [5, 228],
      [8, 310],
      [10, 372],
      [12.5, 330],
      [15, 268],
      [17, 262],
      [20, 298],
      [22, 356],
      [24, 412],
      [26, 380],
      [29, 284],
      [31, 240],
      [34, 210],
    ],
    turns: [
      { at: 3.1, way: "left", road: "Mill Lane" },
      { at: 7.4, way: "right", road: "Church Hill" },
      { at: 12.9, way: "left", road: "Old Station Road" },
      { at: 17.9, way: "right", road: "Orchard Way" },
      { at: 19.6, way: "left", road: "Quarry Road" },
      { at: 24.6, way: "right", road: "Long Meadow" },
      { at: 29.8, way: "left", road: "River Road" },
      { at: 33.2, way: "right", road: "Ford Street" },
    ],
    stops: [18.2],
    way: [
      [196, 262],
      [178, 227],
      [191, 181],
      [164, 147],
      [115, 138],
      [70, 163],
      [53, 212],
      [69, 262],
      [58, 312],
      [97, 340],
      [146, 324],
      [164, 287],
    ],
  },
  {
    id: "hills",
    name: "Three hills",
    heights: [
      [0, 210],
      [4, 250],
      [8, 402],
      [10, 470],
      [14, 300],
      [17, 268],
      [21, 420],
      [24, 548],
      [28, 360],
      [32, 300],
      [36, 380],
      [39, 496],
      [43, 330],
      [47, 250],
      [52.6, 210],
    ],
    turns: [
      { at: 3.8, way: "right", road: "Beacon Road" },
      { at: 13.6, way: "right", road: "Lower Lane" },
      { at: 16.8, way: "left", road: "Quarry Road" },
      { at: 31.4, way: "right", road: "Forest Road" },
      { at: 46.2, way: "right", road: "River Road" },
    ],
    stops: [47.5],
    way: [
      [196, 262],
      [208, 206],
      [246, 160],
      [232, 104],
      [262, 52],
      [326, 34],
      [366, 82],
      [352, 140],
      [376, 190],
      [372, 262],
      [366, 330],
      [300, 362],
      [226, 350],
      [206, 310],
    ],
  },
];

/** The ride you open the app on: Mill valley, half way. */
export const NOW = { route: "mill" as RouteId, km: 17.35 };
/** The sample ride runs this many times faster than a real one, so you can see it move. */
export const PACE = 16;
/** Kilometres since the chain was oiled and since the tyres were new, before today. */
export const CARE = { chain: 168, oil: 200, tyres: 2140, check: 3000 };
