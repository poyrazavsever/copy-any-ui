import { Image } from "expo-image";
import { ArrowRight, Check, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  type Booking,
  DAYS,
  minutesOf,
  priceOf,
  SALON,
  SERVICES,
  type Service,
  time,
} from "./data";
import { BigButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** An appointment you already have. */
  made?: Booking;
  onMade: () => void;
  chosen: string[];
  onService: (id: string) => void;
  onNext: () => void;
};

export function Salon({ made, onMade, chosen, onService, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.17, 72);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <Image
          source={SALON.picture}
          alt="A dark stone bath in front of a wide window with dunes and the sea"
          contentFit="cover"
          contentPosition="right"
          style={{ width, height: Math.max(height * 0.4, 220) }}
        />
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {SALON.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.line}>
            {SALON.line}
          </Text>
        </View>
        {made && (
          <Pressable
            role="button"
            onPress={onMade}
            style={({ pressed }) => [styles.made, pressed && { opacity: 0.7 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.madeWord}>
              We see you {DAYS[made.day]?.name} at {made.hour}
            </Text>
            <ArrowRight size={20} strokeWidth={2} color={colors.oxblood} />
          </Pressable>
        )}
        {SERVICES.map((service) => (
          <Row
            key={service.id}
            service={service}
            on={chosen.includes(service.id)}
            onPress={() => onService(service.id)}
          />
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {chosen.length > 0 && (
          <View aria-live="polite">
            <Text maxFontSizeMultiplier={1.15} style={styles.sum}>
              {priceOf(chosen)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.minutes}>
              {time(minutesOf(chosen))}
            </Text>
          </View>
        )}
        <BigButton
          word={chosen.length > 0 ? "Choose who" : "Add something first"}
          off={chosen.length === 0}
          onPress={onNext}
        />
      </View>
    </View>
  );
}

function Row({ service, on, onPress }: { service: Service; on: boolean; onPress: () => void }) {
  const Icon = on ? Check : Plus;
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`${service.name}, ${service.minutes} minutes, €${service.price}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
    >
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
          {service.name}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.minutes}>
          {time(service.minutes)}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.2} style={styles.price}>
        €{service.price}
      </Text>
      <View style={[styles.add, on && styles.added]}>
        <Icon size={18} strokeWidth={2.2} color={on ? colors.chalk : colors.oxblood} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.chalk },
  head: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 14 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.oxblood },
  line: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  made: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 22,
    paddingVertical: 10,
    backgroundColor: colors.pink,
  },
  madeWord: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.oxblood },
  row: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginHorizontal: 22,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  words: { flex: 1, gap: 1 },
  name: { ...tight, fontFamily: fonts.display, fontSize: 22, lineHeight: 27, color: colors.ink },
  minutes: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  price: { ...tight, fontFamily: fonts.display, fontSize: 22, color: colors.ink },
  add: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.oxblood,
    borderRadius: 17,
  },
  added: { backgroundColor: colors.oxblood },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    paddingTop: 12,
    paddingHorizontal: 22,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  sum: {
    ...tight,
    minWidth: 84,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 36,
    color: colors.oxblood,
  },
});
