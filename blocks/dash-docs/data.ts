export type Reply = { by: string; text: string };
export type Comment = {
  id: string;
  by: string;
  when: string;
  text: string;
  replies: Reply[];
  settled: boolean;
  /** Height on the page before it has been measured. */
  top?: number;
};

export const ME = "You";

export const firstComments: Comment[] = [
  {
    id: "c1",
    by: "Signe Aalto",
    when: "Monday",
    text: "Forty minutes is tight when there is ice on the ramp. Can we write fifty for the winter?",
    replies: [],
    settled: false,
    top: 236,
  },
  {
    id: "c2",
    by: "Joren Vik",
    when: "Monday",
    text: "New people will not know which locker. It is the green one behind the ticket window.",
    replies: [{ by: "Signe Aalto", text: "I can put a label on it this week." }],
    settled: false,
    top: 470,
  },
  {
    id: "c3",
    by: "Signe Aalto",
    when: "Tuesday",
    text: "Should we say who decides? I think it is always the skipper.",
    replies: [],
    settled: false,
    top: 1010,
  },
];

/**
 * The document as it opens. Every direct child is one block:
 * h1 the title, h2 a heading, p text, and p with data-kind list, check or note.
 * A span with data-c carries the comment of that id.
 */
export const firstPage = [
  "<h1>How we open in the morning</h1>",
  '<p>The first boat to Lund island leaves at 06:40. Whoever opens is at the quay <span data-c="c1">forty minutes before that</span>, and the skipper comes ten minutes later. This page is the order we do things in, so that nobody has to remember it at six in the morning.</p>',
  "<h2>At the quay</h2>",
  '<p>Start outside, while it is quiet. <span data-c="c2">The keys are in the locker</span>, and the code changes on the first of every month.</p>',
  '<p data-kind="check" data-done="true">Walk the ramp once and look for ice, rope and bottles</p>',
  '<p data-kind="check" data-done="true">Switch on the quay lights and the sign</p>',
  '<p data-kind="check" data-done="false">Read the water level at the post and write it in the book</p>',
  '<p data-kind="check" data-done="false">Open the waiting room and turn the heater to two</p>',
  "<h2>On the boat</h2>",
  "<p>The skipper checks the engine. You check everything a passenger can touch: rails, benches, the door of the toilet. <b>Count the life jackets every day</b>, also when nobody used them. There are 62, and eight of them are for children.</p>",
  '<p data-kind="note">A rail that moves is a reason to wait. Tell the skipper before the first passenger is on board.</p>',
  "<h2>When the wind is up</h2>",
  '<p>Look at the flag on the island side, not at the one on our roof. <span data-c="c3">If we are not sure, we do not sail</span>, and we say so early. People forgive a late boat when they hear about it at home.</p>',
  '<p data-kind="list">Write the delay on the board at the gate</p>',
  '<p data-kind="list">Call the school if it is a weekday</p>',
  '<p data-kind="list">Keep the waiting room open and the kettle on</p>',
  "<h2>The first tickets</h2>",
  "<p>The till opens with €120 in coins and small notes. Bicycles go for free before eight. If the card reader sleeps, <mark>hold its green button for five seconds</mark> and it wakes up again.</p>",
  "<p>At 06:35 the gate closes. Wave to the skipper, and have your coffee.</p>",
].join("");
