export type JobId = "extension" | "loft" | "garden";

export type Job = {
  id: JobId;
  name: string;
  weeks: string;
  price: string;
  /** What the usual price covers. */
  covers: string;
  /** Title of the form. */
  ask: string;
  /** The drawing in words. */
  picture: string;
  bond: string;
};

export const firm = {
  name: "Yellerby & Sons",
  phone: "01632 960284",
  tel: "tel:+441632960284",
};

export const jobs: Job[] = [
  {
    id: "extension",
    name: "Extension",
    weeks: "12 to 16",
    price: "£50,000 to £75,000",
    covers: "One storey, 20 to 25 m², plastered and wired. VAT is in, a kitchen is not.",
    ask: "A price for your extension",
    picture:
      "A red brick extension with glazed double doors and a window, built against a pale house",
    bond: "stretcher bond",
  },
  {
    id: "loft",
    name: "Loft",
    weeks: "8 to 10",
    price: "£55,000 to £75,000",
    covers: "A new brick gable, one bedroom, stairs and a window. VAT is in, a bathroom is not.",
    ask: "A price for your loft",
    picture: "A pale bungalow with a new red brick gable and a window for the loft room",
    bond: "stretcher bond",
  },
  {
    id: "garden",
    name: "Garden wall",
    weeks: "1 to 2",
    price: "£4,500 to £7,500",
    covers: "Ten metres long, 1.8 m high, with footings and coping. VAT is in, a gate is not.",
    ask: "A price for your garden wall",
    picture: "A red brick garden wall with two piers and a dark blue gate, a tree behind it",
    bond: "Flemish bond",
  },
];
