export type Column = { word: string; by?: string; lead?: string; text?: string };
export type Leaf = { title?: string; paper: "white" | "red" | "yellow"; columns: Column[] };

/** Six pages, read two at a time. A title belongs to the spread that starts there. */
export const pages: Leaf[] = [
  {
    title: "Do not paint the last wall",
    paper: "white",
    columns: [
      {
        word: "Do",
        by: "By Orla Fenn",
        lead: "The wall behind our stove",
        text: "has been grey plaster for eleven years. Three walls are done, two coats each, in a green we argued about for a month. Then the tin ran out on a Sunday, the shop was shut, and we cooked dinner. We have cooked dinner there ever since. People ask when we will finish. We used to say spring. Now we hand them a glass and let them look at it. A finished kitchen gets a compliment and then silence. Ours gets a story, a theory about damp, and very often an offer to help.",
      },
      {
        word: "Not",
        lead: "My mother would hate it.",
        text: "She finished things. Hems, letters, plates. She also never sat down before nine, and I think about that when I look at the plaster. Something in the house has to say that the work can wait, or the work never will. So I went to see other people with a wall like ours. There are more of us than you would think. Most of them pointed at it before I had my coat off.",
      },
      {
        word: "Paint",
        lead: "Tomas has a staircase",
        text: "with nine sanded steps and four that are not. Ruth built a boat with no name on it. She rows it every week and says the name will turn up. My cousin has one bare bulb, and he is fond of it.",
      },
    ],
  },
  {
    paper: "white",
    columns: [
      {
        word: "The",
        lead: "None of them are lazy.",
        text: "That surprised me. Ruth has built six boats. Tomas mends chairs for the whole street and gives them back early. They finish plenty. They just keep one thing open on purpose, the way you leave a lamp on in the hall for somebody who is still out. When I asked Tomas what the four steps were for, he thought about it, then said they were for Thursday. He has been saying Thursday since 2016.",
      },
      {
        word: "Last",
        lead: "There is a rule, though.",
        text: "The open thing must be yours. You can not leave a neighbour's fence at three posts and call it a philosophy. It should also be safe, dry, and out of the way of children. A missing stair rail is not a mood. A missing cupboard door might be.",
      },
      {
        word: "Wall",
        lead: "We bought a new tin",
        text: "last week, the same green. It is on the shelf by the door, where we can see it. It looks good there. Orange lid, one drip down the side. Some nights one of us picks it up, reads the label, and puts it back. I think it may stay.",
      },
    ],
  },
  {
    title: "Soup is a plan",
    paper: "red",
    columns: [
      { word: "Soup" },
      {
        word: "Is",
        by: "By Ines Aldo",
        lead: "Nobody has ever cancelled soup.",
        text: "You can cancel a dinner. A dinner has a time, a table and a person who does not eat fish. Soup only has a pot. Put it on at four and whoever is around at seven is the guest list. I have fed two people this way and I have fed fourteen, and the only difference was water. Start with an onion. Everything after that is an opinion.",
      },
    ],
  },
  {
    paper: "red",
    columns: [
      {
        word: "A",
        lead: "The method is short.",
        text: "Onion, oil, salt, and more time than you think. Then the thing you have too much of. Then the thing that is about to go off. Water to cover, and a lid that does not quite fit. Go and do something else, but stay in the house. When the windows steam up, call somebody. Do not say you are having people over. Say there is soup. It asks for nothing, so they will come, and they will bring bread, because everybody knows that much. Serve it in whatever is clean. If there is some left, that is tomorrow sorted. If there is none left, that is a good evening.",
      },
      { word: "Plan" },
    ],
  },
  {
    title: "Go home the long way round",
    paper: "yellow",
    columns: [
      {
        word: "Go",
        by: "By Wim Haller",
        lead: "The bus takes nine minutes.",
        text: "On foot, by the canal, it is fifty. I have done it both ways for a year and kept a small notebook, which is the sort of thing a person does on the long way. The bus year has eleven entries. Most say full, or late. The canal year fills the book. A heron, twice. A man teaching a parrot to say no. The smell of the biscuit factory when the wind turns, which tells you it will rain by eight.",
      },
      {
        word: "Home",
        lead: "I am not against buses.",
        text: "When it snows I love one. But a day needs a hallway, somewhere to take its boots off before it comes in. The canal is mine.",
      },
      {
        word: "The",
        lead: "The trick is to pick a route",
        text: "with one bad part. Mine is the underpass. It is cold and it hums. But after it comes the row of lime trees, and I would not notice them half as much without the underpass. My neighbour has a hill. My sister has a dog who has views. If every step is pleasant you stop looking up, and then you may as well be on the bus.",
      },
    ],
  },
  {
    paper: "yellow",
    columns: [
      {
        word: "Long",
        lead: "Go without headphones once.",
        text: "Only once, to hear what you are missing. In my case it was a trombone, third floor, every Tuesday, getting slowly better. In March it managed a whole song. I clapped, on the street, alone.",
      },
      {
        word: "Way",
        lead: "People say they have no time,",
        text: "and some of them are right. If you have small children or two jobs, take the bus and shut your eyes. But I had the time. I was spending it at home, on the sofa, getting over the bus. The walk did not cost me forty minutes. It gave me the evening back, already warm.",
      },
      {
        word: "Round",
        lead: "Last week I got in",
        text: "at ten to seven with wet shoes. She asked how my day was, and I had an answer. It had a heron in it.",
      },
    ],
  },
];
