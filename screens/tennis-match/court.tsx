import { StyleSheet } from "react-native";
import Svg, { Circle, Ellipse, Line, Rect } from "react-native-svg";
import { colors } from "./theme";

export type Spot = { x: number; y: number };
export type Court = { x: number; y: number; width: number; height: number };

/** Behind each baseline, where the server stands. */
const BEHIND = 30;
/** From the net to the service line, as part of one half: 21 of 39 feet. */
export const SERVICE = 21 / 39;
/** From the outer sideline to the singles line, as part of the width: 4.5 of 36 feet. */
export const ALLEY = 4.5 / 36;

/** The largest court that fits. Short phones get one a little wider than a real one. */
export function courtIn(width: number, height: number): Court {
  const tall = height - BEHIND * 2;
  const wide = Math.min(width - 48, tall * 0.68);
  return { x: (width - wide) / 2, y: BEHIND, width: wide, height: tall };
}

/** Where the ball waits: behind the baseline, on the server's right or left. */
export function serveSpot(court: Court, far: boolean, right: boolean): Spot {
  // The far player faces you, so their right is your left.
  const onRight = far ? !right : right;
  return {
    x: court.x + court.width * (onRight ? 0.66 : 0.34),
    y: far ? court.y - 15 : court.y + court.height + 15,
  };
}

const ACROSS = [0.22, 0.74, 0.36, 0.8, 0.26, 0.66];
const DEEP = [0.34, 0.24, 0.42, 0.37, 0.2];

/** Where point number `count` came down. Always in the service boxes, clear of the score. */
export function landing(court: Court, far: boolean, count: number): Spot {
  const half = court.height / 2;
  const deep = (DEEP[count % DEEP.length] ?? 0.3) * half;
  return {
    x: court.x + court.width * (ACROSS[count % ACROSS.length] ?? 0.5),
    y: court.y + half + (far ? -deep : deep),
  };
}

type Props = {
  court: Court;
  width: number;
  height: number;
  /** Who serves from where; the box they aim for is a little lighter. */
  serve?: { far: boolean; right: boolean };
  /** The mark the last ball left in the clay. */
  mark?: Spot;
  /** The half under your finger. */
  pressed?: "far" | "near";
};

/** A clay court from above. */
export function CourtLines({ court, width, height, serve, mark, pressed }: Props) {
  const { x, y, width: w, height: h } = court;
  const net = y + h / 2;
  const box = (h / 2) * SERVICE;
  const left = x + w * ALLEY;
  const right = x + w * (1 - ALLEY);
  const centre = x + w / 2;
  const line = { stroke: colors.white, strokeWidth: 3 };
  return (
    <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
      <Rect x={x} y={y} width={w} height={h} fill={colors.clay} />
      {serve && (
        <Rect
          // The box across the net, on the other side of the centre line.
          x={serve.far === serve.right ? centre : left}
          y={serve.far ? net : net - box}
          width={centre - left}
          height={box}
          fill={colors.target}
        />
      )}
      {pressed && (
        <Rect
          x={0}
          y={pressed === "far" ? 0 : net}
          width={width}
          height={pressed === "far" ? net : height - net}
          fill={colors.white}
          opacity={0.1}
        />
      )}
      {mark && <Ellipse cx={mark.x} cy={mark.y} rx={6} ry={9} fill={colors.mark} />}
      <Rect x={x} y={y} width={w} height={h} fill="none" {...line} />
      <Line x1={left} y1={y} x2={left} y2={y + h} {...line} />
      <Line x1={right} y1={y} x2={right} y2={y + h} {...line} />
      <Line x1={left} y1={net - box} x2={right} y2={net - box} {...line} />
      <Line x1={left} y1={net + box} x2={right} y2={net + box} {...line} />
      <Line x1={centre} y1={net - box} x2={centre} y2={net + box} {...line} />
      <Rect x={x - 12} y={net} width={w + 24} height={9} fill={colors.deep} opacity={0.45} />
      <Line x1={x - 12} y1={net} x2={x + w + 12} y2={net} stroke={colors.white} strokeWidth={5} />
      <Circle cx={x - 12} cy={net} r={5} fill={colors.deep} />
      <Circle cx={x + w + 12} cy={net} r={5} fill={colors.deep} />
    </Svg>
  );
}
