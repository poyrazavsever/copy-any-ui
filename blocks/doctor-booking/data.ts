/** The practice, its doctors and what is free. Swap this file for your own booking system. */
export const PRACTICE = {
  name: "Larkfield Practice",
  street: "22 Larkfield Road",
  phone: "01632 960561",
};

export type Mode = "here" | "phone" | "video";
export type Person = "me" | "child";

export const MODES: Record<Mode, { name: string; line: string }> = {
  here: { name: "At the practice", line: `At the practice, ${PRACTICE.street}` },
  phone: { name: "By phone", line: "By phone, we call you" },
  video: { name: "By video", line: "By video, link by text message" },
};

export type Reason = {
  id: string;
  name: string;
  /** Short form for the card. */
  card: string;
  minutes: 10 | 20 | 30;
  modes: Mode[];
  bring: string[];
};

export const REASONS: Reason[] = [
  {
    id: "new",
    name: "Something new",
    card: "Something new",
    minutes: 20,
    modes: ["here", "phone", "video"],
    bring: ["When it began and what you have noticed, in a few words", "Any medicines you take"],
  },
  {
    id: "again",
    name: "Something we already talked about",
    card: "Follow-up",
    minutes: 10,
    modes: ["here", "phone", "video"],
    bring: ["Letters or results you have had since last time"],
  },
  {
    id: "review",
    name: "A yearly review",
    card: "Yearly review",
    minutes: 30,
    modes: ["here", "video"],
    bring: ["A list of your medicines and doses", "Readings you keep at home, if you keep any"],
  },
  {
    id: "jab",
    name: "A vaccination",
    card: "Vaccination",
    minutes: 10,
    modes: ["here"],
    bring: ["Your vaccination record", "A top with sleeves that roll up"],
  },
  {
    id: "form",
    name: "A letter or a form",
    card: "Letter or form",
    minutes: 10,
    modes: ["here", "phone"],
    bring: ["The form, with your own part filled in", "The date you need it by"],
  },
  {
    id: "talk",
    name: "I would rather say it in person",
    card: "To be told in person",
    minutes: 30,
    modes: ["here", "phone", "video"],
    bring: ["Somebody you trust, if that helps"],
  },
];

/** Monday to Friday. Minutes after midnight are made from these in schedule.ts. */
export const DAYS = [
  { short: "Mon", name: "Monday", date: "10 May", iso: "2027-05-10" },
  { short: "Tue", name: "Tuesday", date: "11 May", iso: "2027-05-11" },
  { short: "Wed", name: "Wednesday", date: "12 May", iso: "2027-05-12" },
  { short: "Thu", name: "Thursday", date: "13 May", iso: "2027-05-13" },
  { short: "Fri", name: "Friday", date: "14 May", iso: "2027-05-14" },
];

export type Doctor = {
  id: string;
  name: string;
  initials: string;
  about: string;
  children: boolean;
  modes: Mode[];
  /** What is still free, one entry for each day above. */
  free: string[];
};

export const DOCTORS: Doctor[] = [
  {
    id: "vesely",
    name: "Dr Hana Vesely",
    initials: "HV",
    about: "Children and families",
    children: true,
    modes: ["here", "phone", "video"],
    free: ["", "9:30-10:30 14:00-15:00", "8:30-9:30", "", "11:00-12:30"],
  },
  {
    id: "sowande",
    name: "Dr Samuel Sowande",
    initials: "SS",
    about: "Lungs, sport and travel",
    children: true,
    modes: ["here", "phone"],
    free: ["16:00-16:30", "15:30-17:00", "", "10:00-11:30 14:30-15:00", "8:30-9:00"],
  },
  {
    id: "lund",
    name: "Dr Birgit Lund",
    initials: "BL",
    about: "Heart and long-term care",
    children: false,
    modes: ["here", "video"],
    free: ["", "11:30-12:00", "13:30-15:30", "8:30-9:30", "14:00-16:00"],
  },
  {
    id: "nair",
    name: "Dr Arjun Nair",
    initials: "AN",
    about: "Skin and small procedures",
    children: true,
    modes: ["here", "phone", "video"],
    free: ["14:30-15:10", "", "10:00-10:30 16:00-17:00", "13:00-14:00", ""],
  },
];
