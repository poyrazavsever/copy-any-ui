/** Cloth, drawn: a flat shape, blurred folds clipped to it, and a fine weave over everything. */
export function GarmentDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <filter id="cg-weave" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="1.1 .8" numOctaves="2" seed="4" />
          <feColorMatrix values=".5 0 0 0 .25  .5 0 0 0 .25  .5 0 0 0 .25  0 0 0 0 1" />
          <feComposite in2="SourceGraphic" operator="in" result="n" />
          <feBlend in="n" in2="SourceGraphic" mode="soft-light" />
        </filter>
        <filter id="cg-soft" x="-.5" y="-.5" width="2" height="2">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id="cg-fine" x="-.5" y="-.5" width="2" height="2">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
        <filter id="cg-drop" x="-.3" y="-.3" width="1.6" height="1.6">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id="cg-coat-body">
          <path d="M76 33C68 37 58 41 52 45L58 98C59 140 57 190 53 229Q76 235 104 234Q130 235 147 229C143 190 141 140 142 98L148 45C142 41 132 37 124 33L101 60Z" />
        </clipPath>
        <clipPath id="cg-coat-arm">
          <path d="M52 45C44 49 40 58 38 70C33 98 28 134 26 174Q34 179 44 177.5C48 146 54 120 60 98C62 80 60 58 52 45Z" />
        </clipPath>
        <clipPath id="cg-legs">
          <path d="M66 24H134C138 60 146 130 151 226Q134 231 112 229C109 180 105 130 100 92C95 130 91 180 88 229Q66 231 49 226C54 130 62 60 66 24Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

function CoatArm() {
  return (
    <g clipPath="url(#cg-coat-arm)">
      <path fill="#26282c" d="M0 0h100v250H0z" />
      <g fill="none" filter="url(#cg-soft)">
        <path stroke="#4a4e55" strokeWidth="7" d="M46 56C40 90 36 120 33 160" />
        <path stroke="#0f1012" strokeWidth="8" d="M62 70C58 104 50 130 47 172" />
        <path stroke="#101113" strokeWidth="5" d="M36 118 52 110M33 134l14-5" />
      </g>
      <path fill="none" stroke="#0d0e10" strokeWidth=".8" d="M27 163q9 4 19 2.5" />
      <circle cx="40" cy="170" r="1.3" fill="#5b5f66" />
    </g>
  );
}

export function Coat() {
  return (
    <svg viewBox="0 0 200 250" aria-hidden="true">
      <path
        filter="url(#cg-drop)"
        opacity=".28"
        d="M52 52 30 172 50 176 58 120 55 238H150L144 120 154 176 174 172 150 52Z"
      />
      <g filter="url(#cg-weave)">
        <path fill="#5a3f34" d="M77 33Q100 24 123 33L112 70H88Z" />
        <path fill="#17181b" d="M77 33Q100 24 123 33L121 38Q100 31 79 38Z" />
        <CoatArm />
        <g transform="matrix(-1 0 0 1 200 0)">
          <CoatArm />
        </g>
        <g clipPath="url(#cg-coat-body)">
          <path fill="#2a2c31" d="M0 0h200v250H0z" />
          <g fill="none" filter="url(#cg-soft)">
            <path stroke="#4d5159" strokeWidth="9" d="M70 60C74 110 70 170 66 236" />
            <path stroke="#121316" strokeWidth="9" d="M56 80C62 120 58 180 54 236" />
            <path stroke="#121316" strokeWidth="9" d="M145 80C139 120 143 180 147 236" />
            <path stroke="#474b53" strokeWidth="8" d="M131 80C127 130 131 180 134 236" />
            <path stroke="#15161a" strokeWidth="7" d="M88 150C86 180 84 210 82 238" />
            <path stroke="#17181c" strokeWidth="5" d="M106 130C107 170 109 200 112 238" />
            <path stroke="#42464d" strokeWidth="6" d="M98 140C97 180 96 210 96 238" />
          </g>
          {/* The front edge, lying over the other side. */}
          <path
            fill="none"
            stroke="#0c0d0f"
            strokeWidth="2.4"
            filter="url(#cg-fine)"
            d="M118 100C119 150 118 200 119 236"
          />
          <path fill="none" stroke="#0a0b0c" strokeWidth=".7" d="M117 98C118 150 117 200 118 236" />
          <g fill="#23252a" stroke="#0c0d0f" strokeWidth=".7">
            <path d="M66 148 85 145.5 85.5 152 66.5 154.500Z" />
            <path d="M134 148 122 146 121.5 152 133.5 154.500Z" />
          </g>
        </g>
        {/* Lapels */}
        <g strokeLinejoin="round">
          <path
            fill="#0c0d0f"
            opacity=".6"
            filter="url(#cg-fine)"
            d="M124 34C134 50 137 62 135 74L117 101 98 72ZM76 34C66 50 63 62 65 74L112 103 101 72Z"
          />
          <path
            fill="#303338"
            stroke="#101114"
            strokeWidth=".6"
            d="M124 32C131 44 134 52 133 60L125 63 131 70C128 82 123 92 117 99L100 68Z"
          />
          <path
            fill="#34373d"
            stroke="#101114"
            strokeWidth=".6"
            d="M76 32C69 44 66 52 67 60L75 63 69 70C76 84 96 94 117 99L108 78Z"
          />
          <path
            fill="none"
            stroke="#5a5e66"
            strokeWidth=".5"
            d="M69.5 71C77 84 95 93 114 97.500M130 71C127 82 122.5 91 117.5 97"
          />
        </g>
        <g fill="#15161a" stroke="#666b74" strokeWidth=".6">
          <circle cx="111" cy="112" r="3" />
          <circle cx="82" cy="110" r="3" />
          <circle cx="111.5" cy="134" r="3" />
          <circle cx="83" cy="132" r="3" />
        </g>
      </g>
    </svg>
  );
}

export function Trousers() {
  return (
    <svg viewBox="0 0 200 250" aria-hidden="true">
      <path filter="url(#cg-drop)" opacity=".22" d="M66 30H134L154 234H112L100 110 88 234H46Z" />
      <g filter="url(#cg-weave)">
        <g clipPath="url(#cg-legs)">
          <path fill="#b8a88e" d="M0 0h200v250H0z" />
          <g fill="none" filter="url(#cg-soft)">
            <path
              stroke="#8b7a60"
              strokeWidth="8"
              d="M100 80C94 130 90 190 87 240M100 80C106 130 110 190 113 240"
            />
            <path stroke="#d4c6ad" strokeWidth="9" d="M80 44C74 110 70 180 68 236" />
            <path stroke="#d0c2a9" strokeWidth="9" d="M121 44C127 110 130 180 132 236" />
            <path stroke="#8f7e64" strokeWidth="6" d="M66 50C60 110 54 180 50 236" />
            <path stroke="#85745a" strokeWidth="8" d="M135 50C141 110 147 180 151 236" />
            <path
              stroke="#93836a"
              strokeWidth="4"
              d="M86 40C82 80 78 130 77 150M114 40C118 80 122 130 123 150"
            />
            <path stroke="#8a795f" strokeWidth="4" d="M78 92 99 82M122 92 101 82" />
          </g>
          {/* Pressed creases */}
          <path
            fill="none"
            stroke="#e3d7c1"
            strokeWidth=".9"
            d="M81 38C76 100 71 170 69 232M119 38C124 100 129 170 131 232"
          />
          <path
            fill="none"
            stroke="#7a694f"
            strokeWidth=".8"
            d="M82.2 38C81 52 79 66 77 80M88 38C87 50 86 58 85 66M117.8 38C119 52 121 66 123 80M112 38C113 50 114 58 115 66M100 38C101 60 101 76 100 92M103.5 38C105 56 105 68 101 80"
          />
          <path fill="none" stroke="#7a694f" strokeWidth=".9" d="M66.5 42 62 68M133.5 42 138 68" />
          <path
            fill="none"
            stroke="#8d7c62"
            strokeWidth=".6"
            d="M49 219Q66 224 89 222M112 222Q134 224 151 219"
          />
        </g>
        <path fill="#ab9a7f" d="M66.4 23H133.600L134.6 38H65.400Z" />
        <path fill="none" stroke="#7a694f" strokeWidth=".7" d="M65.4 38H134.600M103 23.400V38" />
        <path
          fill="#c4b59b"
          stroke="#7a694f"
          strokeWidth=".5"
          d="M78 21.500h3.600V40H78zM118.4 21.500h3.600V40h-3.600z"
        />
        <circle cx="99" cy="30.5" r="1.9" fill="#5f513c" />
      </g>
    </svg>
  );
}
