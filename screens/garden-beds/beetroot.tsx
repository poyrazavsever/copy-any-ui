import Svg, { Path } from "react-native-svg";

const LEAVES = [
  // Left, right, and the middle one in front.
  "M92 150C70 128 30 118 22 78C18 48 40 30 58 44C78 60 84 110 96 150Z",
  "M108 150C130 128 170 118 178 78C182 48 160 30 142 44C122 60 116 110 104 150Z",
  "M100 152C76 110 68 62 78 28C86 4 114 4 122 28C132 62 124 110 100 152Z",
];
const STALKS =
  "M100 170C92 130 66 96 46 66M100 170C108 130 134 96 154 66M100 170V34M100 122L87 100M100 98L113 76";

/** A beetroot with its leaves, as it comes out of the earth. */
export function Beetroot({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 200 300">
      <Path d={LEAVES[0]} fill="#2F7B3B" />
      <Path d={LEAVES[1]} fill="#2F7B3B" />
      <Path d={LEAVES[2]} fill="#3F9A48" />
      <Path d={STALKS} stroke="#D02A6B" strokeWidth={7} strokeLinecap="round" fill="none" />
      <Path
        d="M100 158C126 150 166 162 166 202C166 240 128 252 112 268C106 276 104 288 100 299C96 288 94 276 88 268C72 252 34 240 34 202C34 162 74 150 100 158Z"
        fill="#8E1246"
      />
      {/* The side away from the light, and two rings of growth at the neck. */}
      <Path
        d="M136 158C154 165 166 180 166 202C166 240 128 252 112 268C106 276 104 288 100 299C98 292 97 284 94 277C112 254 150 232 136 158Z"
        fill="#730C38"
      />
      <Path
        d="M62 184C74 174 90 172 104 175M56 200C62 194 70 190 78 188"
        stroke="#C23A72"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
