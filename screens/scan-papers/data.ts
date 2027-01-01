/** The three sheets of the sample letter. */
export type Kind = "bill" | "usage" | "pay";
/** What is kept of a sheet, as parts of its width and height. */
export type Crop = { left: number; top: number; right: number; bottom: number };
export type Page = {
  id: number;
  kind: Kind;
  crop: Crop;
  /** Quarter turns to the right. */
  turn: number;
  grey: boolean;
};

export const WHOLE: Crop = { left: 0, top: 0, right: 1, bottom: 1 };
const page = (id: number, kind: Kind): Page => ({ id, kind, crop: WHOLE, turn: 0, grey: false });

/** Scanned before the sample opens; the bill itself still lies on the table. */
export const SCANNED: Page[] = [page(1, "usage"), page(2, "pay")];
/** The whole letter, for the pages that come after scanning. */
export const LETTER: Page[] = [page(3, "bill"), ...SCANNED];

/** What lies on the table, one sheet after the other. */
export const TABLE: Kind[] = ["bill", "usage", "pay"];

/** Read from the bill. */
export const BILL = {
  from: "Hollin Row Water",
  lines: [
    ["Water, 31 m³", "49.60"],
    ["Waste water", "26.00"],
    ["Meter", "9.00"],
  ],
  amount: "€84.60",
  payBy: "28 March",
  remind: "25 March, 9:00",
  name: "Water bill, March",
};

export const FOLDERS = ["Home", "Taxes", "Car"];

/**
 * The place for the camera. Hand the frames to an edge detector here and return the four corners
 * as parts of the picture; the sample always sees the sheet that is drawn on the table.
 */
export const scanner = {
  /** How crooked the sheet lies, in degrees. */
  tilt: -9,
  /** The place for the share sheet: gets the name and the pages of the finished file. */
  send: (_name: string, _pages: Page[]) => {},
};
