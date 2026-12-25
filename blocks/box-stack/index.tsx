import { Big_Shoulders_Stencil, Schibsted_Grotesk } from "next/font/google";
import s from "./box-stack.module.css";
import { type Month, Pile } from "./pile";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-box-text" });
const print = Big_Shoulders_Stencil({ subsets: ["latin"], variable: "--font-box-print" });

const months: Month[] = [
  {
    name: "January",
    mark: "lathe",
    value: "1",
    text: "second-hand lathe, two centimetres wider than our front door.",
  },
  {
    name: "February",
    mark: "shade",
    value: "14",
    text: "shades spun before one came out round. It hangs over the till.",
  },
  {
    name: "March",
    mark: "paper",
    value: "62",
    text: "orders after one kind newspaper column. We had nine in stock.",
  },
  {
    name: "April",
    mark: "candle",
    value: "3",
    text: "days without power. We packed your lamps by candlelight.",
  },
  {
    name: "May",
    mark: "cable",
    value: "212",
    text: "metres of cloth cable, wound by hand in the yard.",
  },
  {
    name: "June",
    mark: "sea",
    value: "0",
    text: "lamps made. We locked the door and went to the sea.",
  },
  {
    name: "July",
    mark: "switch",
    value: "27",
    text: "lamps came back with a loose switch. We fixed them all and paid the post.",
  },
  {
    name: "August",
    mark: "keys",
    value: "2",
    text: "new sets of keys: Ines runs the lathe, Tomas picks up the phone.",
  },
  {
    name: "September",
    mark: "parcel",
    value: "418",
    text: "parcels sent, more than in the whole spring.",
  },
  {
    name: "October",
    mark: "book",
    value: "9",
    text: "school libraries got reading lamps for what they cost us.",
  },
  {
    name: "November",
    mark: "window",
    value: "35",
    text: "lamps in one shop window in Lyon, all switched on at dusk.",
  },
  {
    name: "December",
    mark: "lamp",
    value: "1,268",
    text: "lamps left the workshop this year. Thank you for reading by them.",
  },
];

export default function BoxStackPage() {
  return (
    <main className={`${s.root} ${sans.variable} ${print.variable}`}>
      <Pile months={months} />
    </main>
  );
}
