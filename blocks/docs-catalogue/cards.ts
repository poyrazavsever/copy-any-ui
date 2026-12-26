import * as q from "./quarterday";

/* The catalogue: one card for each page. Every result written here is checked against the library. */

export type Tongue = "js" | "py" | "sh";
export type Samples = Record<Tongue, string>;
export type Param = { name: string; type: string; text: string; optional?: boolean };
export type Trial = {
  fields: { label: string; value: string }[];
  /** How the call reads with these values in it. */
  call: (v: string[]) => string;
  run: (v: string[]) => unknown;
};
export type Card = {
  id: string;
  name: string;
  group: GroupId;
  /** The call, as typed on the card. */
  sign: string;
  line: string;
  lead: string;
  /** The first version that has it. */
  since?: 3;
  words: string;
  code: Samples;
  params?: Param[];
  returns?: string;
  sections?: { id: string; title: string; text: string; code?: Samples }[];
  trial?: Trial;
  see: string[];
};

export const groups = [
  { id: "start", name: "Start" },
  { id: "dates", name: "Dates" },
  { id: "reckoning", name: "Reckoning" },
  { id: "calendar", name: "Calendar" },
  { id: "words", name: "Words" },
] as const;
export type GroupId = (typeof groups)[number]["id"];

const date = (text = "A date, written YYYY-MM-DD."): Param => ({
  name: "date",
  type: "string",
  text,
});
const unit: Param = {
  name: "unit",
  type: "string",
  text: "One of week, month, quarter or year.",
};
const units: Record<string, q.Unit> = {
  week: "week",
  month: "month",
  quarter: "quarter",
  year: "year",
};
const asUnit = (text: string) => {
  const u = units[text.trim()];
  if (!u) throw new RangeError(`"${text}" is not week, month, quarter or year`);
  return u;
};
const whole = (text: string) => {
  if (!/^\s*-?\d+\s*$/.test(text)) throw new RangeError(`"${text}" is not a whole number`);
  return Number(text);
};
const year = (text: string) => {
  const n = whole(text);
  if (n < 1583 || n > 9999) throw new RangeError("the year goes from 1583 to 9999");
  return n;
};
const say = (v: string) => JSON.stringify(v);

export const cards: Card[] = [
  {
    id: "install",
    name: "install",
    group: "start",
    sign: "npm install quarterday",
    line: "One package, nothing else comes with it.",
    lead: "Quarterday works out dates and leaves the clock alone. It is a drawer of small functions, and it depends on nothing.",
    words: "setup import begin package pip npm shell",
    code: {
      js: `// npm install quarterday
import { add } from "quarterday";

add("2027-01-31", { months: 1 }); // "2027-02-28"`,
      py: `# pip install quarterday
import quarterday as qd

qd.add("2027-01-31", months=1)  # "2027-02-28"`,
      sh: `npm install --global quarterday

quarterday add 2027-01-31 --months 1
# 2027-02-28`,
    },
    sections: [
      {
        id: "take-one",
        title: "Take only what you use",
        text: "Each function stands on its own, so a bundler can leave out the others. There is no object to create and nothing to set up first.",
      },
      {
        id: "same-names",
        title: "The same names everywhere",
        text: "The functions are called the same in JavaScript, in Python and on the command line. Python writes the names of two words with an underscore, the command line with a hyphen.",
      },
    ],
    see: ["plain-dates", "add", "errors"],
  },
  {
    id: "plain-dates",
    name: "plain dates",
    group: "start",
    sign: '"2027-02-28"',
    line: "A date is ten characters of text.",
    lead: "A birthday has no time zone. Quarterday keeps a date as the text you would write down: year, month, day.",
    words: "string text time zone timezone iso 8601 utc concept",
    code: {
      js: `import { weekday } from "quarterday";

const born = "2027-02-28";
weekday(born); // 7
JSON.stringify({ born }); // '{"born":"2027-02-28"}'`,
      py: `import json
import quarterday as qd

born = "2027-02-28"
qd.weekday(born)  # 7
json.dumps({"born": born})  # '{"born": "2027-02-28"}'`,
      sh: `quarterday weekday 2027-02-28
# 7`,
    },
    sections: [
      {
        id: "why-text",
        title: "Why text",
        text: "It goes into a database, a form and a JSON file, and comes back unchanged. The order of the parts is the one from ISO 8601, biggest first, which is also why it sorts properly.",
      },
      {
        id: "no-clock",
        title: "What it will not do",
        text: "Quarterday does not know what time it is, or where. If you need the moment a train leaves, use a type that holds a time zone. If you need the day it leaves, stay here.",
      },
    ],
    see: ["sorting", "is-date", "parse"],
  },
  {
    id: "errors",
    name: "errors",
    group: "start",
    sign: "RangeError",
    line: "What happens to the 30th of February.",
    lead: "A date that does not exist stops the call. You get an error with the text you passed, never a date you did not ask for.",
    words: "exception throw catch invalid wrong rangeerror valueerror",
    code: {
      js: `import { add } from "quarterday";

try {
  add("2027-02-30", { days: 1 });
} catch (error) {
  error.message; // '"2027-02-30" is not a date'
}`,
      py: `import quarterday as qd

try:
    qd.add("2027-02-30", days=1)
except ValueError as error:
    str(error)  # '"2027-02-30" is not a date'`,
      sh: `quarterday add 2027-02-30 --days 1
# "2027-02-30" is not a date
echo $?
# 1`,
    },
    sections: [
      {
        id: "ask-first",
        title: "Ask first instead",
        text: "Text that a person typed is best checked with isDate, which answers true or false and never throws.",
      },
    ],
    see: ["is-date", "parse"],
  },
  {
    id: "from-parts",
    name: "fromParts",
    group: "dates",
    sign: "fromParts(year, month, day)",
    line: "Three numbers in, one date out.",
    lead: "Puts a date together from its three numbers. January is month 1.",
    words: "create make new numbers build from_parts",
    code: {
      js: `import { fromParts } from "quarterday";

fromParts(2027, 3, 9); // "2027-03-09"`,
      py: `import quarterday as qd

qd.from_parts(2027, 3, 9)  # "2027-03-09"`,
      sh: `quarterday from-parts 2027 3 9
# 2027-03-09`,
    },
    params: [
      { name: "year", type: "number", text: "Four digits." },
      { name: "month", type: "number", text: "1 for January to 12 for December." },
      { name: "day", type: "number", text: "1 to the last day of that month." },
    ],
    returns: "The date as text. Throws if the month has no such day.",
    trial: {
      fields: [
        { label: "year", value: "2027" },
        { label: "month", value: "3" },
        { label: "day", value: "9" },
      ],
      call: (v) => `fromParts(${v.join(", ")})`,
      run: (v) => q.fromParts(whole(v[0]), whole(v[1]), whole(v[2])),
    },
    see: ["parse", "is-date"],
  },
  {
    id: "is-date",
    name: "isDate",
    group: "dates",
    sign: "isDate(text)",
    line: "True if the day is in the calendar.",
    lead: "Tells you whether a text is a date that exists. It knows how long each month is, and it never throws.",
    words: "valid check validate test form is_date",
    code: {
      js: `import { isDate } from "quarterday";

isDate("2028-02-29"); // true
isDate("2027-02-29"); // false
isDate("29.2.2028"); // false`,
      py: `import quarterday as qd

qd.is_date("2028-02-29")  # True
qd.is_date("2027-02-29")  # False
qd.is_date("29.2.2028")  # False`,
      sh: `quarterday is-date 2027-02-29
# false`,
    },
    params: [{ name: "text", type: "string", text: "Anything at all." }],
    returns: "True or false.",
    trial: {
      fields: [{ label: "text", value: "2027-02-29" }],
      call: (v) => `isDate(${say(v[0])})`,
      run: (v) => q.isDate(v[0]),
    },
    see: ["errors", "is-leap", "parse"],
  },
  {
    id: "is-leap",
    name: "isLeap",
    group: "dates",
    sign: "isLeap(year)",
    line: "Does this year have a 29th of February?",
    lead: "Every fourth year is a leap year, except the full hundreds, unless they divide by 400. So 1900 was not one, and 2000 was.",
    words: "leap year february 29 366 is_leap",
    code: {
      js: `import { isLeap } from "quarterday";

isLeap(2028); // true
isLeap(1900); // false
isLeap(2000); // true`,
      py: `import quarterday as qd

qd.is_leap(2028)  # True
qd.is_leap(1900)  # False
qd.is_leap(2000)  # True`,
      sh: `quarterday is-leap 2028
# true`,
    },
    params: [{ name: "year", type: "number", text: "Four digits." }],
    returns: "True or false.",
    trial: {
      fields: [{ label: "year", value: "2100" }],
      call: (v) => `isLeap(${v[0]})`,
      run: (v) => q.isLeap(year(v[0])),
    },
    see: ["day-of-year", "add"],
  },
  {
    id: "add",
    name: "add",
    group: "reckoning",
    sign: "add(date, step)",
    line: "A month later, and still in the right month.",
    lead: "Moves a date by years, months, weeks and days. When the month it lands in is too short, it stays on that month’s last day.",
    words: "plus minus subtract move later earlier month before after",
    code: {
      js: `import { add } from "quarterday";

add("2027-01-31", { months: 1 }); // "2027-02-28"
add("2028-02-29", { years: 1 }); // "2029-02-28"
add("2027-03-01", { days: -1 }); // "2027-02-28"`,
      py: `import quarterday as qd

qd.add("2027-01-31", months=1)  # "2027-02-28"
qd.add("2028-02-29", years=1)  # "2029-02-28"
qd.add("2027-03-01", days=-1)  # "2027-02-28"`,
      sh: `quarterday add 2027-01-31 --months 1
# 2027-02-28
quarterday add 2027-03-01 --days -1
# 2027-02-28`,
    },
    params: [
      date("The date to start from, written YYYY-MM-DD."),
      {
        name: "step.years",
        type: "number",
        text: "Years to move, may be negative.",
        optional: true,
      },
      { name: "step.months", type: "number", text: "Months to move.", optional: true },
      { name: "step.weeks", type: "number", text: "Weeks, seven days each.", optional: true },
      { name: "step.days", type: "number", text: "Days to move.", optional: true },
    ],
    returns: "A new date. The one you passed in stays as it was.",
    sections: [
      {
        id: "order",
        title: "The order matters",
        text: "Years and months go first, then weeks and days. And one step of two months is not the same as two steps of one: the 31st of January becomes the 31st of March in the first case and the 28th in the second.",
        code: {
          js: `const january = "2027-01-31";

add(january, { months: 2 }); // "2027-03-31"
add(add(january, { months: 1 }), { months: 1 }); // "2027-03-28"`,
          py: `january = "2027-01-31"

qd.add(january, months=2)  # "2027-03-31"
qd.add(qd.add(january, months=1), months=1)  # "2027-03-28"`,
          sh: `quarterday add 2027-01-31 --months 2
# 2027-03-31
quarterday add 2027-02-28 --months 1
# 2027-03-28`,
        },
      },
    ],
    trial: {
      fields: [
        { label: "date", value: "2027-01-31" },
        { label: "months", value: "1" },
        { label: "days", value: "0" },
      ],
      call: (v) => `add(${say(v[0])}, { months: ${v[1]}, days: ${v[2]} })`,
      run: (v) => q.add(v[0], { months: whole(v[1]), days: whole(v[2]) }),
    },
    see: ["range", "end-of", "until"],
  },
  {
    id: "until",
    name: "until",
    group: "reckoning",
    sign: "until(from, to)",
    line: "How many nights lie between.",
    lead: "Counts the days from one date to another. From a day to itself is 0, to an earlier day the number is negative.",
    words: "difference between days diff count nights",
    code: {
      js: `import { until } from "quarterday";

until("2027-12-24", "2027-12-31"); // 7
until("2027-12-31", "2027-12-24"); // -7`,
      py: `import quarterday as qd

qd.until("2027-12-24", "2027-12-31")  # 7
qd.until("2027-12-31", "2027-12-24")  # -7`,
      sh: `quarterday until 2027-12-24 2027-12-31
# 7`,
    },
    params: [
      { name: "from", type: "string", text: "The first date." },
      { name: "to", type: "string", text: "The second date, which is not counted." },
    ],
    returns: "A whole number of days.",
    trial: {
      fields: [
        { label: "from", value: "2027-12-24" },
        { label: "to", value: "2027-12-31" },
      ],
      call: (v) => `until(${say(v[0])}, ${say(v[1])})`,
      run: (v) => q.until(v[0], v[1]),
    },
    see: ["span", "relative", "add"],
  },
  {
    id: "span",
    name: "span",
    group: "reckoning",
    since: 3,
    sign: "span(from, to)",
    line: "An age, in years, months and days.",
    lead: "Measures the time between two dates the way people say it: full years, then full months, then the days that are left.",
    words: "age difference years months between duration old",
    code: {
      js: `import { span } from "quarterday";

// From the first Moon landing to the last
span("1969-07-20", "1972-12-11");
// { years: 3, months: 4, days: 21 }`,
      py: `import quarterday as qd

# From the first Moon landing to the last
qd.span("1969-07-20", "1972-12-11")
# {"years": 3, "months": 4, "days": 21}`,
      sh: `quarterday span 1969-07-20 1972-12-11
# {"years":3,"months":4,"days":21}`,
    },
    params: [
      { name: "from", type: "string", text: "The earlier date." },
      { name: "to", type: "string", text: "The later date. Throws if it comes first." },
    ],
    returns: "Three whole numbers: years, months and days.",
    trial: {
      fields: [
        { label: "from", value: "1969-07-20" },
        { label: "to", value: "1972-12-11" },
      ],
      call: (v) => `span(${say(v[0])}, ${say(v[1])})`,
      run: (v) => q.span(v[0], v[1]),
    },
    see: ["until", "relative"],
  },
  {
    id: "start-of",
    name: "startOf",
    group: "reckoning",
    sign: "startOf(date, unit)",
    line: "Back to the first day of it.",
    lead: "Finds the first day of the week, month, quarter or year that a date is in. Weeks begin on Monday.",
    words: "first begin monday week month start_of floor",
    code: {
      js: `import { startOf } from "quarterday";

startOf("2027-05-20", "week"); // "2027-05-17"
startOf("2027-05-20", "quarter"); // "2027-04-01"`,
      py: `import quarterday as qd

qd.start_of("2027-05-20", "week")  # "2027-05-17"
qd.start_of("2027-05-20", "quarter")  # "2027-04-01"`,
      sh: `quarterday start-of 2027-05-20 week
# 2027-05-17`,
    },
    params: [date(), unit],
    returns: "A date, the same one if it already is the first day.",
    trial: {
      fields: [
        { label: "date", value: "2027-05-20" },
        { label: "unit", value: "quarter" },
      ],
      call: (v) => `startOf(${say(v[0])}, ${say(v[1])})`,
      run: (v) => q.startOf(v[0], asUnit(v[1])),
    },
    see: ["end-of", "quarter", "iso-week"],
  },
  {
    id: "end-of",
    name: "endOf",
    group: "reckoning",
    sign: "endOf(date, unit)",
    line: "The day the rent is due.",
    lead: "Finds the last day of the week, month, quarter or year that a date is in. February is taken care of.",
    words: "last end month length end_of ceil",
    code: {
      js: `import { endOf } from "quarterday";

endOf("2028-02-03", "month"); // "2028-02-29"
endOf("2027-05-20", "week"); // "2027-05-23"`,
      py: `import quarterday as qd

qd.end_of("2028-02-03", "month")  # "2028-02-29"
qd.end_of("2027-05-20", "week")  # "2027-05-23"`,
      sh: `quarterday end-of 2028-02-03 month
# 2028-02-29`,
    },
    params: [date(), unit],
    returns: "A date, the last one that still belongs to the unit.",
    trial: {
      fields: [
        { label: "date", value: "2028-02-03" },
        { label: "unit", value: "month" },
      ],
      call: (v) => `endOf(${say(v[0])}, ${say(v[1])})`,
      run: (v) => q.endOf(v[0], asUnit(v[1])),
    },
    see: ["start-of", "add"],
  },
  {
    id: "sorting",
    name: "sorting",
    group: "reckoning",
    sign: "dates.sort()",
    line: "You already have what you need.",
    lead: "Dates written year first sort as plain text. That is why there is no compare function in this drawer.",
    words: "sort order compare before after earlier later max min",
    code: {
      js: `const dates = ["2027-10-02", "2026-12-31", "2027-02-10"];

dates.sort(); // ["2026-12-31", "2027-02-10", "2027-10-02"]
"2026-12-31" < "2027-02-10"; // true`,
      py: `dates = ["2027-10-02", "2026-12-31", "2027-02-10"]

sorted(dates)  # ["2026-12-31", "2027-02-10", "2027-10-02"]
"2026-12-31" < "2027-02-10"  # True`,
      sh: `printf "2027-10-02\\n2026-12-31\\n" | sort
# 2026-12-31
# 2027-10-02`,
    },
    sections: [
      {
        id: "limits",
        title: "Where it ends",
        text: "It holds as long as every year has four digits, which Quarterday makes sure of.",
      },
    ],
    see: ["plain-dates", "range"],
  },
  {
    id: "weekday",
    name: "weekday",
    group: "calendar",
    sign: "weekday(date)",
    line: "Monday is 1, Sunday is 7.",
    lead: "Gives the day of the week as a number, counted the way ISO 8601 does it. For the name, ask format.",
    words: "day week monday sunday iso number",
    code: {
      js: `import { weekday } from "quarterday";

weekday("2027-01-01"); // 5
weekday("1969-07-20"); // 7`,
      py: `import quarterday as qd

qd.weekday("2027-01-01")  # 5
qd.weekday("1969-07-20")  # 7`,
      sh: `quarterday weekday 2027-01-01
# 5`,
    },
    params: [date()],
    returns: "A number from 1 for Monday to 7 for Sunday.",
    trial: {
      fields: [{ label: "date", value: "2027-01-01" }],
      call: (v) => `weekday(${say(v[0])})`,
      run: (v) => q.weekday(v[0]),
    },
    see: ["format", "iso-week"],
  },
  {
    id: "iso-week",
    name: "isoWeek",
    group: "calendar",
    sign: "isoWeek(date)",
    line: "The week number, and the year it counts for.",
    lead: "Week 1 is the week with the year’s first Thursday in it. So the first days of January can still belong to the old year.",
    words: "week number kalenderwoche calendar iso 53 52 iso_week",
    code: {
      js: `import { isoWeek } from "quarterday";

isoWeek("2027-01-01"); // { year: 2026, week: 53 }
isoWeek("2027-01-04"); // { year: 2027, week: 1 }`,
      py: `import quarterday as qd

qd.iso_week("2027-01-01")  # {"year": 2026, "week": 53}
qd.iso_week("2027-01-04")  # {"year": 2027, "week": 1}`,
      sh: `quarterday iso-week 2027-01-01
# {"year":2026,"week":53}`,
    },
    params: [date()],
    returns: "Two numbers: the year the week belongs to, and the week from 1 to 53.",
    sections: [
      {
        id: "both",
        title: "Always keep both numbers",
        text: "“Week 53 of 2027” does not exist, and it is the usual mistake: the week from one place, the year from another. Print the two that came together.",
      },
    ],
    trial: {
      fields: [{ label: "date", value: "2027-01-01" }],
      call: (v) => `isoWeek(${say(v[0])})`,
      run: (v) => q.isoWeek(v[0]),
    },
    see: ["weekday", "start-of"],
  },
  {
    id: "quarter",
    name: "quarter",
    group: "calendar",
    sign: "quarter(date)",
    line: "Which of the four.",
    lead: "Gives the quarter of the calendar year. January to March is 1.",
    words: "q1 q2 q3 q4 three months business",
    code: {
      js: `import { quarter } from "quarterday";

quarter("2027-05-20"); // 2`,
      py: `import quarterday as qd

qd.quarter("2027-05-20")  # 2`,
      sh: `quarterday quarter 2027-05-20
# 2`,
    },
    params: [date()],
    returns: "A number from 1 to 4.",
    sections: [
      {
        id: "name",
        title: "About the name",
        text: "In England, the quarter days were the four days of the year when rents fell due: Lady Day on 25 March, Midsummer on 24 June, Michaelmas on 29 September and Christmas on 25 December.",
      },
    ],
    trial: {
      fields: [{ label: "date", value: "2027-05-20" }],
      call: (v) => `quarter(${say(v[0])})`,
      run: (v) => q.quarter(v[0]),
    },
    see: ["start-of", "end-of"],
  },
  {
    id: "day-of-year",
    name: "dayOfYear",
    group: "calendar",
    sign: "dayOfYear(date)",
    line: "New Year’s Eve is 365, or 366.",
    lead: "Counts the days since New Year, with the first of January as 1.",
    words: "ordinal julian 365 366 number day_of_year",
    code: {
      js: `import { dayOfYear } from "quarterday";

dayOfYear("2027-12-31"); // 365
dayOfYear("2028-12-31"); // 366`,
      py: `import quarterday as qd

qd.day_of_year("2027-12-31")  # 365
qd.day_of_year("2028-12-31")  # 366`,
      sh: `quarterday day-of-year 2028-12-31
# 366`,
    },
    params: [date()],
    returns: "A number from 1 to 366.",
    trial: {
      fields: [{ label: "date", value: "2028-12-31" }],
      call: (v) => `dayOfYear(${say(v[0])})`,
      run: (v) => q.dayOfYear(v[0]),
    },
    see: ["is-leap", "until"],
  },
  {
    id: "easter",
    name: "easter",
    group: "calendar",
    since: 3,
    sign: "easter(year)",
    line: "Between 22 March and 25 April.",
    lead: "Works out Easter Sunday in the Gregorian calendar. Several other holidays are counted from it, and add does the counting.",
    words: "holiday good friday pentecost whit monday sunday church",
    code: {
      js: `import { add, easter } from "quarterday";

const sunday = easter(2027); // "2027-03-28"
add(sunday, { days: -2 }); // "2027-03-26", Good Friday
add(sunday, { days: 49 }); // "2027-05-16", Pentecost`,
      py: `import quarterday as qd

sunday = qd.easter(2027)  # "2027-03-28"
qd.add(sunday, days=-2)  # "2027-03-26", Good Friday
qd.add(sunday, days=49)  # "2027-05-16", Pentecost`,
      sh: `quarterday easter 2027
# 2027-03-28`,
    },
    params: [
      { name: "year", type: "number", text: "From 1583, the first full year of the calendar." },
    ],
    returns: "The date of the Sunday. Orthodox churches mostly reckon with the older calendar.",
    trial: {
      fields: [{ label: "year", value: "2038" }],
      call: (v) => `easter(${v[0]})`,
      run: (v) => q.easter(year(v[0])),
    },
    see: ["add", "weekday"],
  },
  {
    id: "range",
    name: "range",
    group: "calendar",
    sign: "range(from, to, step)",
    line: "Every first of the month, in a list.",
    lead: "Lists the dates from one day to another, both included. Give it a step and it walks in weeks, months or years.",
    words: "list every series repeat between loop each interval",
    code: {
      js: `import { range } from "quarterday";

range("2027-01-31", "2027-04-30", { months: 1 });
// ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]`,
      py: `import quarterday as qd

qd.range("2027-01-31", "2027-04-30", months=1)
# ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]`,
      sh: `quarterday range 2027-01-01 2027-01-15 --weeks 1
# 2027-01-01
# 2027-01-08
# 2027-01-15`,
    },
    params: [
      { name: "from", type: "string", text: "The first date in the list." },
      { name: "to", type: "string", text: "The list does not go beyond this one." },
      {
        name: "step",
        type: "object",
        text: "The same as in add. One day if you leave it out.",
        optional: true,
      },
    ],
    returns:
      "A list of dates. Each is counted from the first, so the 31st comes back after February.",
    trial: {
      fields: [
        { label: "from", value: "2027-01-31" },
        { label: "to", value: "2027-04-30" },
        { label: "months", value: "1" },
      ],
      call: (v) => `range(${say(v[0])}, ${say(v[1])}, { months: ${v[2]} })`,
      run: (v) => {
        const months = whole(v[2]);
        if (months < 1) throw new RangeError("the step has to go forward");
        return q.range(v[0], v[1], { months });
      },
    },
    see: ["add", "sorting"],
  },
  {
    id: "parse",
    name: "parse",
    group: "words",
    sign: "parse(text, pattern)",
    line: "Reads 09/03/2027, once you say how.",
    lead: "Turns a date written in another order into a plain one. You name the order, because 09/03 is in March for some and in September for others.",
    words: "read input convert string american european slash",
    code: {
      js: `import { parse } from "quarterday";

parse("09/03/2027", "DD/MM/YYYY"); // "2027-03-09"
parse("9/3/2027", "M/D/YYYY"); // "2027-09-03"`,
      py: `import quarterday as qd

qd.parse("09/03/2027", "DD/MM/YYYY")  # "2027-03-09"
qd.parse("9/3/2027", "M/D/YYYY")  # "2027-09-03"`,
      sh: `quarterday parse 09/03/2027 DD/MM/YYYY
# 2027-03-09`,
    },
    params: [
      { name: "text", type: "string", text: "What somebody wrote." },
      {
        name: "pattern",
        type: "string",
        text: "YYYY, MM or M, DD or D, and whatever stands between them.",
      },
    ],
    returns: "The date as text. Throws if the text does not fit the pattern.",
    trial: {
      fields: [
        { label: "text", value: "09/03/2027" },
        { label: "pattern", value: "DD/MM/YYYY" },
      ],
      call: (v) => `parse(${say(v[0])}, ${say(v[1])})`,
      run: (v) => {
        if (!/YYYY/.test(v[1]) || !/M/.test(v[1]) || !/D/.test(v[1]))
          throw new RangeError("the pattern needs YYYY, M and D");
        return q.parse(v[0], v[1]);
      },
    },
    see: ["format", "is-date"],
  },
  {
    id: "format",
    name: "format",
    group: "words",
    sign: "format(date, pattern)",
    line: "Friday, 1 January 2027.",
    lead: "Writes a date the way people read it. Each mark in the pattern becomes one part, everything else is left alone.",
    words: "print display write string month name day name pattern",
    code: {
      js: `import { format } from "quarterday";

format("2027-01-01", "DDDD, D MMMM YYYY"); // "Friday, 1 January 2027"
format("2027-01-01", "DD.MM.YYYY"); // "01.01.2027"`,
      py: `import quarterday as qd

qd.format("2027-01-01", "DDDD, D MMMM YYYY")  # "Friday, 1 January 2027"
qd.format("2027-01-01", "DD.MM.YYYY")  # "01.01.2027"`,
      sh: `quarterday format 2027-01-01 "D MMM YYYY"
# 1 Jan 2027`,
    },
    params: [
      date(),
      {
        name: "pattern",
        type: "string",
        text: "YYYY for the year, M to MMMM for the month, D and DD for the day, DDD and DDDD for its name.",
      },
    ],
    returns: "Text for people. Keep the plain date for everything else.",
    trial: {
      fields: [
        { label: "date", value: "2027-01-01" },
        { label: "pattern", value: "DDDD, D MMMM YYYY" },
      ],
      call: (v) => `format(${say(v[0])}, ${say(v[1])})`,
      run: (v) => q.format(v[0], v[1]),
    },
    see: ["relative", "parse", "weekday"],
  },
  {
    id: "relative",
    name: "relative",
    group: "words",
    since: 3,
    sign: "relative(date, from)",
    line: "Tomorrow, in 3 weeks, 2 years ago.",
    lead: "Says how far away a date is. You pass the day to look from, so the answer is the same on every machine.",
    words: "ago in tomorrow yesterday today human from now",
    code: {
      js: `import { relative } from "quarterday";

relative("2027-03-22", "2027-03-01"); // "in 3 weeks"
relative("2027-02-28", "2027-03-01"); // "yesterday"`,
      py: `import quarterday as qd

qd.relative("2027-03-22", "2027-03-01")  # "in 3 weeks"
qd.relative("2027-02-28", "2027-03-01")  # "yesterday"`,
      sh: `quarterday relative 2027-03-22 2027-03-01
# in 3 weeks`,
    },
    params: [
      date("The date you talk about."),
      { name: "from", type: "string", text: "The day you stand on." },
    ],
    returns: "A few English words. It rounds down: 20 days are “in 2 weeks”.",
    trial: {
      fields: [
        { label: "date", value: "2027-03-22" },
        { label: "from", value: "2027-03-01" },
      ],
      call: (v) => `relative(${say(v[0])}, ${say(v[1])})`,
      run: (v) => q.relative(v[0], v[1]),
    },
    see: ["until", "span", "format"],
  },
];

export const cardOf = (id: string) => cards.find((c) => c.id === id) as Card;

/** The drawer of one version. */
export const drawerOf = (version: 2 | 3) => cards.filter((c) => (c.since ?? 2) <= version);

/** Which cards answer a search, and which one best. */
export function look(all: Card[], text: string) {
  const want = text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
  if (!want) return { hits: all.map((_, i) => i), best: -1 };
  const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  let best = -1;
  let top = 0;
  const hits: number[] = [];
  all.forEach((c, i) => {
    const score = want.split(/\s+/).reduce((sum, w) => {
      const name = plain(c.name);
      const one =
        name === w
          ? 9
          : name.startsWith(w)
            ? 7
            : name.includes(w)
              ? 5
              : plain(c.words)
                    .split(" ")
                    .some((k) => k.startsWith(w))
                ? 3
                : plain(`${c.line} ${c.lead}`)
                      .split(" ")
                      .some((k) => k.startsWith(w))
                  ? 1
                  : -99;
      return sum + one;
    }, 0);
    if (score <= 0) return;
    const full = score + (plain(c.words).includes(want) ? 4 : 0);
    hits.push(i);
    if (full > top) {
      top = full;
      best = i;
    }
  });
  return { hits, best };
}
