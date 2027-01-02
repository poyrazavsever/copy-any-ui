import type { ReactNode } from "react";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import type { PictureName } from "./data";
import { colors } from "./theme";

const { white, chilli, peach, cobalt } = colors;

/** One thing per scene, drawn in a 200 by 200 box from a few flat shapes. */
const PICTURES: Record<PictureName, ReactNode> = {
  ticket: (
    <G transform="rotate(-14 100 100)">
      <Path d="M8 48h184v34a18 18 0 0 0 0 36v34H8v-34a18 18 0 0 0 0-36z" fill={peach} />
      <Path d="M138 58v84" stroke={cobalt} strokeWidth={5} strokeDasharray="9 10" />
      <Path d="M38 84h72M38 114h46" stroke={chilli} strokeWidth={14} />
    </G>
  ),
  cup: (
    <G>
      <Circle cx={148} cy={92} r={27} fill="none" stroke={white} strokeWidth={15} />
      <Path d="M22 46h128v48a64 64 0 0 1-128 0z" fill={white} />
      <Path d="M22 46h128v16H22z" fill={peach} />
      <Rect x={2} y={166} width={168} height={16} rx={8} fill={chilli} />
    </G>
  ),
  key: (
    <G transform="rotate(-38 100 100)">
      <Path d="M90 100h104M152 100v34M182 100v26" stroke={peach} strokeWidth={20} />
      <Circle cx={52} cy={100} r={38} fill="none" stroke={peach} strokeWidth={24} />
    </G>
  ),
  tomato: (
    <G>
      <Path
        d="M100 46c52-22 94 10 94 60 0 48-40 80-94 80S6 154 6 106c0-50 42-82 94-60z"
        fill={chilli}
      />
      <Path
        d="M100 50 C92 34 92 22 100 8 L110 12 C104 24 104 32 108 44 C124 36 140 38 152 48 C138 50 128 56 122 64 C128 74 128 84 124 96 C114 88 106 78 102 68 C92 78 80 84 64 86 C68 74 74 66 82 60 C70 58 60 58 48 64 C58 48 78 42 100 50Z"
        fill={white}
      />
    </G>
  ),
  sign: (
    <G>
      <Rect x={92} y={10} width={16} height={190} fill={white} />
      <Path d="M34 30h124l34 28-34 28H34z" fill={chilli} />
      <Path d="M166 102H42L8 130l34 28h124z" fill={peach} />
    </G>
  ),
  plate: (
    <G>
      <Circle cx={116} cy={104} r={82} fill={white} />
      <Circle cx={116} cy={104} r={54} fill={peach} />
      <Path
        d="M2 24v44a15 15 0 0 0 30 0V24M17 24v160"
        stroke={chilli}
        strokeWidth={9}
        fill="none"
      />
    </G>
  ),
  bus: (
    <G>
      <Path d="M4 52a22 22 0 0 1 22-22h152a18 18 0 0 1 18 18v104H4z" fill={chilli} />
      <Path d="M22 52h40v42H22zM74 52h40v42H74zM126 52h70v42h-70z" fill={peach} />
      <Circle cx={54} cy={152} r={23} fill={white} />
      <Circle cx={150} cy={152} r={23} fill={white} />
    </G>
  ),
  bottle: (
    <G>
      <Rect x={68} y={6} width={64} height={34} rx={6} fill={chilli} />
      <Path
        d="M78 40h44v14c24 6 36 20 36 42v92a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10V96c0-22 12-36 36-42z"
        fill={white}
      />
      <Path d="M100 98v64M68 130h64" stroke={chilli} strokeWidth={22} />
    </G>
  ),
  plaster: (
    <G transform="rotate(-32 100 100)">
      <Rect x={-2} y={62} width={204} height={76} rx={38} fill={peach} />
      <Rect x={64} y={62} width={72} height={76} fill={white} />
      <Path
        d="M84 88h.1M116 88h.1M84 112h.1M116 112h.1"
        stroke={chilli}
        strokeWidth={10}
        strokeLinecap="round"
      />
    </G>
  ),
  suitcase: (
    <G>
      <Path d="M68 52V18h64v34" stroke={white} strokeWidth={13} fill="none" />
      <Rect x={6} y={48} width={188} height={138} rx={16} fill={chilli} />
      <Path d="M44 48v138M156 48v138" stroke={peach} strokeWidth={15} />
    </G>
  ),
};

export function Picture({ name, size }: { name: PictureName; size: number }) {
  return (
    <Svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{ overflow: "visible" }}
    >
      {PICTURES[name]}
    </Svg>
  );
}
