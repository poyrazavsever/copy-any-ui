import Svg, { Line, Path, Rect } from "react-native-svg";
import { BLOCKS, DAY_STEPS, HEART, NIGHT_LENGTH, STAGES, type Stage } from "./data";
import { colors } from "./theme";

export const STAGE_COLOR: Record<Stage, string> = {
  awake: colors.text,
  rem: colors.ice,
  light: colors.iceMid,
  deep: colors.iceDeep,
};

type Box = { width: number; height: number };

/** The night as blocks on four levels, awake on top and deep at the bottom. */
export function NightBands({ width, height, thick }: Box & { thick: number }) {
  const level = (stage: Stage) => STAGES.findIndex((one) => one.id === stage);
  const top = (stage: Stage) => (level(stage) / 3) * (height - thick);
  const x = (minute: number) => (minute / NIGHT_LENGTH) * width;
  return (
    <Svg width={width} height={height}>
      {BLOCKS.slice(1).map((block, index) => (
        <Line
          key={block.from}
          x1={x(block.from)}
          x2={x(block.from)}
          y1={top(BLOCKS[index].stage) + thick / 2}
          y2={top(block.stage) + thick / 2}
          stroke={colors.line}
          strokeWidth={1.5}
        />
      ))}
      {BLOCKS.map((block) => (
        <Rect
          key={block.from}
          x={x(block.from)}
          y={top(block.stage)}
          width={x(block.minutes)}
          height={thick}
          rx={Math.min(thick / 5, x(block.minutes) / 3, 6)}
          fill={STAGE_COLOR[block.stage]}
        />
      ))}
    </Svg>
  );
}

/** Height of every point of the heart line in a box this high. */
export function heartHeights(height: number, room: number) {
  const low = Math.min(...HEART);
  const high = Math.max(...HEART);
  return HEART.map((beat) => room + (1 - (beat - low) / (high - low)) * (height - room * 2));
}

/** The heart line; `full` is how many ten-minute steps fit in the width. */
export function HeartLine(props: Box & { full?: number; stroke: number; room: number }) {
  const { width, height, full = DAY_STEPS, stroke, room } = props;
  const points = heartHeights(height, room).map(
    (y, i) => `${((i / full) * width).toFixed(1)} ${y.toFixed(1)}`,
  );
  return (
    <Svg width={width} height={height}>
      <Path
        d={`M${points.join("L")}`}
        stroke={colors.ice}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
