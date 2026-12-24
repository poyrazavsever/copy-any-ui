/**
 * Four walks on an island that does not exist. The paths were laid over the height field once, going
 * around what is too steep; every sample is 200 m or so from the last one, with its height in metres.
 * Length, climb and all times come from these samples.
 */

export type Grade = "Easy" | "Moderate" | "Hard";

export type Walk = {
  id: string;
  name: string;
  grade: Grade;
  km: number;
  /** Where the eye stands when this walk is chosen, in turns around the island (radians). */
  yaw: number;
  /** Name, place on the walk from 0 to 1, minutes of rest. */
  stops: { name: string; at: number; rest: number }[];
  path: [number, number][];
  heights: number[];
};

const pairs = (text: string) =>
  text.split(" ").map((p) => p.split(",").map((n) => Number(n) / 1000) as [number, number]);
const list = (text: string) => text.split(" ").map(Number);

export const walks: Walk[] = [
  {
    id: "loop",
    name: "Hale Saddle",
    grade: "Hard",
    km: 12.6,
    yaw: -0.35,
    stops: [
      { name: "South Quay", at: 0, rest: 0 },
      { name: "Hale", at: 0.307, rest: 25 },
      { name: "The Saddle", at: 0.482, rest: 10 },
      { name: "Kite Rock", at: 0.751, rest: 15 },
      { name: "Eel Bay", at: 1, rest: 0 },
    ],
    path: pairs(
      "498,593 482,580 467,567 453,553 438,538 424,524 410,510 397,495 383,480 368,467 354,453 340,438 329,422 318,404 309,386 301,368 284,360 265,362 246,361 229,371 237,369 251,355 265,341 284,335 304,336 324,334 341,324 352,307 365,293 384,285 401,275 418,264 437,260 457,258 476,252 494,243 508,229 515,211 516,191 514,171 518,152 530,136 545,123 563,113 581,104 596,91 605,73 616,57 630,47 648,42 667,48 672,66 687,79 704,89 721,100 735,114 751,127 766,140 779,154 792,170 804,186 817,202 830,217 843,232",
    ),
    heights: list(
      "17 28 42 58 76 96 118 139 174 225 270 295 333 405 443 425 421 499 635 718 706 674 690 725 728 713 690 640 611 617 617 589 560 562 549 524 507 496 497 505 522 562 610 628 620 618 662 709 669 608 569 501 415 345 289 230 175 143 122 101 80 60 39 16",
    ),
  },
  {
    id: "west",
    name: "Brannock",
    grade: "Hard",
    km: 12.9,
    yaw: 0.25,
    stops: [
      { name: "Sand Cove", at: 0, rest: 0 },
      { name: "Brannock", at: 0.369, rest: 30 },
      { name: "Little Brannock", at: 0.67, rest: 10 },
      { name: "Gull Head", at: 1, rest: 0 },
    ],
    path: pairs(
      "-1018,173 -1022,153 -1028,134 -1033,115 -1037,95 -1036,76 -1028,57 -1020,39 -1017,20 -1023,1 -1030,-18 -1028,-37 -1037,-55 -1044,-73 -1047,-93 -1038,-109 -1019,-114 -999,-112 -980,-106 -960,-106 -945,-117 -936,-135 -930,-154 -925,-173 -922,-192 -922,-200 -915,-218 -907,-237 -906,-256 -899,-257 -882,-247 -862,-245 -842,-248 -823,-254 -804,-258 -784,-255 -766,-249 -747,-241 -731,-230 -713,-222 -694,-216 -675,-210 -659,-199 -647,-183 -644,-181 -635,-195 -624,-210 -616,-228 -608,-246 -601,-265 -599,-285 -600,-305 -604,-324 -608,-344 -607,-363 -601,-382 -593,-400 -582,-417 -571,-434 -560,-451 -550,-467 -539,-484 -533,-503 -532,-523 -532,-543 -532,-562",
    ),
    heights: list(
      "17 29 41 53 67 84 116 186 252 266 285 346 435 506 554 607 652 696 752 822 861 864 892 953 1004 980 931 912 863 765 661 602 582 568 560 548 522 494 458 441 450 462 497 541 531 454 382 351 326 285 235 193 157 131 116 106 91 71 51 34 24 18 18 21 22 18",
    ),
  },
  {
    id: "crag",
    name: "Tern Crag",
    grade: "Moderate",
    km: 8.7,
    yaw: -0.5,
    stops: [
      { name: "East Slip", at: 0, rest: 0 },
      { name: "Tern Crag", at: 0.432, rest: 25 },
      { name: "Fold Hut", at: 0.525, rest: 15 },
      { name: "North Light", at: 1, rest: 0 },
    ],
    path: pairs(
      "1003,198 988,184 976,168 964,152 954,135 944,118 933,101 922,85 911,69 900,52 888,36 877,20 865,4 847,0 827,0 808,-6 803,-23 790,-38 796,-38 813,-27 832,-27 851,-33 870,-39 886,-51 896,-67 905,-85 913,-103 920,-122 926,-141 937,-157 948,-174 960,-189 976,-201 988,-217 1001,-231 1014,-246 1026,-262 1036,-279 1045,-297 1053,-315 1062,-332 1072,-349 1083,-366 1091,-384 1098,-402",
    ),
    heights: list(
      "18 27 29 33 43 59 77 98 126 164 209 248 297 383 460 535 647 731 763 799 785 716 690 686 652 605 550 484 417 369 322 246 191 183 153 108 80 59 47 45 43 30 18 17 18",
    ),
  },
  {
    id: "bays",
    name: "Bay to bay",
    grade: "Easy",
    km: 8.6,
    yaw: 0.3,
    stops: [
      { name: "Otter Bay", at: 0, rest: 0 },
      { name: "Low Fell", at: 0.581, rest: 30 },
      { name: "Hollow Bay", at: 1, rest: 0 },
    ],
    path: pairs(
      "-387,418 -371,407 -354,397 -337,385 -325,370 -322,351 -322,331 -327,311 -333,292 -339,274 -346,255 -347,235 -348,215 -352,196 -358,177 -365,158 -371,139 -374,119 -377,100 -373,80 -373,61 -379,42 -381,22 -379,2 -378,-17 -377,-28 -376,-8 -368,10 -350,12 -333,2 -315,-7 -295,-10 -276,-13 -256,-12 -236,-11 -216,-9 -196,-8 -176,-9 -156,-10 -137,-14 -117,-17 -97,-17 -77,-17 -57,-17",
    ),
    heights: list(
      "16 19 21 17 15 18 20 18 21 34 43 44 47 51 57 74 117 184 242 272 299 336 363 378 409 426 386 323 304 318 300 267 243 209 180 152 127 111 86 63 50 37 26 16",
    ),
  },
];

export const LAST_FERRY = 18 * 60;

/** Height at a place on the walk, and the metres climbed until there. */
export function until(walk: Walk, at: number) {
  const f = Math.min(1, Math.max(0, at)) * (walk.heights.length - 1);
  const i = Math.min(walk.heights.length - 2, Math.floor(f));
  const height = walk.heights[i] + (walk.heights[i + 1] - walk.heights[i]) * (f - i);
  let climb = Math.max(0, height - walk.heights[i]);
  for (let k = 1; k <= i; k++) climb += Math.max(0, walk.heights[k] - walk.heights[k - 1]);
  return { height, climb, km: walk.km * Math.min(1, Math.max(0, at)) };
}

/** 5 km an hour, and ten minutes more for every 100 m up. */
export const minutes = (walk: Walk, at = 1) => {
  const { km, climb } = until(walk, at);
  return km * 12 + climb / 10;
};

export const top = (walk: Walk) => Math.max(...walk.heights);

/** When you reach each stop, after the rests before it. */
export function day(walk: Walk, start: number) {
  let rested = 0;
  return walk.stops.map((stop) => {
    const time = Math.round((start + minutes(walk, stop.at) + rested) / 5) * 5;
    rested += stop.rest;
    return { ...stop, time };
  });
}

export const clock = (t: number) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.round(t) % 60).padStart(2, "0")}`;

export const span = (t: number) =>
  `${Math.floor(t / 60)} h ${String(Math.round(t) % 60).padStart(2, "0")}`;
