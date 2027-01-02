import type { Side } from "./score";

/** One match: each set is its games, each game who won every point in it. Spaces are only for reading. */
export type Match = { id: string; day: string; first: Side; sets: string[] };

/** The one being played, third set. */
export const LIVE: Match = {
  id: "live",
  day: "Today",
  first: "b",
  sets: [
    "bbabb baaabbaa abbabb abaaba bbbb ababaa abaaa aaabba bababb aabaa",
    "baababbb baaaba bbbb aaaa bbbb aaaba abbbab baaaa aabbaa bbbaaabb babbb bbbaab",
    "abaaba aaaa bbabb abaaba aababbbabb baa",
  ],
};

/** The matches before it, newest first. */
export const PAST: Match[] = [
  {
    id: "13-december",
    day: "13 December",
    first: "a",
    sets: [
      "abababaa bbbab aaaba baabaa aabaa bbaaabaa bbabb bbabaabb baabaa",
      "aabbaa baabbb bbbb abbbab bbabb babaaa bababb aababa aaaa babbaabb",
      "aabbbabababb abaaa aaaba aaaa bbbb abaaba bbaabb ababaa abbbb abbbb babaaa aaaba",
    ],
  },
  {
    id: "29-november",
    day: "29 November",
    first: "b",
    sets: [
      "baabbb aabaa bbaabababb abaaba babbb abbaabaa abaabbbb ababaa bbbb abababababbaababbabb",
      "bbaabb babbb aababa bbabab bbabab baaaa bbabb aabbbaaa bbbb",
    ],
  },
  {
    id: "8-november",
    day: "8 November",
    first: "a",
    sets: [
      "aaaa babaaa aaaa bbabb abababaa bbbb aaaba bbbaab abbabb babbaabaabababbaabbb aababbabababababaa bbbab aaaaaabba",
      "bbaaaa abaabbaa bbbb aabaa abbaabababbb babbab aababbaa bbabab babaaa abaaba",
    ],
  },
  {
    id: "18-october",
    day: "18 October",
    first: "b",
    sets: [
      "aaaa abaaba bababb aaabba baabbabaaa baabaa bbbb abaaa",
      "baababbb ababbabb babababb aabaa bababb bbaaaa abaaba aabaa aaaa aaaa",
    ],
  },
  {
    id: "27-september",
    day: "27 September",
    first: "a",
    sets: [
      "bbabab abbbb bbaaaa bbaabaabbb abaaa bbbaab aabbaa bababb bbbab",
      "bababb bbaabb abaabbbb abaaa abababaa aabbababbabaaa bbabab baaaa baaaba aaaa",
      "babbb abbbaaaa babbb abaaba bbbb babaaa bbbb aabbaa baabbabababb baabbabaabababababbb",
    ],
  },
  {
    id: "6-september",
    day: "6 September",
    first: "b",
    sets: [
      "babababb abbaabaa bbbab aaabba babbab babbab baaabbaa aaaa aaaa aaaa",
      "abbaaa aaaba babbb aaaa babbb babaaa abbbb baaaa bbbaaaabababaa",
    ],
  },
  {
    id: "16-august",
    day: "16 August",
    first: "a",
    sets: [
      "bbaaaa bbabaabaaa baaaa bbaabaaa aaaa babaabbb bababb babbab bbbab babbb aaabbbbaababbb baaabbbb",
      "babaaa bbabab baaaa abbbb bbaabb bbbb bbaaaa bbaabb aaaba aabbbabb",
    ],
  },
  {
    id: "26-july",
    day: "26 July",
    first: "b",
    sets: [
      "babbaaababbaabbabb aaaba bbbaaabb ababaa abbbb aababbaa aabbaa abaaa ababbb abaaa",
      "aababbabbb aaaa bbbab aababa bbbb abaaa ababbabaabbb bbabab baabbababb",
      "abababbb baaaba baabababaa abaaa baababbaaa bbbb abbbaaaa babaabbaaa",
    ],
  },
  {
    id: "5-july",
    day: "5 July",
    first: "a",
    sets: [
      "bbabaaabaa ababbb aaabbbbaabbb bbbb bbaababaabaa bbbb abbabb aabbabbabb",
      "baaaa bbbb bbaabb abbaaa aaaa ababbabb aababbaa abbababb babbaabaaa abbbb aabaa abbbb aabaabbbabbabb",
    ],
  },
  {
    id: "7-june",
    day: "7 June",
    first: "b",
    sets: [
      "aabbbaabbb bababaaa bababb aabbbabaabaa baabbaabbb babaabbaababaa babbab bbbab abbbab",
      "abbbaabababaabaa bbbb bbabb bbbb aaaa bbaabb abbbaaaa bbabb abbaaa bababaabbb",
    ],
  },
  {
    id: "26-april",
    day: "26 April",
    first: "a",
    sets: [
      "aaaa abbbb aaaba aaabba abababaa aaabba aaaa",
      "abbbab baabaa ababbb baaaa babbb abaabbaa aabbbb aaaa aabbabbb baaaa aabbbaaa abaaba",
    ],
  },
];
