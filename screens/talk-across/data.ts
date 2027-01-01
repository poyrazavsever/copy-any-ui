/** The language across the table. Yours is English. */
export type Tongue = "tr" | "es";
export type Side = "you" | "them";
/** One thing that is said, in every language. */
export type Said = { side: Side; en: string; tr: string; es: string };

export const TONGUES: Record<Tongue, { name: string; own: string; hold: string; hears: string }> = {
  tr: { name: "Turkish", own: "Türkçe", hold: "Basılı tutup konuşun", hears: "Dinliyorum" },
  es: { name: "Spanish", own: "Español", hold: "Mantenga pulsado y hable", hears: "Escuchando" },
};

/** The sample talk at the harbour. Each side says its own lines, one after the other. */
export const TALK: Record<Side, Said[]> = {
  you: [
    {
      side: "you",
      en: "Hello. Where does the boat to the island leave?",
      tr: "Merhaba. Adaya giden tekne nereden kalkıyor?",
      es: "Hola. ¿De dónde sale el barco a la isla?",
    },
    {
      side: "you",
      en: "Can I buy the ticket on board?",
      tr: "Bileti teknede alabilir miyim?",
      es: "¿Puedo comprar el billete a bordo?",
    },
    {
      side: "you",
      en: "What time does the last boat come back?",
      tr: "Son tekne saat kaçta dönüyor?",
      es: "¿A qué hora vuelve el último barco?",
    },
  ],
  them: [
    {
      side: "them",
      en: "From pier three, next to the lighthouse.",
      tr: "Üçüncü iskeleden, fenerin yanından.",
      es: "Del muelle tres, al lado del faro.",
    },
    {
      side: "them",
      en: "Yes, but only in cash. Eight euros.",
      tr: "Evet, ama sadece nakit. Sekiz euro.",
      es: "Sí, pero solo en efectivo. Ocho euros.",
    },
    {
      side: "them",
      en: "At half past seven. Do not be late.",
      tr: "Yedi buçukta. Geç kalmayın.",
      es: "A las siete y media. No llegue tarde.",
    },
  ],
};

/** A phrase in a language, and how an English speaker says it. Capitals carry the stress. */
type Spoken = { words: string; say: string };
export type Phrase = { en: string } & Record<Tongue, Spoken>;

const phrase = (en: string, tr: [string, string], es: [string, string]): Phrase => ({
  en,
  tr: { words: tr[0], say: tr[1] },
  es: { words: es[0], say: es[1] },
});

export const PHRASES: Phrase[] = [
  phrase("Hello", ["Merhaba", "MEHR-hah-bah"], ["Hola", "OH-lah"]),
  phrase("Thank you", ["Teşekkür ederim", "teh-shek-KEWR eh-deh-reem"], ["Gracias", "GRAH-syahs"]),
  phrase("Excuse me", ["Affedersiniz", "ahf-feh-DEHR-see-neez"], ["Perdone", "pehr-DOH-neh"]),
  phrase(
    "Can you help me?",
    ["Bana yardım edebilir misiniz?", "bah-NAH yahr-DUHM eh-deh-bee-LEER mee-see-neez"],
    ["¿Me puede ayudar?", "meh PWEH-deh ah-yoo-DAHR"],
  ),
  phrase(
    "Where is the station?",
    ["İstasyon nerede?", "ees-tahs-YOHN NEH-reh-deh"],
    ["¿Dónde está la estación?", "DOHN-deh es-TAH lah es-tah-SYOHN"],
  ),
  phrase(
    "One ticket, please",
    ["Bir bilet, lütfen", "beer bee-LET, LEWT-fen"],
    ["Un billete, por favor", "oon bee-YEH-teh, por fah-BOR"],
  ),
  phrase(
    "How much is it?",
    ["Ne kadar?", "NEH kah-dahr"],
    ["¿Cuánto cuesta?", "KWAHN-toh KWES-tah"],
  ),
  phrase(
    "Water, please",
    ["Su, lütfen", "SOO, LEWT-fen"],
    ["Agua, por favor", "AH-gwah, por fah-BOR"],
  ),
  phrase(
    "The bill, please",
    ["Hesap, lütfen", "heh-SAHP, LEWT-fen"],
    ["La cuenta, por favor", "lah KWEN-tah, por fah-BOR"],
  ),
  phrase(
    "I do not eat meat",
    ["Et yemiyorum", "ET YEH-mee-yoh-room"],
    ["No como carne", "noh KOH-moh KAHR-neh"],
  ),
  phrase("I am lost", ["Kayboldum", "kigh-bohl-DOOM"], ["Me he perdido", "meh eh pehr-DEE-doh"]),
  phrase(
    "Where is the toilet?",
    ["Tuvalet nerede?", "too-vah-LET NEH-reh-deh"],
    ["¿Dónde está el baño?", "DOHN-deh es-TAH el BAH-nyoh"],
  ),
];
