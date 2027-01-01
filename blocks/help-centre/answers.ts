/** All written answers, the topics and the sample parcels. Edit this file to make it yours. */

export type Drawing = "padding" | "sizes" | "code" | "safe";

export type Answer = {
  id: string;
  topic: string;
  title: string;
  /** Other words people use for it. They are searched, never shown. */
  words: string;
  lead: string;
  steps: string[];
  after?: string;
  drawing?: Drawing;
};

export const TOPICS = [
  { id: "receiving", name: "Getting a parcel" },
  { id: "sending", name: "Sending a parcel" },
  { id: "wrong", name: "Late, lost or broken" },
  { id: "money", name: "Money and safety" },
];

export const ANSWERS: Answer[] = [
  {
    id: "missed",
    topic: "receiving",
    title: "I was out when you came",
    words: "missed delivery not home card door nobody again redeliver attempt",
    lead: "Nothing is lost. Your parcel is with a neighbour, in a parcel shop, or still on our van.",
    steps: [
      "Look at the card in your letterbox or the message we sent. It says where the parcel is.",
      "On the van? We try once more on the next working day. You do not have to do anything.",
      "In a shop? Bring your shop code. The shop keeps the parcel for seven days.",
    ],
    after: "After seven days it goes back to the sender, and the sender can send it again.",
  },
  {
    id: "safe-place",
    topic: "receiving",
    title: "Leave it somewhere safe",
    words: "neighbour neighbor porch shed garage safe place instructions leave behind bin",
    lead: "Choose a dry spot that cannot be seen from the street, or a neighbour you trust.",
    steps: [
      "Open your parcel with its number and choose Safe place.",
      "Describe the spot in a few words, such as “in the shed, door is open”.",
      "The driver leaves the parcel there and sends you a photo of it.",
    ],
    after:
      "A parcel left where you asked counts as delivered. For something valuable, pick a shop.",
    drawing: "safe",
  },
  {
    id: "redirect",
    topic: "receiving",
    title: "Change the day or the address",
    words: "redirect reschedule another date move house moved wrong address different holiday",
    lead: "You can change both until 22:00 on the evening before delivery. It costs nothing.",
    steps: [
      "Open your parcel with its number.",
      "Pick another day within the next seven, another address in the same town, or a shop.",
      "Wait for the message that confirms it. Without it, the old plan stands.",
    ],
    after: "To another town? Ask the sender. They can stop the parcel and send it on.",
  },
  {
    id: "collect",
    topic: "receiving",
    title: "Collect from a parcel shop",
    words: "pick up pickup pin code id passport locker shop open hours someone else",
    lead: "You need two things at the counter: the shop code and something with your name on it.",
    steps: [
      "Wait for our message. The shop code in it has six digits.",
      "Show the code and a bank card, passport or driving licence with the same name.",
      "Sending someone else? Give them the code and a photo of your document.",
    ],
    after: "The shop keeps your parcel for seven days.",
    drawing: "code",
  },
  {
    id: "tracking",
    topic: "receiving",
    title: "What the tracking words mean",
    words: "status track trace depot sorted in transit out for delivery handed over stuck number",
    lead: "There are only four, and a parcel goes through them in this order.",
    steps: [
      "Announced: the sender made a label. We do not have the parcel yet.",
      "Sorting: it is in one of our depots. This takes one night, two for islands.",
      "On the van: it comes today. From nine in the morning you see a one hour window.",
      "Delivered: to you, a neighbour, your safe place or a shop.",
    ],
  },
  {
    id: "pack",
    topic: "sending",
    title: "Pack a parcel so it survives",
    words: "packing box wrap bubble tape fragile glass padding paper fill cardboard",
    lead: "Parcels ride on belts and under other parcels. Pack for a fall from the height of a table.",
    steps: [
      "Take a stiff box that is a little larger than the thing in it.",
      "Put five centimetres of crumpled paper on every side, under it too.",
      "Shake it. If something moves, add more paper.",
      "Close it with wide parcel tape, along every open edge.",
    ],
    after: "“Fragile” stickers do not help. The machines cannot read them.",
    drawing: "padding",
  },
  {
    id: "size",
    topic: "sending",
    title: "How big and heavy can it be?",
    words: "size weight kilo kg maximum large dimensions measure cost price how much centimetres",
    lead: "Up to 20 kilograms, and 120 centimetres on the longest side.",
    steps: [
      "Small, £3.40: up to 2 kg and 45 × 35 × 16 cm. A pair of shoes.",
      "Medium, £5.90: up to 10 kg and 60 × 50 × 40 cm. A kettle and a toaster.",
      "Large, £9.80: up to 20 kg and 120 × 60 × 60 cm. A desk chair in parts.",
    ],
    after: "Measure the packed box, at its widest. Too large at the depot means it comes back.",
    drawing: "sizes",
  },
  {
    id: "no-printer",
    topic: "sending",
    title: "I have no printer",
    words: "print label printing qr code phone paper without handwritten write",
    lead: "You do not need one. Every parcel shop prints labels for you, free of charge.",
    steps: [
      "Buy your label here and choose Print in the shop.",
      "Show the square code on your phone at the counter.",
      "They print the label and stick it on. Ask for the receipt.",
    ],
  },
  {
    id: "abroad",
    topic: "sending",
    title: "Send something abroad",
    words: "customs international overseas europe country declaration duty tax foreign export",
    lead: "Every parcel that leaves the country needs a customs form. We fill in most of it.",
    steps: [
      "Say what is inside in plain words: “two cotton shirts”, not “gift”.",
      "Give the real value and weight of each thing.",
      "Print the form twice. One goes inside, one on the outside.",
    ],
    after: "The person who gets it may have to pay tax there. We cannot pay that for them.",
  },
  {
    id: "forbidden",
    topic: "sending",
    title: "What you may not send",
    words:
      "forbidden prohibited allowed battery batteries perfume aerosol alcohol cash knife food medicine plants",
    lead: "Some things are dangerous in a van or a plane, and some are simply too valuable.",
    steps: [
      "Never: fireworks, fuel, gas, aerosols, loose lithium batteries, animals.",
      "Never: cash, bank cards and passports that are not yours.",
      "Only inside this country: perfume, alcohol and devices with a battery built in.",
    ],
    after: "Not sure? Ask us before you close the box.",
  },
  {
    id: "late",
    topic: "wrong",
    title: "My parcel is late",
    words: "where is delayed waiting still not arrived slow when overdue days moving stuck",
    lead: "Most late parcels are one day behind and come on the next working day.",
    steps: [
      "Check the number in Where is my parcel. It shows the newest plan.",
      "Nothing new for three working days? Then tell us and we look for it by hand.",
      "You hear from us within two working days, with what we found.",
    ],
    after: "We drive Monday to Saturday, from eight to eight. Not on Sundays and public holidays.",
  },
  {
    id: "not-here",
    topic: "wrong",
    title: "It says delivered, but it is not here",
    words: "missing stolen lost never got received gone theft wrong house photo proof",
    lead: "Often it is closer than you think. Look in these places first, in this order.",
    steps: [
      "Open your parcel and look at the photo the driver took.",
      "Ask the people you live with and the neighbours on both sides.",
      "Still nothing? Tell us within 14 days. We ask the driver, who knows the door.",
    ],
    after:
      "If we cannot find it, we settle it with the sender. Ask them for a new one or your money back.",
  },
  {
    id: "broken",
    topic: "wrong",
    title: "Something arrived broken",
    words: "damaged damage smashed crushed wet open claim photos compensation broke",
    lead: "We are sorry. Keep everything, the box too, until the claim is closed.",
    steps: [
      "Take three photos: the outside, the padding, the broken thing.",
      "Send them to us within 14 days, with the parcel number.",
      "We decide within five working days and tell you why.",
    ],
    after:
      "Every parcel is covered up to £50. With extra cover, bought before sending, up to £250.",
  },
  {
    id: "refund",
    topic: "money",
    title: "Get my money back",
    words: "refund repay paid twice charge reimbursement bank card payment wrong amount",
    lead: "Unused labels, double payments and parcels we lost are paid back to the card you used.",
    steps: [
      "Open the order in your account and choose Ask for a refund.",
      "Pick the reason. For a lost parcel, add the proof of its value.",
      "We answer within five working days. Your bank may need three more.",
    ],
  },
  {
    id: "cancel",
    topic: "money",
    title: "Cancel a label I bought",
    words: "cancel label unused mistake wrong size order undo changed my mind",
    lead: "A label that was never scanned can be cancelled within 30 days.",
    steps: [
      "Open the order in your account.",
      "Choose Cancel label and throw away the printed one.",
      "The full price goes back to your card within five working days.",
    ],
    after: "Only the size is wrong? Cancel it and buy the right one. There is no exchange.",
  },
  {
    id: "scam",
    topic: "money",
    title: "Is this message really from you?",
    words: "scam fake phishing text sms email link fraud pay fee customs suspicious spam",
    lead: "We never ask for money, a password or card details in a text or an email.",
    steps: [
      "Do not open the link. Type our address yourself and look up your parcel number.",
      "No such parcel? Then the message is not ours. Delete it.",
      "Already paid or typed your card number? Call your bank first, today.",
    ],
    after: "Send us a picture of the message if you can. It helps us warn others.",
  },
];

export const ASKED_TODAY = ["late", "missed", "redirect", "not-here", "no-printer"];

export type Parcel = {
  number: string;
  stage: 0 | 1 | 2 | 3;
  title: string;
  text: string;
  answer: string;
};

export const STAGES = ["Announced", "Sorting", "On the van", "Delivered"];

export const PARCELS: Parcel[] = [
  {
    number: "LH204118",
    stage: 2,
    title: "Today, between 13:10 and 14:10",
    text: "The driver is at stop 12. You are stop 31.",
    answer: "safe-place",
  },
  {
    number: "LH377502",
    stage: 3,
    title: "In the shop at 8 Mallard Row",
    text: "It waits there for five more days. Bring your shop code.",
    answer: "collect",
  },
  {
    number: "LH590846",
    stage: 1,
    title: "One day late, now planned for tomorrow",
    text: "It missed the night lorry. You do not have to do anything.",
    answer: "late",
  },
];

export const WAYS = [
  { id: "chat", name: "Chat", wait: "4 min", note: "Monday to Saturday, 8:00 to 20:00" },
  { id: "call", name: "Call", wait: "11 min", note: "Monday to Saturday, 8:00 to 18:00" },
  { id: "write", name: "Write", wait: "1 day", note: "Any time. We answer on working days" },
] as const;

export type Way = (typeof WAYS)[number]["id"];

export const PHONE = "01632 960129";

export const answerById = (id: string | null) => ANSWERS.find((answer) => answer.id === id);
