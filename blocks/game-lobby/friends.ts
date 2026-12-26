/*
 * DEMO ONLY. These friends are a script, so that the lobby can be tried without a server.
 * Delete this file and send the same actions from your own connection.
 */
import type { AnimalId } from "./animals";
import { type Action, freeAnimal, type Lobby } from "./lobby";

type Friend = { name: string; likes: AnimalId; says: string };
const friends: Friend[] = [
  { name: "Noor", likes: "goat", says: "Made it!" },
  { name: "Emil", likes: "snail", says: "Sorry, I am the snail" },
  { name: "Fenna", likes: "hedgehog", says: "Who saved me a seat?" },
];
const answers: Record<string, [name: string, text: string]> = {
  "Hello!": ["Odette", "Hello hello"],
  "Two minutes, tea": ["Theo", "Bring biscuits"],
  "Come on, hop on": ["Suki", "Coming, coming"],
  "Best of luck": ["Bram", "You will need it"],
};

export function makeFriends(
  state: () => Lobby,
  send: (a: Action) => void,
  choose: (free: number[]) => number | undefined,
) {
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (ms: number, what: () => void) => {
    const t = setTimeout(() => {
      timers.delete(t);
      what();
    }, ms);
    timers.add(t);
  };
  const seatOf = (name: string) => state().seats.findIndex((p) => p?.name === name);

  return {
    /** The next friend follows your invitation. */
    invite() {
      const l = state();
      const friend = friends.find((f) => seatOf(f.name) < 0);
      const free = l.seats.flatMap((p, i) => (p ? [] : [i]));
      const seat = choose(free) ?? free[0];
      if (!friend || seat === undefined) return;
      const animal = l.seats.some((p) => p?.animal === friend.likes) ? freeAnimal(l) : friend.likes;
      if (animal) send({ type: "join", seat, name: friend.name, animal });
    },
    /** Called when somebody has landed on a seat. */
    landed(seat: number) {
      const friend = friends.find((f) => f.name === state().seats[seat]?.name);
      if (!friend) return;
      later(500, () => send({ type: "say", name: friend.name, text: friend.says }));
      later(2600, () => send({ type: "ready", seat: seatOf(friend.name), ready: true }));
    },
    hear(text: string) {
      const [name, answer] = answers[text] ?? [];
      if (name && answer) later(1100, () => send({ type: "say", name, text: answer }));
      if (text === "Come on, hop on")
        later(1900, () => send({ type: "ready", seat: seatOf("Suki"), ready: true }));
    },
    /** After a round, or once you are ready yourself, the others follow one by one. */
    follow() {
      state().seats.forEach((p, i) => {
        if (i && p && !p.ready)
          later(700 + i * 330, () => send({ type: "ready", seat: i, ready: true }));
      });
    },
    stop() {
      timers.forEach(clearTimeout);
      timers.clear();
    },
  };
}
