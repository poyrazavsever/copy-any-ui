import { Circle, G, Path, Polygon, Rect } from "react-native-svg";

/** The view from the door at dusk, drawn 640 by 460. The neighbour lives at the left edge. */
export function Street() {
  return (
    <>
      <Rect x={-125} y={0} width={640} height={460} fill="#2C3C70" />
      <Rect x={-125} y={92} width={640} height={60} fill="#4B5590" />
      <Rect x={-125} y={152} width={640} height={60} fill="#C98479" />
      <Path
        d="M-125 212 V150 L-90 118 L-55 150 V212 M60 212 V128 L112 86 L164 128 V212 M164 212 V182 H262 V212 M262 212 V122 L318 80 L374 122 V212 M392 212 V160 L436 128 L515 160 V212 Z"
        fill="#1A2750"
      />
      <Rect x={88} y={142} width={18} height={24} fill="#FFC84A" />
      <Rect
        x={118}
        y={142}
        width={18}
        height={24}
        fill="#1A2750"
        stroke="#33437A"
        strokeWidth={2}
      />
      <Rect x={292} y={138} width={18} height={24} fill="#FFC84A" />
      <Rect x={326} y={138} width={18} height={24} fill="#FFC84A" />
      <Rect x={440} y={160} width={22} height={22} fill="#FFC84A" />
      <Rect x={-125} y={208} width={640} height={26} fill="#3A487C" />
      <Rect x={-125} y={232} width={640} height={160} fill="#22355A" />
      <Polygon points="168,234 222,234 336,392 54,392" fill="#54618F" />
      <Path
        d="M-125 392 V214 a16 16 0 0 1 30 -6 a18 18 0 0 1 34 0 a18 18 0 0 1 34 0 a18 18 0 0 1 34 0 a18 18 0 0 1 34 0 a18 18 0 0 1 34 0 a16 16 0 0 1 30 8 a14 14 0 0 1 22 18 L40 392 Z"
        fill="#14254A"
      />
      <Path
        d="M515 392 V214 a16 16 0 0 0 -30 -6 a18 18 0 0 0 -34 0 a18 18 0 0 0 -34 0 a18 18 0 0 0 -34 0 a18 18 0 0 0 -34 0 a18 18 0 0 0 -34 0 a16 16 0 0 0 -30 8 a14 14 0 0 0 -22 18 L350 392 Z"
        fill="#14254A"
      />
      <Neighbour />
      <Rect x={-125} y={388} width={640} height={72} fill="#7B82A6" />
      <Rect x={-125} y={388} width={640} height={6} fill="#98A0C2" />
      <Polygon points="70,394 322,394 366,460 26,460" fill="#E9C67F" />
      <Polygon points="122,408 270,408 288,446 104,446" fill="#2A3560" />
    </>
  );
}

function Neighbour() {
  return (
    <G>
      <Rect x={-125} y={70} width={138} height={324} fill="#0E1937" />
      <Polygon points="-125,38 13,70 13,84 -125,84" fill="#0A1229" />
      <Rect x={-84} y={126} width={64} height={84} fill="#F3B95B" />
      <Path d="M-52 126 V210 M-84 166 H-20" stroke="#0E1937" strokeWidth={5} />
    </G>
  );
}

/** The courier, drawn 130 by 280. `holding` are the arms around the parcel. */
export function Courier({ holding }: { holding: boolean }) {
  return (
    <>
      <Path d="M44 156 H86 L90 262 H70 L65 184 L60 262 H40 Z" fill="#121C3B" />
      <Path
        d="M36 262 h25 v13 h-32 a10 10 0 0 1 7 -13 z M69 262 h25 a10 10 0 0 1 7 13 h-32 z"
        fill="#F5F6FA"
      />
      <Path d="M36 74 a16 16 0 0 1 16 -14 h26 a16 16 0 0 1 16 14 l4 96 h-66 z" fill="#E4573D" />
      <Rect x={33} y={128} width={64} height={9} fill="#F5F6FA" />
      {!holding && (
        <Path
          d="M38 76 L24 120 L24 158 M92 76 L106 120 L106 158"
          fill="none"
          stroke="#C9452E"
          strokeWidth={17}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <Rect x={56} y={46} width={18} height={22} fill="#B97857" />
      <Circle cx={65} cy={33} r={20} fill="#CC8A66" />
      <Path d="M44 31 a21 21 0 0 1 42 0 z" fill="#E4573D" />
      <Rect x={41} y={27} width={48} height={7} rx={3.5} fill="#C9452E" />
    </>
  );
}

/** Arms and hands in front of the parcel, in the same frame as the courier. */
export function Arms() {
  return (
    <>
      <Path
        d="M38 78 L20 116 L30 140 M92 78 L110 116 L100 140"
        fill="none"
        stroke="#C9452E"
        strokeWidth={17}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={33} cy={146} r={9} fill="#CC8A66" />
      <Circle cx={97} cy={146} r={9} fill="#CC8A66" />
    </>
  );
}

/** One parcel, drawn 78 by 56. */
export function Parcel() {
  return (
    <>
      <Rect width={78} height={56} fill="#D6A066" />
      <Rect x={32} width={14} height={56} fill="#F0CE98" />
      <Rect x={52} y={34} width={18} height={14} fill="#FBF3E3" />
    </>
  );
}
