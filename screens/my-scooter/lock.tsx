import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SCOOTER } from "./data";
import { Back } from "./parts";
import { FRAME, Scooter } from "./scooter";
import { LockSlide } from "./slide";
import { colors, fonts, tight } from "./theme";

type Props = {
  locked: boolean;
  alarm: boolean;
  onLocked: (locked: boolean) => void;
  onAlarm: (on: boolean) => void;
  onBack: () => void;
};

export function Lock({ locked, alarm, onLocked, onAlarm, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const at = useSharedValue(locked ? 1 : 0);
  const width = Math.min(room.width, (room.height / FRAME.high) * FRAME.wide);
  const size = Math.min(screen.width * 0.155, screen.height * 0.085, 66);

  // Folded, only the lower part is left; it moves up so it doesn't sit at the bottom of a gap.
  const lift = useAnimatedStyle(() => ({
    transform: [{ translateY: -at.get() * width * 0.2 }],
  }));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 6 }]}>
        <Back color={colors.white} onPress={onBack} />
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
        >
          {locked ? "Locked" : "Unlocked"}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.note}>
          {locked
            ? `The motor is off and the wheels are held. Folded it is ${SCOOTER.folded}\u00a0cm high and ${SCOOTER.kilos}\u00a0kg to carry.`
            : "Stand next to it, then lock it and fold the stem down."}
        </Text>

        <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout)}>
          {width > 0 && (
            <Animated.View style={lift}>
              <Scooter width={width} charge={SCOOTER.charge} fold={at} tyre={colors.cobalt} />
            </Animated.View>
          )}
        </View>

        <Pressable
          role="switch"
          aria-checked={alarm}
          aria-label="Alarm when someone moves it"
          onPress={() => onAlarm(!alarm)}
          style={({ pressed }) => [styles.alarm, pressed && { opacity: 0.7 }]}
        >
          <Text maxFontSizeMultiplier={1.4} style={styles.alarmText}>
            Alarm when someone moves it
          </Text>
          <View style={[styles.track, alarm && styles.trackOn]}>
            <View style={styles.dot} />
          </View>
        </Pressable>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <LockSlide at={at} locked={locked} onLocked={onLocked} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  scroll: { flexGrow: 1, paddingHorizontal: 22 },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -2, color: colors.white },
  // Room for three lines, so the scooter stays put when the words change.
  note: {
    ...tight,
    maxWidth: 330,
    minHeight: 69,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.onNight,
  },
  room: { flex: 1, minHeight: 190, alignItems: "center", justifyContent: "center" },
  alarm: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 64 },
  alarmText: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.white },
  track: {
    width: 54,
    height: 32,
    padding: 4,
    alignItems: "flex-start",
    backgroundColor: colors.nightSoft,
    borderRadius: 16,
  },
  trackOn: { alignItems: "flex-end", backgroundColor: colors.cobalt },
  dot: { width: 24, height: 24, backgroundColor: colors.white, borderRadius: 12 },
  foot: { paddingHorizontal: 22, paddingTop: 4 },
});
