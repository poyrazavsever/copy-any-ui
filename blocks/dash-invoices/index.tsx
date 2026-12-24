import { Red_Hat_Display } from "next/font/google";
import s from "./dash-invoices.module.css";
import { Desk, type Invoice } from "./desk";

const sans = Red_Hat_Display({ subsets: ["latin"], variable: "--font-invoices" });

// Today is 14 November on this desk. Waited counts the days from sending to payment, or to today.
const invoices: Invoice[] = [
  {
    id: "118",
    client: "Fennel Bakery",
    person: "Maud Eriksen",
    mark: "leaf",
    due: "5 Nov",
    when: "9 days late",
    late: true,
    sent: "22 Oct",
    opened: "22 Oct",
    waited: 23,
    lines: [
      ["Shop signs", 2400],
      ["Price cards", 1150],
      ["Paper bags", 680],
    ],
  },
  {
    id: "121",
    client: "Tidewell Swim Club",
    person: "Amir Haddad",
    mark: "wave",
    due: "17 Nov",
    when: "In 3 days",
    sent: "3 Nov",
    opened: "4 Nov",
    waited: 11,
    lines: [
      ["Logo and colours", 4200],
      ["Website", 3850],
      ["Lane banners", 1000],
    ],
  },
  {
    id: "122",
    client: "Nettle Books",
    person: "Ines Caro",
    mark: "book",
    due: "24 Nov",
    when: "In 10 days",
    sent: "10 Nov",
    opened: "11 Nov",
    waited: 4,
    lines: [
      ["Six book covers", 3900],
      ["Launch poster", 620],
      ["Bookmarks", 600],
    ],
  },
  {
    id: "124",
    client: "Harrow Cycles",
    person: "Tomasz Wren",
    mark: "wheel",
    due: "8 Dec",
    when: "In 24 days",
    sent: "12 Nov",
    waited: 2,
    lines: [
      ["Frame graphics", 3300],
      ["Photo direction", 1450],
      ["Catalogue", 2900],
    ],
  },
  {
    id: "119",
    client: "Corner Pharmacy",
    person: "Jonas Okafor",
    mark: "cross",
    due: "14 Nov",
    when: "Paid 11 Nov",
    paid: "11 Nov",
    sent: "26 Oct",
    opened: "27 Oct",
    waited: 16,
    lines: [
      ["Packaging", 3160],
      ["Window display", 1240],
      ["Door hours sign", 800],
    ],
  },
  {
    id: "115",
    client: "Little Observatory",
    person: "Bea Lindqvist",
    mark: "star",
    due: "6 Nov",
    when: "Paid 3 Nov",
    paid: "3 Nov",
    sent: "22 Oct",
    opened: "23 Oct",
    waited: 12,
    lines: [
      ["Exhibition signs", 4600],
      ["Star map", 1500],
      ["Tickets", 740],
    ],
  },
];

export default function DashInvoicesPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <Desk invoices={invoices} />
    </div>
  );
}
