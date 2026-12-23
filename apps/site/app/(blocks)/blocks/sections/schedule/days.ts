export type Session = { time: string; title: string; by: string; about: string; room: string };
export type Day = { id: string; name: string; date: string; now?: number; sessions: Session[] };

/** `now` is the index of the session the "now" line sits above. */
export const days: Day[] = [
  {
    id: "one",
    name: "Day One",
    date: "Fri, Oct 9",
    now: 2,
    sessions: [
      {
        time: "9:00 – 9:30",
        title: "Doors and Coffee",
        by: "Foyer, ground floor",
        about: "Pick up your badge and a bun. The good seats in the Turbine Hall go first.",
        room: "Foyer",
      },
      {
        time: "9:30 – 10:15",
        title: "What a Harbour Sounds Like",
        by: "Talk by Ines Falk",
        about:
          "Ines spent a year leaving microphones under piers. She plays eleven of the recordings and explains what each one gave away.",
        room: "Turbine Hall",
      },
      {
        time: "10:30 – 11:15",
        title: "Editing by Ear",
        by: "Workshop with Tomas Reyle",
        about:
          "Close the waveform and cut a two minute scene by listening only. Bring headphones and any laptop.",
        room: "Studio B",
      },
      {
        time: "11:30 – 12:15",
        title: "The Long Pause",
        by: "Talk by Mirren Oduya",
        about:
          "Why radio producers fear three seconds of nothing, and what listeners said when Mirren left in nine.",
        room: "Turbine Hall",
      },
      {
        time: "12:15 – 13:30",
        title: "Lunch on the Quay",
        by: "Outside if it stays dry",
        about: "Soup, rye bread and pickles from the harbour kitchen. Vegan by default.",
        room: "Quay 4",
      },
      {
        time: "13:30 – 14:30",
        title: "Night Ferry, Live",
        by: "Performance by Lo Strand",
        about: "A forty minute piece for foghorn, tape and one very patient cellist.",
        room: "Turbine Hall",
      },
    ],
  },
  {
    id: "two",
    name: "Day Two",
    date: "Sat, Oct 10",
    sessions: [
      {
        time: "9:15 – 9:45",
        title: "Slow Start",
        by: "Listening session, bring a blanket",
        about:
          "Half an hour of dawn recordings from six countries, played in the order the sun hit them.",
        room: "Studio A",
      },
      {
        time: "10:00 – 10:45",
        title: "Maps Without Pictures",
        by: "Talk by Jonah Achterberg",
        about:
          "How a team of blind hikers and one sound designer built an audio guide to a mountain.",
        room: "Turbine Hall",
      },
      {
        time: "11:00 – 12:00",
        title: "Build a Bad Microphone",
        by: "Workshop with Petra Lind",
        about:
          "A piezo disc, a jar lid and some solder. It will sound terrible in a way you will like.",
        room: "Workshop",
      },
      {
        time: "12:00 – 13:15",
        title: "Lunch and Swap Table",
        by: "Leave a tape, take a tape",
        about: "Bring any recording you no longer need. Labels are optional, stories are not.",
        room: "Foyer",
      },
      {
        time: "13:15 – 14:00",
        title: "Who Gets the Last Word",
        by: "Panel with three editors",
        about:
          "Three editors, one interview, three very different endings. You vote before they explain.",
        room: "Turbine Hall",
      },
      {
        time: "14:15 – 15:00",
        title: "Weather Report",
        by: "Performance by Duo Halland",
        about: "Live barometer readings turned into a set for two synthesizers.",
        room: "Studio A",
      },
    ],
  },
  {
    id: "three",
    name: "Day Three",
    date: "Sun, Oct 11",
    sessions: [
      {
        time: "8:30 – 9:45",
        title: "Harbour Sound Walk",
        by: "Meet at the red crane",
        about: "Ninety minutes on foot with a guide and shared headphones. Shoes that can get wet.",
        room: "Outside",
      },
      {
        time: "10:00 – 10:45",
        title: "Archives That Talk Back",
        by: "Talk by Salome Birk",
        about: "What happened when a town was asked to correct its own oral history, on tape.",
        room: "Turbine Hall",
      },
      {
        time: "11:00 – 11:45",
        title: "One Take Only",
        by: "Workshop with Emil Norr",
        about: "Write, rehearse and record a three minute story. No edits, no second try.",
        room: "Studio B",
      },
      {
        time: "12:00 – 13:00",
        title: "Pitch a Producer",
        by: "Six desks, ten minutes each",
        about: "Sign up at the foyer desk before eleven. Bring sixty seconds of sound, not slides.",
        room: "Foyer",
      },
      {
        time: "13:00 – 14:00",
        title: "Last Lunch",
        by: "Long table, no seating plan",
        about:
          "Everything left in the kitchen, served at one table that runs the length of the hall.",
        room: "Turbine Hall",
      },
      {
        time: "14:00 – 14:45",
        title: "Everything We Recorded",
        by: "Closing set",
        about: "Three days of your recordings, mixed overnight and played back once.",
        room: "Turbine Hall",
      },
    ],
  },
];
