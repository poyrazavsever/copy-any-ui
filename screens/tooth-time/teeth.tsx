import { memo } from "react";
import Animated, { type SharedValue, useAnimatedProps } from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { cleanTeeth, FULL, JAWS, quarterAt, type Tooth, VIEW } from "./jaw";
import { colors } from "./theme";

const MovingRect = Animated.createAnimatedComponent(Rect);
const GUM = 47;
const ROUND = { molar: 10, premolar: 11, canine: 10, front: 7 };

type TeethProps = { count: 32 | 20; seconds: number; time: SharedValue<number>; scale: number };

/** Both jaws from above. The quarter to brush is coral, and each tooth turns white in its turn. */
export const Teeth = memo(function Teeth({ count, seconds, time, scale }: TeethProps) {
  const { teeth, gums, ends } = JAWS[count];
  const clean = cleanTeeth(seconds, count);
  const lit = seconds < FULL ? quarterAt(seconds) : -1;
  const each = count / 4;

  return (
    <Svg
      width={VIEW.width * scale}
      height={VIEW.height * scale}
      viewBox={`${-VIEW.width / 2} ${-VIEW.height / 2} ${VIEW.width} ${VIEW.height}`}
    >
      {gums.map((line, at) => {
        const color = at === lit ? colors.coral : colors.gum;
        return (
          <G key={line}>
            <Circle cx={ends[at].x} cy={ends[at].y} r={GUM / 2} fill={color} />
            <Path d={line} stroke={color} strokeWidth={GUM} strokeLinejoin="round" fill="none" />
          </G>
        );
      })}
      {teeth.map((tooth, at) => {
        const inLit = Math.floor(at / each) === lit;
        const base = at < clean ? colors.white : inLit ? colors.coralPale : colors.waiting;
        return (
          <G
            key={`${tooth.x} ${tooth.y}`}
            transform={`translate(${tooth.x} ${tooth.y}) rotate(${tooth.angle})`}
          >
            <Rect {...shape(tooth)} fill={base} />
            {at === clean && <Turning tooth={tooth} at={at} count={count} time={time} />}
            {(tooth.kind === "molar" || tooth.kind === "premolar") && (
              <Path
                d={tooth.kind === "molar" ? "M-7 0H7M0 -6V6" : "M-4 0H4"}
                stroke={at < clean ? colors.line : groove(inLit)}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            )}
          </G>
        );
      })}
    </Svg>
  );
});

const groove = (inLit: boolean) => (inLit ? "#F8AFA2" : "#93D3C4");

const shape = ({ wide, deep, kind }: Tooth) => ({
  x: -wide / 2,
  y: -deep / 2,
  width: wide,
  height: deep,
  rx: ROUND[kind],
});

type TurningProps = { tooth: Tooth; at: number; count: number; time: SharedValue<number> };

/** The white coming over the tooth that is under the brush now. */
function Turning({ tooth, at, count, time }: TurningProps) {
  const white = useAnimatedProps(() => ({
    fillOpacity: Math.min(Math.max((time.get() * count) / FULL - at, 0), 1),
  }));
  return <MovingRect {...shape(tooth)} fill={colors.white} animatedProps={white} />;
}
