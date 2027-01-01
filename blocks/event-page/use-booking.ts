import { useState } from "react";
import { BRING, MOST, placeFor } from "./event";

export function useBooking() {
  const [party, setParty] = useState(2);
  const [seats, setSeats] = useState<number[]>([]);
  const [names, setNames] = useState<string[]>(Array(MOST).fill(""));
  const [bring, setBring] = useState("");
  const [food, setFood] = useState("");
  const [tried, setTried] = useState(false);
  const [booked, setBooked] = useState(false);
  const [message, setMessage] = useState("");

  const sit = (number: number, size = party) => {
    const place = placeFor(number, size);
    setSeats(place);
    setMessage(
      place.length < size
        ? `Only ${place.length} free next to each other here. Try another place for ${size}.`
        : "",
    );
    return place;
  };
  const enough = seats.length === party;
  const missing = names.slice(0, party).some((n) => !n.trim());

  return {
    party,
    seats,
    names,
    bring,
    food,
    tried,
    booked,
    message,
    enough,
    missing,
    nameAt: (number: number) => {
      const i = seats.indexOf(number);
      return i < 0 ? "" : names[i].trim() || "You";
    },
    /** Counts what you bring as soon as you choose it. */
    stock: BRING.map((b) => ({ ...b, has: b.has + (b.id === bring ? 1 : 0) })),
    size: (n: number) => {
      setParty(n);
      if (seats.length) sit(seats[0], n);
    },
    sit,
    toggle: (number: number) => {
      if (seats.includes(number)) {
        setSeats([]);
        setMessage("");
      } else sit(number);
    },
    rename: (i: number, value: string) => setNames(names.map((n, at) => (at === i ? value : n))),
    setBring,
    setFood,
    book: () => {
      setTried(true);
      if (!enough || missing) return false;
      setBooked(true);
      return true;
    },
    cancel: () => {
      setBooked(false);
      setSeats([]);
      setBring("");
      setTried(false);
      setMessage("Your chairs are free again. Thank you for telling us.");
    },
  };
}

export type BookingState = ReturnType<typeof useBooking>;
