import type { ReactNode } from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { Place } from "./data";
import { colors } from "./theme";

/** The sky of each story, so a page can carry it on above the drawing. */
export const SKY: Record<Place, string> = {
  hill: "#1E5654",
  boat: "#1A4658",
  snow: "#34544C",
};

const LAND: Record<Place, ReactNode> = {
  hill: (
    <>
      <Path d="M0 236C60 196 120 190 190 214S330 226 390 188V400H0Z" fill="#184744" />
      <Path d="M0 330C50 214 130 168 204 168S350 226 390 318V400H0Z" fill="#123836" />
      <Path d="M170 172V128l33-26 33 26v46Z" fill="#0B2628" />
      <Path d="M160 132 203 97l43 35-6 8-37-30-37 30Z" fill="#2B6460" />
      <Rect x={222} y={96} width={9} height={20} fill="#0B2628" />
      <Path d="M0 372C90 322 220 330 390 358V400H0Z" fill={colors.ground} />
    </>
  ),
  boat: (
    <>
      <Path d="M0 196H390V400H0Z" fill="#133848" />
      <Path d="M0 262c65-16 130-16 195 0s130 16 195 0V400H0Z" fill="#0F2E3C" />
      <Path d="M250 130v94" stroke="#0B2028" strokeWidth={6} strokeLinecap="round" />
      <Path d="M256 138c30 18 44 42 48 74h-48Z" fill="#CBB98F" />
      <Path d="M186 222H322c-6 32-22 48-44 48H226c-22 0-36-18-40-48Z" fill="#3C8268" />
      <Path d="M0 318c65-18 130-18 195 0s130 18 195 0V400H0Z" fill={colors.ground} />
    </>
  ),
  snow: (
    <>
      <Path d="M0 214 92 104l60 66 70-96 168 150V400H0Z" fill="#294740" />
      <Path
        d="M92 104 62 140l18-4 14 12 14-14 14 6ZM222 74l-30 41 20-4 14 15 16-16 24 2Z"
        fill="#B9CBBF"
      />
      <Path d="M0 268C90 226 190 232 270 250s90 10 120 2V400H0Z" fill="#7D998D" />
      <Path
        d="M44 290l26-50h-12l22-40h-10l22-46 22 46h-10l22 40h-12l26 50ZM318 312l22-44h-10l19-34h-9l19-40 19 40h-9l19 34h-10l22 44Z"
        fill="#16332F"
      />
      <Path d="M0 314C80 284 200 282 390 322V400H0Z" fill="#A3B9AD" />
      <Path d="M196 300v-28l24-20 24 20v30Z" fill="#1B3A36" />
      <Path d="M188 276 220 249l32 27-5 7-27-22-27 22Z" fill="#DDE5DA" />
      <Path d="M0 322C120 306 260 308 390 332V400H0Z" fill="#26413A" />
    </>
  ),
};

/** The moon, and what it does to the water. The shelf has words there, so it goes without. */
const MOON: Record<Place, ReactNode> = {
  hill: <Circle cx={312} cy={62} r={30} fill={colors.moon} />,
  boat: (
    <>
      <Circle cx={88} cy={70} r={34} fill={colors.moon} />
      <Path d="M56 200h64l-10 9H66ZM62 218h52l-8 8H70ZM72 236h32l-6 7H78Z" fill={colors.moon} />
    </>
  ),
  snow: <Circle cx={306} cy={58} r={26} fill={colors.moon} />,
};

/** Left and top of the part of each drawing that the shelf shows. */
const CUT: Record<Place, string> = { hill: "-76 84", boat: "0 108", snow: "0 -20" };

/** The one small light in each picture. It is drawn on top, and never gets darker. */
const LIGHT: Record<Place, ReactNode> = {
  hill: <Rect x={192} y={136} width={22} height={22} rx={2} fill={colors.lamp} />,
  boat: (
    <>
      <Path d="M206 222v-30h12" stroke="#0B2028" strokeWidth={4} fill="none" />
      <Rect x={212} y={194} width={14} height={18} rx={4} fill={colors.lamp} />
    </>
  ),
  snow: <Rect x={213} y={276} width={14} height={14} rx={2} fill={colors.lamp} />,
};

type Props = { place: Place; only: "land" | "light"; shelf?: boolean };

/** A flat landscape of 390 by 400, standing on the bottom of whatever holds it. */
export function Scene({ place, only, shelf }: Props) {
  return (
    <Svg
      aria-hidden
      width="100%"
      height="100%"
      viewBox={`${shelf ? CUT[place] : "0 0"} 390 400`}
      preserveAspectRatio={shelf ? "xMidYMin slice" : "xMidYMax slice"}
    >
      {only === "land" ? LAND[place] : LIGHT[place]}
      {only === "land" && !shelf && MOON[place]}
    </Svg>
  );
}
