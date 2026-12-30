import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COURSES, PRICE } from "./data";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Wheel } from "./wheel";

type Props = { course: number; onCourse: (at: number) => void; onBook: () => void };

export function Courses({ course, onCourse, onBook }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [room, setRoom] = useState(0);
  const now = COURSES[course] ?? COURSES[0];
  const title = Math.min(width * 0.135, height * 0.072);
  const plate = Math.min(width * 0.94, room * 0.94);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8, overflow: "hidden" }}
      >
        <View role="tablist" aria-label="Courses" style={styles.tabs}>
          {COURSES.map((one, at) => (
            <Pressable
              key={one.id}
              role="tab"
              aria-selected={at === course}
              aria-label={`Course ${at + 1}, ${one.name.replace("\n", " ")}`}
              onPress={() => onCourse(at)}
              style={[styles.tab, at === course && styles.tabOn]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.number, at === course && { color: colors.bone }]}
              >
                {at + 1}
              </Text>
            </Pressable>
          ))}
        </View>

        <Animated.View key={now.id} entering={FadeIn.duration(260)} style={styles.words}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: title, lineHeight: title * 1.06 }]}
          >
            {now.name}
          </Text>
          <Text style={styles.note}>{now.note}</Text>
        </Animated.View>

        <View
          onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout.height)}
          style={styles.stage}
        >
          {room > 0 && (
            <Wheel course={course} size={plate} width={width} height={room} onCourse={onCourse} />
          )}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ flex: 1 }}>
          <Text maxFontSizeMultiplier={1.2} style={styles.price}>{`€${PRICE}`}</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.for}>
            five courses
          </Text>
        </View>
        <MainButton word="Book a table" onPress={onBook} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.petrol },
  tabs: { flexDirection: "row", marginHorizontal: 24 },
  tab: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    borderBottomWidth: 2,
    borderBottomColor: colors.line,
  },
  tabOn: { borderBottomColor: colors.vermilion },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.muted },
  words: { gap: 6, marginTop: 22, paddingHorizontal: 24 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.bone },
  note: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  stage: { flex: 1, minHeight: 230, marginTop: 6 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 14,
    paddingHorizontal: 24,
    backgroundColor: colors.petrol,
  },
  price: { ...tight, fontFamily: fonts.display, fontSize: 32, lineHeight: 36, color: colors.bone },
  for: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
});
