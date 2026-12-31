import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Pet, VET, type Visit } from "./data";
import { Button, Portrait } from "./parts";
import { colors, fonts, tight } from "./theme";

/** Takes the place of the form once the visit is made. */
export function Booked({ pet, visit, onDone }: { pet: Pet; visit: Visit; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  return (
    <View style={[styles.page, { paddingTop: insets.top + 28 }]}>
      <View role="status" style={styles.side}>
        <Text
          maxFontSizeMultiplier={1.1}
          style={[styles.see, { fontSize: Math.min(width * 0.12, height * 0.066) }]}
        >
          {`See you on ${visit.day.split(" ")[0]} at ${visit.hour}`}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.vet}>
          {`${visit.reason} with ${VET.name}`}
        </Text>
      </View>
      <View aria-hidden style={styles.stand}>
        <Portrait pet={pet} height={Math.min(height * 0.44, width * 1.02)} />
      </View>
      <View style={[styles.foot, styles.floor, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button word="Done" onPress={onDone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.lilac },
  side: { paddingHorizontal: 24 },
  vet: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onLilacMuted,
  },
  see: { ...tight, fontFamily: fonts.bold, letterSpacing: -1, color: colors.cocoa },
  stand: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  foot: { flexDirection: "row", paddingTop: 12, paddingHorizontal: 16 },
  floor: { paddingTop: 20, backgroundColor: colors.cream },
});
