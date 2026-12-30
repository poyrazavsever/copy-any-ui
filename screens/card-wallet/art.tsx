import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { ArtName } from "./cards";

/** A few big shapes per card, drawn on a 342 by 216 card. They keep to the lower right, under the name. */
const DRAW: Record<ArtName, (one: string, two: string) => ReactNode> = {
  sunrise: (one, two) => (
    <>
      <Circle cx={216} cy={216} r={146} fill={one} />
      <Circle cx={216} cy={216} r={78} fill={two} />
    </>
  ),
  organ: (one, two) => (
    <>
      <Rect x={24} y={158} width={64} height={120} rx={32} fill={one} />
      <Rect x={100} y={128} width={64} height={150} rx={32} fill={one} />
      <Rect x={176} y={98} width={64} height={180} rx={32} fill={two} />
      <Rect x={252} y={68} width={64} height={210} rx={32} fill={one} />
    </>
  ),
  petals: (one, two) => (
    <>
      <Circle cx={166} cy={118} r={56} fill={one} />
      <Circle cx={262} cy={118} r={56} fill={one} />
      <Circle cx={166} cy={214} r={56} fill={one} />
      <Circle cx={262} cy={214} r={56} fill={one} />
      <Circle cx={214} cy={166} r={40} fill={two} />
    </>
  ),
  leaves: (one, two) => (
    <>
      <Path d="M24 216V140A76 76 0 0 1 100 64V140A76 76 0 0 1 24 216Z" fill={one} />
      <Path d="M132 216V140A76 76 0 0 1 208 64V140A76 76 0 0 1 132 216Z" fill={two} />
      <Path d="M240 216V140A76 76 0 0 1 316 64V140A76 76 0 0 1 240 216Z" fill={one} />
    </>
  ),
};

export function Art({ name, paint }: { name: ArtName; paint: [string, string] }) {
  return (
    <View aria-hidden style={styles.below}>
      <Svg width="100%" height="100%" viewBox="0 50 342 166" preserveAspectRatio="xMaxYMax meet">
        {DRAW[name](paint[0], paint[1])}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  below: { position: "absolute", top: 50, right: 0, bottom: 0, left: 0 },
});
