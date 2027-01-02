export type Question = {
  id: string;
  ask: string;
  hint: string;
  /** Second half of the headline while this question is picked. */
  line: string;
  button: string;
  talk: string;
  bring: string;
};

export const phone = { label: "01632 960284", href: "tel:+441632960284" };

export const questions: [Question, ...Question[]] = [
  {
    id: "who",
    ask: "Who takes over?",
    hint: "Children, managers or a buyer",
    line: "First, agree who takes over.",
    button: "Talk about people",
    talk: "We listen to everyone with a stake, together and one by one, then put the choices on one page.",
    bring: "A list of the people who own, run or hope to run the firm.",
  },
  {
    id: "worth",
    ask: "What is it worth?",
    hint: "To you, to them and on paper",
    line: "First, learn its worth.",
    button: "Talk about value",
    talk: "We explain how firms like yours are valued and what a full valuation would need.",
    bring: "Your last three years of accounts, if they are to hand.",
  },
  {
    id: "when",
    ask: "When do we start?",
    hint: "Well before the last day at work",
    line: "First, settle when to begin.",
    button: "Talk about timing",
    talk: "We work back from the day you would like to stop and mark what has to happen before it.",
    bring: "A rough idea of the year you have in mind.",
  },
];
