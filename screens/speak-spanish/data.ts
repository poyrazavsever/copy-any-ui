export type Tone = "plain" | "softer" | "formal";
export type Line = { es: string; en: string };
/** One tile: the Spanish word as it stands in the sentence, and what it means on its own. */
export type Tile = { es: string; en: string };
export type PictureName =
  | "ticket"
  | "cup"
  | "key"
  | "tomato"
  | "sign"
  | "plate"
  | "bus"
  | "bottle"
  | "plaster"
  | "suitcase";

export type Scene = {
  id: PictureName;
  name: string;
  es: string;
  goal: string;
  /** The sentence, word by word, in the right order. */
  words: Tile[];
  /** Tiles that look right and are not. */
  extra: Tile[];
  /** Where each tile lies in the tray: first the words, then the extra ones, by number. */
  tray: number[];
  says: Record<Tone, Line>;
};

const tiles = (pairs: string): Tile[] =>
  pairs.split("|").map((pair) => {
    const [es = "", en = ""] = pair.split("=");
    return { es, en };
  });

/** Ten scenes in the order of a trip. Spanish as it is spoken in Spain. */
export const SCENES: Scene[] = [
  {
    id: "ticket",
    name: "The ticket",
    es: "El billete",
    goal: "Ask for a ticket to Seville",
    words: tiles("Un=a|billete=ticket|para=to|Sevilla,=Seville|por favor.=please"),
    extra: tiles("Una=a"),
    tray: [3, 1, 5, 4, 0, 2],
    says: {
      plain: { es: "Un billete para Sevilla, por favor.", en: "A ticket to Seville, please." },
      softer: {
        es: "Quería un billete para Sevilla, por favor.",
        en: "I'd like a ticket to Seville, please.",
      },
      formal: {
        es: "¿Me podría dar un billete para Sevilla, por favor?",
        en: "Could you give me a ticket to Seville, please?",
      },
    },
  },
  {
    id: "cup",
    name: "The café",
    es: "El café",
    goal: "Order a coffee with milk",
    words: tiles("¿Me=me|pones=will you get|un=a|café=coffee|con=with|leche?=milk"),
    extra: tiles("una=a"),
    tray: [5, 2, 1, 6, 3, 0, 4],
    says: {
      plain: { es: "¿Me pones un café con leche?", en: "Can I have a coffee with milk?" },
      softer: {
        es: "Cuando puedas, ¿me pones un café con leche?",
        en: "When you have a moment, can I have a coffee with milk?",
      },
      formal: {
        es: "¿Me pone un café con leche, por favor?",
        en: "May I have a coffee with milk, please?",
      },
    },
  },
  {
    id: "key",
    name: "The room",
    es: "La habitación",
    goal: "Say you have a room booked",
    words: tiles("Tengo=I have|una=a|habitación=room|reservada.=booked"),
    extra: tiles("un=a|reservado.=booked"),
    tray: [5, 1, 2, 4, 3, 0],
    says: {
      plain: { es: "Tengo una habitación reservada.", en: "I have a room booked." },
      softer: {
        es: "Hola, creo que tengo una habitación reservada.",
        en: "Hello, I think I have a room booked.",
      },
      formal: {
        es: "Disculpe, tengo una habitación reservada.",
        en: "Excuse me, I have a room booked.",
      },
    },
  },
  {
    id: "tomato",
    name: "The market",
    es: "El mercado",
    goal: "Ask what the tomatoes cost",
    words: tiles("¿A=at|cuánto=how much|están=are|los=the|tomates?=tomatoes"),
    extra: tiles("las=the|es=is"),
    tray: [4, 0, 5, 2, 1, 6, 3],
    says: {
      plain: { es: "¿A cuánto están los tomates?", en: "How much are the tomatoes?" },
      softer: {
        es: "Perdona, ¿a cuánto están los tomates?",
        en: "Excuse me, how much are the tomatoes?",
      },
      formal: {
        es: "Disculpe, ¿me podría decir a cuánto están los tomates?",
        en: "Excuse me, could you tell me how much the tomatoes are?",
      },
    },
  },
  {
    id: "sign",
    name: "The way",
    es: "El camino",
    goal: "Ask the way to the centre",
    words: tiles("¿Por=by|dónde=where|se va=does one go|al=to the|centro?=centre"),
    extra: tiles("a la=to the"),
    tray: [1, 4, 3, 0, 5, 2],
    says: {
      plain: { es: "¿Por dónde se va al centro?", en: "Which way is the centre?" },
      softer: {
        es: "Perdona, ¿sabes por dónde se va al centro?",
        en: "Excuse me, do you know which way the centre is?",
      },
      formal: {
        es: "Disculpe, ¿podría decirme por dónde se va al centro?",
        en: "Excuse me, could you tell me which way the centre is?",
      },
    },
  },
  {
    id: "plate",
    name: "The dinner",
    es: "La cena",
    goal: "Ask for a table for two",
    words: tiles("¿Tenéis=do you have|una=a|mesa=table|para=for|dos?=two"),
    extra: tiles("un=a|por=by"),
    tray: [2, 6, 0, 4, 5, 3, 1],
    says: {
      plain: { es: "¿Tenéis una mesa para dos?", en: "Do you have a table for two?" },
      softer: {
        es: "Hola, ¿tendríais una mesa para dos?",
        en: "Hello, would you have a table for two?",
      },
      formal: {
        es: "Buenas noches. ¿Tendrían una mesa para dos, por favor?",
        en: "Good evening. Would you have a table for two, please?",
      },
    },
  },
  {
    id: "bus",
    name: "The bus",
    es: "El autobús",
    goal: "Ask if this bus goes to the beach",
    words: tiles("¿Este=this|autobús=bus|va=goes|a=to|la=the|playa?=beach"),
    extra: tiles("¿Esta=this"),
    tray: [5, 2, 0, 1, 4, 6, 3],
    says: {
      plain: { es: "¿Este autobús va a la playa?", en: "Does this bus go to the beach?" },
      softer: {
        es: "Perdona, ¿sabes si este autobús va a la playa?",
        en: "Excuse me, do you know if this bus goes to the beach?",
      },
      formal: {
        es: "Disculpe, ¿sabe usted si este autobús va a la playa?",
        en: "Excuse me, would you know if this bus goes to the beach?",
      },
    },
  },
  {
    id: "bottle",
    name: "The pharmacy",
    es: "La farmacia",
    goal: "Ask for something for a cough",
    words: tiles("Necesito=I need|algo=something|para=for|la=the|tos.=cough"),
    extra: tiles("el=the|por=by"),
    tray: [3, 1, 6, 4, 0, 5, 2],
    says: {
      plain: { es: "Necesito algo para la tos.", en: "I need something for a cough." },
      softer: {
        es: "Hola, ¿tienes algo para la tos?",
        en: "Hello, do you have something for a cough?",
      },
      formal: {
        es: "¿Me podría dar algo para la tos, por favor?",
        en: "Could you give me something for a cough, please?",
      },
    },
  },
  {
    id: "plaster",
    name: "The doctor",
    es: "El médico",
    goal: "Say your head has hurt since yesterday",
    words: tiles("Me=me|duele=hurts|la=the|cabeza=head|desde=since|ayer.=yesterday"),
    extra: tiles("duelen=hurt"),
    tray: [3, 0, 6, 5, 2, 1, 4],
    says: {
      plain: {
        es: "Me duele la cabeza desde ayer.",
        en: "My head has hurt since yesterday.",
      },
      softer: {
        es: "Me duele un poco la cabeza desde ayer.",
        en: "My head has hurt a little since yesterday.",
      },
      formal: {
        es: "Doctora, ¿podría verme? Me duele la cabeza desde ayer.",
        en: "Doctor, could you see me? My head has hurt since yesterday.",
      },
    },
  },
  {
    id: "suitcase",
    name: "The goodbye",
    es: "La despedida",
    goal: "Say thank you for everything",
    words: tiles("Muchas=many|gracias=thanks|por=for|todo.=everything"),
    extra: tiles("Muchos=many|para=for"),
    tray: [2, 4, 1, 5, 3, 0],
    says: {
      plain: { es: "Muchas gracias por todo.", en: "Thank you for everything." },
      softer: {
        es: "Muchas gracias por todo, ha sido un placer.",
        en: "Thank you for everything, it has been a pleasure.",
      },
      formal: {
        es: "Le agradezco mucho todo lo que ha hecho.",
        en: "I am very grateful for everything you have done.",
      },
    },
  },
];

export const TONES: { id: Tone; name: string; note: string }[] = [
  { id: "plain", name: "Plain", note: "Short and clear" },
  { id: "softer", name: "Softer", note: "Warmer, less direct" },
  { id: "formal", name: "Formal", note: "With usted, for strangers" },
];

/** The scenes behind you when the app opens, and the tiles already laid in the sample scene. */
export const DONE: PictureName[] = ["ticket", "cup", "key"];
export const HALF_BUILT = [0, 1];
