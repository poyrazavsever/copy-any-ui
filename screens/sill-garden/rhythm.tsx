import { StyleSheet, View } from "react-native";
import { colors } from "./theme";

type Props = { every: number; left: number };

/** One bar for each day between two waterings. Clay days are dry already, blue ones are still damp. */
export function Rhythm({ every, left }: Props) {
  return (
    <View role="img" aria-label={`${left} of ${every} days of water left`} style={styles.bars}>
      {Array.from({ length: every }, (_, day) => `day ${day + 1}`).map((day, index) => (
        <View
          key={day}
          style={[
            styles.bar,
            { backgroundColor: index < every - left ? colors.clay : colors.water },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: "row", gap: 4, marginTop: 20 },
  bar: { flex: 1, height: 12, borderRadius: 4 },
});
