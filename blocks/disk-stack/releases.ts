export type Note = { kind: "New" | "Fix"; text: string };
export type Release = {
  id: string;
  name: string;
  date: string;
  skin: "tomato" | "clear" | "butter" | "cobalt" | "pine" | "rose";
  notes: Note[];
};

/** Oldest first: the newest disk lies on top of the stack. */
export const releases: Release[] = [
  {
    id: "3.7",
    name: "First Snow",
    date: "15 January 2026",
    skin: "rose",
    notes: [
      { kind: "New", text: "Overdub on any track while the others keep playing." },
      { kind: "New", text: "Name your loops. They were numbers until today." },
      { kind: "Fix", text: "The click no longer ends up in the recording." },
    ],
  },
  {
    id: "3.8",
    name: "Kitchen Take",
    date: "3 March 2026",
    skin: "pine",
    notes: [
      { kind: "New", text: "Trim the silence before the first note with one press." },
      { kind: "New", text: "Undo now reaches back 50 steps instead of 10." },
      { kind: "Fix", text: "Headphones could stay silent after sleep." },
    ],
  },
  {
    id: "3.9",
    name: "Blue Hour",
    date: "21 May 2026",
    skin: "cobalt",
    notes: [
      { kind: "New", text: "Half speed and double speed, without changing pitch." },
      { kind: "New", text: "Loops save themselves every ten seconds." },
      { kind: "Fix", text: "Panning jumped when two tracks were soloed." },
    ],
  },
  {
    id: "4.0",
    name: "Four Hands",
    date: "9 July 2026",
    skin: "butter",
    notes: [
      { kind: "New", text: "Two people can play the same loop over a local network." },
      { kind: "New", text: "A new mixer, drawn from scratch, with real faders." },
      { kind: "Fix", text: "Opening a 3.x project takes one second, not nine." },
    ],
  },
  {
    id: "4.1",
    name: "Night Bus",
    date: "14 October 2026",
    skin: "clear",
    notes: [
      { kind: "New", text: "Low light mode for recording next to someone asleep." },
      { kind: "New", text: "Reverse a single bar by holding its number." },
      { kind: "Fix", text: "Tempo drifted by 0.3 bpm in takes over an hour." },
    ],
  },
  {
    id: "4.2",
    name: "Long Decay",
    date: "2 December 2026",
    skin: "tomato",
    notes: [
      { kind: "New", text: "Echo tails ring out after you press stop." },
      { kind: "New", text: "Export all four tracks in one pass." },
      { kind: "Fix", text: "Loops shorter than a beat no longer pop at the seam." },
    ],
  },
];
