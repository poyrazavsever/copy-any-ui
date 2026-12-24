export type Player = { id: string; name: string; voice: string; points: number };

export const YOU = "you";

export const players: Player[] = [
  { id: "maren", name: "Maren Holt", voice: "Soprano", points: 1240 },
  { id: "idris", name: "Idris Cole", voice: "Bass", points: 1105 },
  { id: "tove", name: "Tove Lund", voice: "Alto", points: 985 },
  { id: "noor", name: "Noor Aziz", voice: "Soprano", points: 890 },
  { id: "benat", name: "Benat Etxe", voice: "Tenor", points: 845 },
  { id: "oskar", name: "Oskar Brandt", voice: "Bass", points: 770 },
  { id: YOU, name: "You", voice: "Alto", points: 705 },
  { id: "pim", name: "Pim de Wit", voice: "Tenor", points: 610 },
];

export type Task = {
  id: "warm" | "bars" | "record" | "come" | "help";
  name: string;
  note: string;
  points: number;
  times: number;
};

export const tasks: Task[] = [
  { id: "warm", name: "Sing the warm-up", note: "Four minutes", points: 40, times: 3 },
  { id: "bars", name: "Learn bars 12 to 20", note: "The tricky bit", points: 90, times: 1 },
  { id: "help", name: "Listen to a new alto", note: "Leave a kind note", points: 80, times: 1 },
  { id: "come", name: "Come on Thursday", note: "Church hall, 19:30", points: 120, times: 1 },
  { id: "record", name: "Record your part", note: "One take is fine", points: 150, times: 1 },
];

export const first = (name: string) => name.split(" ")[0];
