import { Bricolage_Grotesque, Rock_Salt } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./culture.module.css";
import { type Photo, Wall } from "./wall";

export const metadata = blockMetadata("sections", "culture");

const hand = Rock_Salt({ subsets: ["latin"], weight: "400", variable: "--font-culture-hand" });
const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-culture-sans" });

// Photos: Unsplash. dogs 1548199973-03cce0bbc87b (widened on the left, cut-out made from the same photo),
// desk 1452860606245-08befc0ff44b, tools 1426927308491-6380b6a9936f, pizza 1513104890138-7c749659a591,
// tent 1504280390367-361c6d9f38f4, brushes 1460661419201-fd4cecdf8a8b,
// pug 1629818711606-8fcc2c42a422 (Clay Banks).
// Places are in percent of the wall: x, y, width, tilt. The second set is for phones.
const photos: Photo[] = [
  {
    id: "desk",
    alt: "Tape, scissors and cutters on a blue desk",
    ratio: 760 / 507,
    at: [-2.5, 7, 23.5, -4],
    phone: [-9, 11, 48, -4],
    tape: [[62, 3]],
  },
  {
    id: "pizza",
    alt: "A pizza on a wooden table, one slice pulled out",
    ratio: 760 / 507,
    at: [31, 71, 21.5, 2.5],
    phone: [45, 80, 46, 3],
    tape: [[26, -5]],
  },
  {
    id: "tools",
    alt: "Hand tools hung in rows on a workshop wall",
    ratio: 760 / 507,
    at: [78, 5.5, 25, 3],
    phone: [52, 8, 56, 3],
    tape: [[40, -2]],
  },
  {
    id: "pug",
    alt: "A pug on an office chair by a desk",
    ratio: 539 / 640,
    at: [3.5, 54, 16.5, 3],
    phone: [5, 77.5, 32, -3],
    tape: [[50, -6]],
  },
  {
    id: "brushes",
    alt: "Paint brushes caked in blue, red and green",
    ratio: 1,
    at: [80.5, 53, 16, -4],
    phone: [62, 58, 37, 5],
    tape: [[50, 4]],
  },
  {
    id: "tent",
    alt: "Pine forest seen through the door of an orange tent",
    ratio: 760 / 507,
    at: [56.5, 73, 20.5, -2.5],
    phone: [-6, 58.5, 53, -3],
    tape: [[70, 6]],
  },
  {
    id: "dogs",
    alt: "Two dogs racing down a dirt track",
    ratio: 1500 / 758,
    at: [22, 13.5, 56, -1],
    phone: [-1, 29.5, 107, -2],
    tape: [
      [10, -3],
      [88, 4],
    ],
  },
];

export default function CultureSection() {
  return (
    <section
      className={`${s.root} ${hand.variable} ${sans.variable}`}
      aria-labelledby="culture-title"
    >
      <Wall photos={photos} hint="Pull one off the wall. The tape still sticks.">
        <h2 id="culture-title" className={s.title}>
          <span>Stuff we</span> <span>did not</span>
          <span>invoice</span>
        </h2>
      </Wall>
    </section>
  );
}
