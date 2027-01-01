import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Crust } from "./crust";
import { clock, crustName, day, LID_ON } from "./data";
import { Loaf } from "./loaf";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  start: number;
  lidOff: number;
  onLidOff: (minutes: number) => void;
  onBack: () => void;
};

/** Choose the crust by its colour; the minutes without the lid come from that. */
export function Bake({ start, lidOff, onLidOff, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const exact = useSharedValue(lidOff);
  const { steps } = day(lidOff);
  const oven = steps.find((step) => step.doing === "baking");
  const from = start + (oven?.at ?? 0) + (oven?.work ?? 0);
  const size = Math.min(56, width * 0.135);

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={[styles.show, { paddingTop: insets.top + 4 }]}>
        <Back color={colors.white} onPress={onBack} />
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {crustName(lidOff)}
        </Text>
        <View style={styles.loaf}>
          <Loaf
            minutes={exact}
            width={Math.min(width - 48, height * (height < 620 ? 0.36 : 0.42))}
          />
        </View>
        <Crust exact={exact} minutes={lidOff} onChange={onLidOff} />
      </View>
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Part name="Lid on" heat={250} at={from} minutes={LID_ON} />
        <Part name="Lid off" heat={230} at={from + LID_ON} minutes={lidOff} />
        <Text maxFontSizeMultiplier={1.2} style={styles.out}>
          {`Out at ${clock(from + LID_ON + lidOff)}, when it is 96° inside.`}
        </Text>
      </View>
    </ScrollView>
  );
}

type PartProps = { name: string; heat: number; at: number; minutes: number };

function Part({ name, heat, at, minutes }: PartProps) {
  return (
    <View style={styles.part}>
      <View style={{ flex: 1 }}>
        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
          {name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.small}>
          {`${heat}° from ${clock(at)}`}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.1} style={styles.minutes}>
        {minutes} min
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.flour },
  show: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 20, backgroundColor: colors.rye },
  title: { ...tight, letterSpacing: -2, fontFamily: fonts.big, color: colors.white },
  loaf: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 18 },
  sheet: { gap: 14, paddingTop: 22, paddingHorizontal: 20, backgroundColor: colors.flour },
  part: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 22, lineHeight: 28, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  minutes: {
    ...tight,
    letterSpacing: -1,
    fontFamily: fonts.big,
    fontSize: 38,
    lineHeight: 46,
    fontVariant: ["tabular-nums"],
    color: colors.rye,
  },
  out: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
});
