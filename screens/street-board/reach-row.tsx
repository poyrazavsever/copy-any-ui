import { Pressable, StyleSheet, Text, View } from "react-native";
import { HOUSES, REACHES, type Reach } from "./data";
import { House } from "./house";
import { colors, fonts, tight } from "./theme";

/** Your house stands in the middle; the others follow on both sides. */
const ROW = [0, 1, 2, 4, 3, 1, 0, 4, 2];
const MIDDLE = 4;
const FAR = [1, 2, 4];

type Props = { width: number; reach: Reach; onReach: (reach: Reach) => void };

/** How far a note goes: the further, the more windows light up. */
export function ReachRow({ width, reach, onReach }: Props) {
  const far = FAR[reach] ?? 1;
  return (
    <View>
      <View aria-hidden style={styles.row}>
        {ROW.map((place, index) => {
          const look = HOUSES[place];
          const away = Math.abs(index - MIDDLE);
          return (
            look && (
              <House
                // biome-ignore lint/suspicious/noArrayIndexKey: the row never changes
                key={index}
                look={look}
                width={width / ROW.length}
                lit={away <= far}
                wait={away * 90}
              />
            )
          );
        })}
      </View>
      <View role="radiogroup" aria-label="How far it goes" style={styles.picks}>
        {REACHES.map((one, index) => {
          const on = index === reach;
          return (
            <Pressable
              key={one.name}
              role="radio"
              aria-checked={on}
              onPress={() => onReach(index as Reach)}
              style={styles.pick}
            >
              <Text maxFontSizeMultiplier={1.1} style={[styles.name, on && styles.on]}>
                {one.name}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.homes}>
                {`${one.homes} homes`}
              </Text>
              <View style={[styles.mark, on && { backgroundColor: colors.brick }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderBottomWidth: 12,
    borderColor: colors.grass,
  },
  picks: { flexDirection: "row", paddingHorizontal: 20, paddingTop: 8 },
  pick: { flex: 1, minHeight: 60, justifyContent: "center" },
  name: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink },
  on: { fontFamily: fonts.strong },
  homes: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  mark: { height: 4, marginTop: 6, marginRight: 14 },
});
