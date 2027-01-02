import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { wineAt } from "./cellar";
import { RACK } from "./data";
import { Slot } from "./slot";
import { colors } from "./theme";

const IN_ROW = 6;
const ROWS = Array.from({ length: RACK.length / IN_ROW }, (_, row) => row);

/** A rail across the phone with a round hollow under every bottle. */
function rail(wide: number, cell: number, high: number) {
  const r = (cell * 0.86) / 2;
  const centre = high - 6 - r;
  const top = high * 0.6;
  const half = Math.sqrt(r * r - (top - centre) ** 2);
  const hollows = Array.from({ length: IN_ROW }, (_, index) => {
    const x = cell * (index + 0.5);
    return `H${x - half}A${r} ${r} 0 0 0 ${x + half} ${top}`;
  });
  return `M0 ${top}${hollows.join("")}H${wide}V${high}H0Z`;
}

type Props = { slot: number; opened: number[]; onPick: (slot: number) => void };

export function Shelf({ slot, opened, onPick }: Props) {
  const { width, height } = useWindowDimensions();
  const cell = width / IN_ROW;
  const high = Math.max(50, Math.min(cell * 1.2, height * 0.093));

  return (
    <View role="radiogroup" aria-label="Your rack">
      {ROWS.map((row) => (
        <View key={row} style={[styles.row, { height: high }]}>
          <Svg aria-hidden width={width} height={high} style={StyleSheet.absoluteFill}>
            <Path d={rail(width, cell, high)} fill={colors.steel} />
            <Path d={`M0 ${high - 1}H${width}`} stroke={colors.steelDeep} strokeWidth={2} />
          </Svg>
          {RACK.slice(row * IN_ROW, (row + 1) * IN_ROW).map((_, index) => {
            const at = row * IN_ROW + index;
            const wine = wineAt(at);
            if (!wine) return null;
            return (
              <Slot
                key={at}
                wine={wine}
                place={`row ${row + 1}, place ${index + 1}`}
                wide={cell}
                tall={high}
                picked={at === slot}
                empty={opened.includes(at)}
                onPick={() => onPick(at)}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row" } });
