/* Three demo repairs. The steps are the same for everybody, a date means the step is done. */

export const steps = ["Received", "Opened", "Cleaned", "Oiled and closed", "On test", "Posted"];

export type Parcel = {
  number: string;
  watch: string;
  job: string;
  dates: string[];
  note: string;
  next: string;
};

export const parcels: Parcel[] = [
  {
    number: "2041",
    watch: "Hand-wound, 1962, steel",
    job: "Full service, £165",
    dates: ["2 November", "4 November", "11 November", "17 November", "18 November"],
    note: "Gains 4 seconds a day lying flat and 7 with the crown down. We want it under 5 in both.",
    next: "Ready to post on 25 November",
  },
  {
    number: "2057",
    watch: "Automatic, 1978, gold-plated",
    job: "Full service and new glass, £243",
    dates: ["9 November", "12 November"],
    note: "The oil in the train had turned to varnish. No worn parts, so the price stays as quoted.",
    next: "In the cleaning machine on 20 November",
  },
  {
    number: "2063",
    watch: "Quartz, 1991, titanium",
    job: "Battery and seals, £18",
    dates: [
      "16 November",
      "16 November",
      "16 November",
      "16 November",
      "16 November",
      "17 November",
    ],
    note: "Pressure tested to 5 bar. The battery should last about three years.",
    next: "Signed for on 18 November",
  },
];
