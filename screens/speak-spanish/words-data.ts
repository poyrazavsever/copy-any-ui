import type { PictureName } from "./data";

/** 0 is still shaky, 1 is coming along, 2 sits well. */
export type Level = 0 | 1 | 2;
export type Word = { article: "el" | "la"; es: string; en: string; scene: PictureName };

const from = (scene: PictureName, list: string): Word[] =>
  list.split("|").map((pair) => {
    const [full = "", en = ""] = pair.split("=");
    return { article: full.startsWith("el ") ? "el" : "la", es: full.slice(3), en, scene };
  });

/** Three words come along from each scene you finish. */
export const WORDS: Word[] = [
  ...from("ticket", "el andén=the platform|la estación=the station|el billete=the ticket"),
  ...from("cup", "la cuenta=the bill|el café=the coffee|la leche=the milk"),
  ...from("key", "la llave=the key|la reserva=the booking|la habitación=the room"),
  ...from("tomato", "el tomate=the tomato|la bolsa=the bag|el precio=the price"),
  ...from("sign", "el centro=the centre|la calle=the street|la esquina=the corner"),
  ...from("plate", "la mesa=the table|la cena=the dinner|el vaso=the glass"),
  ...from("bus", "el autobús=the bus|la parada=the bus stop|la playa=the beach"),
  ...from("bottle", "la farmacia=the pharmacy|la tos=the cough|la receta=the prescription"),
  ...from("plaster", "el médico=the doctor|la cabeza=the head|el dolor=the pain"),
  ...from("suitcase", "la maleta=the suitcase|el viaje=the journey|el abrazo=the hug"),
];

/** How well each word sits. A word that isn't here yet is shaky. */
export const LEVELS: Record<string, Level> = {
  estación: 1,
  cuenta: 1,
  habitación: 1,
  billete: 2,
  café: 2,
  leche: 2,
};

export const GROUPS: { level: Level; name: string }[] = [
  { level: 0, name: "Still shaky" },
  { level: 1, name: "Coming along" },
  { level: 2, name: "Sitting well" },
];
