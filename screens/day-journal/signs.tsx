import Svg, { Circle, Path } from "react-native-svg";
import type { Sign } from "./data";

type Look = {
  id: Sign;
  word: string;
  /** Square in the month. */
  color: string;
  onColor: string;
  /** Sky above the page you write. */
  sky: string;
};

/** Five kinds of day, told as weather. */
export const SIGNS: Look[] = [
  { id: "clear", word: "Clear", color: "#F2C54E", onColor: "#26301A", sky: "#F9E4A4" },
  { id: "fair", word: "Fair", color: "#B7C983", onColor: "#26301A", sky: "#DBE5BB" },
  { id: "cloudy", word: "Cloudy", color: "#CDD2CD", onColor: "#26301A", sky: "#DFE3DF" },
  { id: "rain", word: "Rain", color: "#8FABF2", onColor: "#26301A", sky: "#C7D6FA" },
  { id: "storm", word: "Storm", color: "#465791", onColor: "#FFFFFF", sky: "#AFBBE0" },
];

export const look = (sign: Sign) => SIGNS.find((one) => one.id === sign) ?? SIGNS[0];

const SUN = "#E9A91F";
const CLOUD = "M17 48A12 12 0 0 1 16 24.500A16 16 0 0 1 46 21A13.800 13.800 0 0 1 47 48Z";

export function SignMark({ sign, size }: { sign: Sign; size: number }) {
  const wet = sign === "rain" || sign === "storm";
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      {sign === "clear" && (
        <>
          <Circle cx={32} cy={32} r={14} fill={SUN} />
          <Path
            d="M32 5V11M32 53V59M5 32H11M53 32H59M13 13L17 17M47 47L51 51M13 51L17 47M47 17L51 13"
            stroke={SUN}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </>
      )}
      {sign === "fair" && <Circle cx={43} cy={20} r={14} fill={SUN} />}
      {sign !== "clear" && (
        <Path
          d={CLOUD}
          transform={wet ? "translate(1 -8)" : "translate(0 4)"}
          fill={sign === "storm" ? "#465791" : sign === "fair" ? "#7E9150" : "#8796A3"}
        />
      )}
      {sign === "rain" && (
        <Path
          d="M20 47L17 56M33 47L30 56M46 47L43 56"
          stroke="#4B71DB"
          strokeWidth={5}
          strokeLinecap="round"
        />
      )}
      {sign === "storm" && <Path d="M35 32L22 48H31L27 61L42 43H33L38 32Z" fill={SUN} />}
    </Svg>
  );
}
