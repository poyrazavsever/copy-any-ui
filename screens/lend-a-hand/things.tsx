import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { Kind } from "./data";
import { colors } from "./theme";

/** What somebody needs, as one simple shape that stands on the window sill. */
export function Thing({ kind, size }: { kind: Kind; size: number }) {
  return (
    <Svg aria-hidden width={size} height={size} viewBox="0 0 40 40">
      {kind === "shopping" && (
        <>
          <Rect x={14} y={1} width={12} height={6} rx={2} fill={colors.brick} />
          <Path
            d="M15.500 8h9v5c0 5 5.500 6 5.500 13v14H10V26c0-7 5.500-8 5.500-13Z"
            fill={colors.white}
          />
          <Rect x={10} y={25} width={20} height={8} fill={colors.skyDeep} />
        </>
      )}
      {kind === "plants" && (
        <>
          <Path
            d="M20 27C12 20 13 9 20 1C27 9 28 20 20 27ZM19 27C9 26 4 20 4 11C13 12 18 18 19 27ZM21 27C31 26 36 20 36 11C27 12 22 18 21 27Z"
            fill={colors.leaf}
          />
          <Path d="M10 25H30L27.500 40H12.500Z" fill={colors.brick} />
        </>
      )}
      {kind === "bulb" && (
        <>
          <Circle cx={20} cy={14} r={13} fill={colors.white} />
          <Path d="M11 22H29L26 31H14Z" fill={colors.white} />
          <Path d="M14 31H26V36a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4Z" fill={colors.ink} />
        </>
      )}
      {kind === "carrying" && (
        <>
          <Rect x={4} y={10} width={32} height={30} rx={2} fill={colors.skyDeep} />
          <Rect x={16} y={10} width={8} height={13} fill={colors.white} />
        </>
      )}
    </Svg>
  );
}

type PaneProps = { kind: Kind; width: number; color: string };

/** The same thing in an arched window. Sunflower means the light is on. */
export function Pane({ kind, width, color }: PaneProps) {
  const height = (width * 60) / 44;
  return (
    <View aria-hidden style={[styles.pane, { width, height }]}>
      <View style={StyleSheet.absoluteFill}>
        <Svg width={width} height={height} viewBox="0 0 44 60">
          <Path d="M0 60V22A22 22 0 0 1 44 22V60Z" fill={color} />
        </Svg>
      </View>
      <View>
        <Thing kind={kind} size={width * 0.72} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pane: { alignItems: "center", justifyContent: "flex-end" },
});
