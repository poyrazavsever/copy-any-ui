export const ME = "Signe Dahl";
export const TEAM = "hello@tallclay.example";

export const labels = ["Orders", "Repairs", "Fairs", "Money"] as const;
export type Label = (typeof labels)[number];
export type Place = "inbox" | "later" | "archive" | "sent";

export type Message = { id: string; who: string; when: string; text: string[] };
export type Mail = {
  id: string;
  /** The other side of the conversation. */
  name: string;
  address: string;
  subject: string;
  labels: Label[];
  /** Shown in the list. */
  time: string;
  unread: boolean;
  star: boolean;
  place: Place;
  /** Day of April on which a put-away mail comes back. */
  until?: number;
  thread: Message[];
};

/** Today is Wednesday 14 April. Days run from Monday, so 12 April is a Monday. */
export const TODAY = 14;
export const LAST = 30;
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekday = (day: number) => WEEKDAYS[(day - 12) % 7];
export const dayName = (day: number) =>
  day === TODAY + 1 ? "tomorrow" : `${weekday(day)} ${day} April`;

type Draft = Pick<Mail, "id" | "name" | "subject" | "labels" | "time"> &
  Partial<Pick<Mail, "unread" | "star" | "place" | "until">> & {
    address: string;
    when?: string;
    text: string[];
    before?: Message[];
    mine?: boolean;
  };
const mail = ({ when, text, before = [], mine, ...rest }: Draft): Mail => ({
  unread: false,
  star: false,
  place: "inbox",
  ...rest,
  thread: [
    ...before,
    { id: `${rest.id}-0`, who: mine ? ME : rest.name, when: when ?? `Today, ${rest.time}`, text },
  ],
});

export const mails: Mail[] = [
  mail({
    id: "yuki",
    name: "Yuki Tanabe",
    address: "yuki@tanabe-table.example",
    subject: "Two more plates for the May order",
    labels: ["Orders"],
    time: "9:48",
    unread: true,
    text: [
      "Good morning,",
      "We found room for one more table by the window, so I need to change our order a little. Could you make it 26 dinner plates instead of 24? Same grey glaze, same size. Everything else can stay as it is.",
      "If the two extra ones have to come a week later, that is no problem. We open on the 20th of May.",
      "Thank you,\nYuki",
    ],
  }),
  mail({
    id: "rosalind",
    name: "Rosalind Achterberg",
    address: "r.achterberg@post.example",
    subject: "The blue bowl arrived in three pieces",
    labels: ["Orders", "Repairs"],
    time: "9:15",
    star: true,
    text: [
      "Dear Tallclay,",
      "The parcel came yesterday and I am sorry to say that the large blue bowl did not survive the trip. The box itself looked fine, but the bowl is in three clean pieces. The four cups around it are perfect.",
      "It was meant for my sister, who turns sixty on the 24th. Is there any chance of a second one before then? If not, could it be mended? I have seen those gold joins and she might even like it better that way.",
      "I kept all the pieces and the wrapping, in case you need them.",
      "Kind regards,\nRosalind Achterberg",
    ],
  }),
  mail({
    id: "mateus",
    name: "Mateus Figueira",
    address: "mateus@riverfair.example",
    subject: "Your table at the River Fair",
    labels: ["Fairs"],
    time: "8:30",
    unread: true,
    text: [
      "Hello Signe,",
      "Good news, you have a place. You are at table 31, on the corner next to the bridge, where the morning sun is. The fair runs on Saturday 5 and Sunday 6 June, from 10 to 18.",
      "You can unload from 7:30. Please bring your own cloth, and tell me by the end of April if you need power or a second table. A second table is £45 for both days.",
      "See you by the water,\nMateus",
    ],
  }),
  mail({
    id: "helene",
    name: "Hélène Garnier",
    address: "compta@terres-garnier.example",
    subject: "Invoice 2207 for 300 kg of clay",
    labels: ["Money"],
    time: "8:02",
    unread: true,
    text: [
      "Hello,",
      "Please find the details of your delivery from last Thursday below.",
      "20 bags of stoneware, 12.5 kg each, at £9.20: £184.00\n4 bags of porcelain, 12.5 kg each, at £16.50: £66.00\nDelivery: £28.00",
      "The total is £278.00, to be paid by 8 May. The porcelain comes from a new batch, so a test tile before the big firing is a good idea.",
      "Best wishes,\nHélène Garnier",
    ],
  }),
  mail({
    id: "siddharth",
    name: "Siddharth Rao",
    address: "sid@raohouse.example",
    subject: "Can the mugs go in a dishwasher?",
    labels: [],
    time: "Tue",
    when: "Yesterday, 19:20",
    text: [
      "Hi there,",
      "I bought two of your speckled mugs at the spring market and we use them every single day. My flatmate now puts them in the dishwasher and I am a little nervous about it.",
      "Are they all right in there, or should I keep washing them by hand?",
      "Cheers,\nSid",
    ],
  }),
  mail({
    id: "lieke",
    name: "Lieke Vos",
    address: "lieke@vosandvale.example",
    subject: "Lamp bases, a first drawing",
    labels: ["Orders"],
    time: "Tue",
    when: "Yesterday, 16:41",
    star: true,
    before: [
      {
        id: "lieke-a",
        who: ME,
        when: "Monday, 11:05",
        text: [
          "Hi Lieke, we would love to try. The tallest thing our kiln takes is 48 cm, and please leave us 8 mm for the cable. Send a sketch whenever you have one.",
        ],
      },
    ],
    text: [
      "Hi Signe,",
      "Good to know about the kiln. I made the base 42 cm tall, so there is some air left. It is a plain cylinder with one soft dent where a hand would hold it. That dent should be different on each of them, please do not make it neat.",
      "We need eight for the hotel rooms and one spare. Could you make one sample first, and tell me what that would cost?",
      "Lieke",
    ],
  }),
  mail({
    id: "fatima",
    name: "Fatima Zahra Benali",
    address: "fz.benali@post.example",
    subject: "A birthday at the wheel for seven",
    labels: [],
    time: "Tue",
    when: "Yesterday, 12:13",
    unread: true,
    text: [
      "Hello,",
      "My daughter turns twelve in May and has asked for one thing only: to sit at a potter's wheel with her friends. They would be seven girls, all around the same age, and two adults who promise to stay out of the way.",
      "Do you do something like this on a Saturday afternoon? We could do the 15th or the 22nd. And how long does it take until they can collect what they made?",
      "Warm wishes,\nFatima Zahra",
    ],
  }),
  mail({
    id: "callum",
    name: "Callum Reid",
    address: "callum@northkilns.example",
    subject: "Kiln check on Thursday morning",
    labels: ["Repairs"],
    time: "Mon",
    when: "Monday, 15:30",
    text: [
      "Hi Signe,",
      "I will be with you on Thursday at 9:00 to look at the big kiln. Please do not fire it the night before, it has to be cold when I open the back.",
      "From what you describe, slow at the top and fine below, it sounds like one element is worn out. I will bring two, so we can change it on the day if that is what it is.",
      "Callum",
    ],
  }),
  mail({
    id: "paz",
    name: "Paz Herrera",
    address: "paz@lacalma.example",
    subject: "Twelve espresso cups, again",
    labels: ["Orders"],
    time: "Mon",
    when: "Monday, 10:08",
    text: [
      "Hola Signe,",
      "It is me again. Our guests love the small cups so much that some of them seem to go home in handbags. We are down to nine.",
      "Could we have another twelve of the sand-coloured ones? The same price as last time, £14 each, so £168, is fine for us. There is no hurry, any day in May works.",
      "Un abrazo,\nPaz",
    ],
  }),
  mail({
    id: "junho",
    name: "Jun-ho Seo",
    address: "junho.seo@post.example",
    subject: "Helping out in the summer",
    labels: [],
    time: "11 Apr",
    when: "Sunday 11 April, 20:55",
    text: [
      "Dear Signe,",
      "I study product design and would like to spend part of my summer in a real workshop. I can wedge clay, mix glaze from a recipe and pack a box so that it survives being dropped. I am still slow at the wheel.",
      "I am free from 5 July to 27 August, three days a week. Could I come by one afternoon and show you a few pieces?",
      "Thank you for reading,\nJun-ho",
    ],
  }),
  mail({
    id: "odile",
    name: "Odile Marchetti",
    address: "odile@paperlantern.example",
    subject: "Shop window in the first week of May",
    labels: ["Orders"],
    time: "9 Apr",
    when: "Friday 9 April, 14:20",
    place: "later",
    until: 19,
    text: [
      "Hi Signe,",
      "The window is yours from 3 to 9 May. I measured it again: 180 cm wide, 60 cm deep, and the shelf carries about 30 kg.",
      "Let us talk about the pieces on the 19th, when I am back from holiday.",
      "Odile",
    ],
  }),
  mail({
    id: "glaze",
    name: "Anselm Brückner",
    address: "anselm@post.example",
    subject: "The glaze recipe you asked for",
    labels: [],
    time: "8 Apr",
    when: "Thursday 8 April, 9:12",
    place: "sent",
    mine: true,
    text: [
      "Hi Anselm,",
      "Here it is, as promised: 40 parts feldspar, 30 quartz, 20 chalk and 10 china clay. Sieve it twice. Ours goes to 1,260 degrees.",
      "Show me what comes out of it!",
      "Signe",
    ],
  }),
];
