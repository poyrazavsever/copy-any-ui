import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HOUR_PRICE, minutesOf, PLAN, priceOf, type RoomId, roomsOf, time } from "./data";
import { BigButton, Foot, Sum } from "./parts";
import { Plan } from "./plan";
import { colors, fonts, tight } from "./theme";

type Props = { chosen: RoomId[]; onRoom: (id: RoomId) => void; onNext: () => void };

export function Book({ chosen, onRoom, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const rooms = roomsOf(chosen);
  const size = Math.min(width * 0.094, 40);
  // As large as the space between the headline and the price allows, never too small to tap.
  const free = height - insets.top - insets.bottom - 270;
  const plan = Math.max(280, Math.min(width - 40, (free * PLAN.w) / PLAN.h, 400));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 18 }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          Which rooms should we clean?
        </Text>
        <View style={styles.plan}>
          <Plan width={plan} chosen={chosen} onRoom={onRoom} />
        </View>
        <Text maxFontSizeMultiplier={1.3} style={styles.note}>
          €{HOUR_PRICE} an hour, cloths and soap included.
        </Text>
      </ScrollView>
      <Foot>
        <Sum price={priceOf(rooms)} time={time(minutesOf(rooms))} />
        <BigButton word="Choose a time" off={rooms.length === 0} onPress={onNext} />
      </Foot>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1, color: colors.ink },
  plan: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 20 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
});
