export type Device = {
  id: string;
  name: string;
  /** What it draws while it is on. */
  watts: number;
  on: boolean;
  /** Left running on purpose: it gets no switch. */
  always?: boolean;
};

/** One day at home. Replace with the readings of your meter and your roof. */
export const DAY = {
  now: 13,
  sunrise: 6,
  sunset: 20,
  /** Watt hours from the roof, hour by hour. After `now` it is the forecast. */
  solar: [
    0, 0, 0, 0, 0, 0, 100, 500, 1100, 1800, 2500, 3000, 3300, 3400, 3200, 2800, 2200, 1500, 800,
    200, 0, 0, 0, 0,
  ],
  /** Watt hours used, hour by hour. The hour we are in comes from the devices below. */
  used: [
    300, 300, 200, 200, 200, 300, 700, 1400, 1100, 600, 500, 600, 1500, 1900, 800, 600, 700, 1300,
    2100, 1900, 1400, 1000, 700, 400,
  ],
};

export const DEVICES: Device[] = [
  { id: "heat", name: "Heat pump", watts: 850, on: true },
  { id: "wash", name: "Washer", watts: 480, on: true },
  { id: "water", name: "Water heater", watts: 320, on: true },
  { id: "fridge", name: "Fridge", watts: 110, on: true, always: true },
  { id: "desk", name: "Desk", watts: 90, on: true },
  { id: "lights", name: "Lights", watts: 50, on: true },
];

export const HOURS = 24;

/** Rounded first, so that the numbers on a page add up to the eye as well. */
export const tenths = (watts: number) => Math.round(watts / 100);
export const kilo = (watts: number) => (tenths(watts) / 10).toFixed(1);

export const totalOf = (devices: Device[]) =>
  devices.reduce((sum, device) => (device.on ? sum + device.watts : sum), 0);

export const usedWith = (devices: Device[]) =>
  DAY.used.map((watts, hour) => (hour === DAY.now ? totalOf(devices) : watts));

/** How much of what was used until now came straight from the roof, in percent. */
export function coveredBySun(used: number[]) {
  let all = 0;
  let sun = 0;
  for (let hour = 0; hour <= DAY.now; hour++) {
    const need = used[hour] ?? 0;
    all += need;
    sun += Math.min(need, DAY.solar[hour] ?? 0);
  }
  return Math.round((sun / all) * 100);
}

/** What happened to the difference in one hour. */
export function balance(solar: number, used: number, later: boolean) {
  const left = tenths(solar) - tenths(used);
  const amount = `${(Math.abs(left) / 10).toFixed(1)} kWh`;
  if (left === 0) return "Sun and use are even";
  if (later) return left > 0 ? `About ${amount} to spare` : `About ${amount} from the grid`;
  return left > 0 ? `${amount} sent to the grid` : `${amount} taken from the grid`;
}
