import type { Shop } from "./time";

/** Everything the section says comes from here. Change this and the rest follows. */
export const shop: Shop = {
  name: "Radish & Rye",
  timeZone: "Europe/London",
  breakName: "Lunch",
  phone: "01632 960 553",
  address: ["14 Pump Street", "Averstone"],
  /** Monday first. A closing time earlier than its opening time belongs to the next morning. */
  week: [
    [
      ["08:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [
      ["08:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [
      ["08:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [
      ["08:00", "13:00"],
      ["14:00", "00:30"],
    ],
    [
      ["08:00", "13:00"],
      ["14:00", "19:00"],
    ],
    [["09:00", "17:00"]],
    [["10:00", "14:00"]],
  ],
  /** "12-25" comes back every year, "2027-03-26" happens once. No hours means closed. */
  exceptions: [
    { date: "01-01", name: "New Year’s Day", hours: [] },
    { date: "2027-03-26", name: "Good Friday", hours: [["09:00", "13:00"]] },
    { date: "2027-03-29", name: "Easter Monday", hours: [] },
    { date: "2027-05-03", name: "May bank holiday", hours: [["10:00", "14:00"]] },
    { date: "2027-08-30", name: "August bank holiday", hours: [["10:00", "14:00"]] },
    { date: "12-24", name: "Christmas Eve", hours: [["08:00", "15:00"]] },
    { date: "12-25", name: "Christmas Day", hours: [] },
    { date: "12-26", name: "Boxing Day", hours: [] },
    { date: "2026-12-28", name: "Bank holiday", hours: [["10:00", "14:00"]] },
  ],
  directions: [
    {
      from: "From the station",
      way: "Left out of the main door, over the footbridge, then second right. Four minutes on foot.",
    },
    {
      from: "By bus",
      way: "The 14 and the 22 stop at the Corn Hall. We are across the road, under the green awning.",
    },
    { from: "By car", way: "Pump Yard is behind the shop. The first half hour is free." },
  ],
  /** What the server draws, before the visitor’s clock is known. */
  firstRender: { date: "2026-12-31", time: "23:50" },
};
