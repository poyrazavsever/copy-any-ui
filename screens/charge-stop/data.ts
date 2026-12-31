export type Plug = "CCS" | "Type 2";
export const PLUGS: Plug[] = ["CCS", "Type 2"];

export type Station = {
  id: string;
  name: string;
  plug: Plug;
  free: number;
  all: number;
  /** Most the plug can give, in kW. */
  power: number;
  /** Cents for one kWh. */
  price: number;
  metres: number;
  /** Where it stands on the map, 0 to 1 from the left and from the top. */
  x: number;
  y: number;
};

export const STATIONS: Station[] = [
  {
    id: "toll",
    name: "Tollgate",
    plug: "CCS",
    free: 3,
    all: 4,
    power: 150,
    price: 52,
    metres: 400,
    x: 0.65,
    y: 0.38,
  },
  {
    id: "quay",
    name: "Quay",
    plug: "CCS",
    free: 1,
    all: 6,
    power: 50,
    price: 44,
    metres: 900,
    x: 0.18,
    y: 0.44,
  },
  {
    id: "dairy",
    name: "Old Dairy",
    plug: "CCS",
    free: 0,
    all: 2,
    power: 100,
    price: 49,
    metres: 1200,
    x: 0.86,
    y: 0.74,
  },
  {
    id: "ring",
    name: "Ringway",
    plug: "CCS",
    free: 5,
    all: 8,
    power: 300,
    price: 61,
    metres: 2100,
    x: 0.88,
    y: 0.16,
  },
  {
    id: "fern",
    name: "Fern Street",
    plug: "Type 2",
    free: 2,
    all: 2,
    power: 22,
    price: 36,
    metres: 250,
    x: 0.3,
    y: 0.76,
  },
  {
    id: "library",
    name: "Library",
    plug: "Type 2",
    free: 4,
    all: 8,
    power: 11,
    price: 32,
    metres: 1400,
    x: 0.65,
    y: 0.38,
  },
  {
    id: "pool",
    name: "City Pool",
    plug: "Type 2",
    free: 1,
    all: 4,
    power: 22,
    price: 38,
    metres: 1800,
    x: 0.18,
    y: 0.18,
  },
];

/** Where you are on the same map. */
export const YOU = { x: 0.44, y: 0.6 };

/** The car: size of the battery and what it uses for one kilometre, in kWh. */
export const CAR = { battery: 75, perKm: 0.15 };

/** Cents for plugging in. */
export const FEE = 100;

export type Session = { station: string; start: number; now: number; limit: number };

/** Plugged in at 24 percent. The charging page opens at 62, the receipt at 80. */
export const FRESH = { start: 24, limit: 80 };
export const SAMPLE: Record<"charging" | "done", Session> = {
  charging: { station: "toll", start: 24, now: 62, limit: 80 },
  done: { station: "toll", start: 24, now: 80, limit: 80 },
};

export const stationOf = (id: string) => STATIONS.find((station) => station.id === id);

/** All the numbers of a session come from here, so they always add up. */
export function sums({ start, now, limit }: Session, station: Station) {
  const kwh = ((now - start) * CAR.battery) / 100;
  const energy = Math.round(kwh * station.price);
  // A car takes about three quarters of the full power on average.
  const minutes = (part: number) => Math.round((part / (station.power * 0.75)) * 60);
  return {
    kwh,
    energy,
    total: energy + FEE,
    minutes: minutes(kwh),
    left: Math.max(1, minutes(((limit - now) * CAR.battery) / 100)),
    km: Math.round(kwh / CAR.perKm),
  };
}

export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const far = (metres: number) =>
  metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1)} km`;
