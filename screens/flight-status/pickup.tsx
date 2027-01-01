import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DRIVES, type From, NEXT, PICKUP } from "./data";
import { Doors } from "./doors";
import { Bar, Button, Pick } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  from: From;
  onFrom: (from: From) => void;
  sent: boolean;
  /** The words that go to the phone's own share sheet. */
  onSend: (words: string) => void;
  onBack: () => void;
};

export function Pickup({ from, onFrom, sent, onSend, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const drive = DRIVES.find((one) => one.id === from)?.minutes ?? 0;
  const go = NEXT.outside - PICKUP.walk - drive;
  const title = Math.min(width * 0.135, height * 0.075, 58);
  const words = `${PICKUP.traveller} lands at ${clock(NEXT.lands)} and is at door ${NEXT.door} at ${clock(NEXT.outside)}. Park in ${PICKUP.parking}, the first ${PICKUP.free} minutes are free.`;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4 }}
        bounces={false}
      >
        <Bar title={`What ${PICKUP.driver} sees`} onBack={onBack} />
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
          >
            {`${PICKUP.traveller} is out\nat ${clock(NEXT.outside)}`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.sub}>
            {NEXT.flight} lands at {clock(NEXT.lands)}, then bags on belt {NEXT.belt}.
          </Text>
        </View>
        <View style={{ flexGrow: 1, minHeight: 18 }} />
        <Doors height={Math.max(130, Math.min(height * 0.235, 210))} />
        <View style={styles.road}>
          <View style={styles.park}>
            <View style={styles.sign}>
              <Text maxFontSizeMultiplier={1.05} style={styles.signWord}>
                {PICKUP.parking}
              </Text>
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.parkWords}>
              First {PICKUP.free} minutes free, {PICKUP.walk} minutes on foot to door {NEXT.door}.
            </Text>
          </View>
          <Pick
            label="Where the drive starts"
            choices={DRIVES}
            picked={from}
            ground={colors.skyFar}
            onPick={onFrom}
          />
          <View style={styles.leave}>
            <Text maxFontSizeMultiplier={1.2} style={styles.leaveWord}>
              {drive} min drive
            </Text>
            <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.leaveTime}>
              Leave at {clock(go)}
            </Text>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={sent ? "Sent, send again" : `Send to ${PICKUP.driver}`}
          onPress={() => onSend(words)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.coral },
  head: { marginTop: 8, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -1.8, color: colors.navy },
  sub: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.navy,
  },
  road: { gap: 14, paddingHorizontal: 20, paddingTop: 18, backgroundColor: colors.cloud },
  park: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 4 },
  sign: {
    minWidth: 62,
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.coral,
    borderRadius: 18,
  },
  signWord: { ...tight, fontFamily: fonts.strong, fontSize: 26, color: colors.navy },
  parkWords: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.navy,
  },
  leave: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  leaveWord: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  leaveTime: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    color: colors.navy,
  },
  foot: { paddingTop: 14, paddingHorizontal: 20, backgroundColor: colors.cloud },
});
