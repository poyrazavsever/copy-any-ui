import { ChevronLeft, ChevronRight } from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SkyMap } from "./map";
import { clock, heightOf, NIGHT, windOf } from "./sky";
import { FIGURES, STARS, type Star } from "./stars";
import { fonts, tight, useLook } from "./theme";

type Props = {
  minute: number;
  onMinute: (minute: number) => void;
  figure: string;
  onFigure: (id: string) => void;
};

export function SkyPage({ minute, onMinute, figure, onFigure }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const look = useLook();
  const size = Math.min(width - 12, height * 0.5);
  const time = Math.min(width * 0.19, height * 0.1, 78);

  const one = FIGURES.find(({ id }) => id === figure);
  const stars = [...new Set(one?.lines.flat())].map((id): Star => STARS[id]);
  const highest = stars
    .map((star) => heightOf(star, minute))
    .reduce((best, next) => (next.up > best.up ? next : best), { up: -90, way: 0 });
  const where =
    highest.up < 1
      ? `Below the horizon at ${clock(minute)}.`
      : highest.up > 75
        ? "Almost overhead."
        : `${highest.up > 45 ? "High" : highest.up > 20 ? "Halfway up" : "Low"} in the ${windOf(highest.way)}.`;

  const step = (by: number) => {
    // To the next full hour, so the buttons stay tidy after a turn.
    const next = by > 0 ? Math.floor(minute / 60 + 1) : Math.ceil(minute / 60 - 1);
    onMinute(Math.min(NIGHT.last, Math.max(NIGHT.first, next * 60)));
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 10, paddingBottom: 14 }}
      bounces={false}
    >
      <View style={styles.top}>
        <View>
          <Text
            role="heading"
            aria-label={`The sky at ${clock(minute)}`}
            maxFontSizeMultiplier={1}
            style={[styles.time, { fontSize: time, lineHeight: time * 1.08, color: look.ice }]}
          >
            {clock(minute)}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={[styles.date, { color: look.muted }]}>
            {NIGHT.date}, {NIGHT.place}
          </Text>
        </View>
        <View style={styles.steps}>
          <Step label="One hour back" off={minute <= NIGHT.first} onPress={() => step(-1)}>
            <ChevronLeft size={30} strokeWidth={1.4} color={look.ice} />
          </Step>
          <Step label="One hour on" off={minute >= NIGHT.last} onPress={() => step(1)}>
            <ChevronRight size={30} strokeWidth={1.4} color={look.ice} />
          </Step>
        </View>
      </View>
      <View style={styles.map}>
        <View>
          <SkyMap
            size={size}
            minute={minute}
            figure={figure}
            says={`${one?.name}: ${where}`}
            onMinute={onMinute}
            onFigure={onFigure}
          />
          {/* East lies on the left, because you look up and not down. */}
          <Wind letter="N" place={{ top: 6, left: size / 2 - 10 }} />
          <Wind letter="E" place={{ top: size / 2 - 10, left: 7 }} />
          <Wind letter="S" place={{ bottom: 6, left: size / 2 - 10 }} />
          <Wind letter="W" place={{ top: size / 2 - 10, right: 7 }} />
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        role="radiogroup"
        aria-label="Constellation"
        style={styles.names}
        contentContainerStyle={styles.nameRow}
      >
        {FIGURES.map(({ id, name }) => (
          <Pressable
            key={id}
            role="radio"
            aria-checked={id === figure}
            onPress={() => onFigure(id)}
            style={styles.name}
          >
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.nameWord, { color: id === figure ? look.red : look.muted }]}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.2}
        style={[styles.words, { color: look.ice }]}
      >
        {where} {one?.words}
      </Text>
    </ScrollView>
  );
}

function Wind({ letter, place }: { letter: string; place: TextStyle }) {
  const look = useLook();
  return (
    <Text
      aria-hidden
      pointerEvents="none"
      maxFontSizeMultiplier={1}
      style={[styles.wind, place, { color: look.ice }]}
    >
      {letter}
    </Text>
  );
}

type StepProps = { label: string; off: boolean; onPress: () => void; children: React.ReactNode };

function Step({ label, off, onPress, children }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.35 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingLeft: 22,
    paddingRight: 10,
  },
  time: { ...tight, fontFamily: fonts.thin, letterSpacing: -3, fontVariant: ["tabular-nums"] },
  date: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  steps: { flexDirection: "row", paddingTop: 12 },
  step: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  map: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6 },
  wind: {
    ...tight,
    position: "absolute",
    width: 20,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
  },
  names: { flexGrow: 0 },
  nameRow: { paddingHorizontal: 12 },
  name: { minHeight: 46, justifyContent: "center", paddingHorizontal: 10 },
  nameWord: { ...tight, fontFamily: fonts.strong, fontSize: 19 },
  words: {
    ...tight,
    minHeight: 50,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    paddingHorizontal: 22,
  },
});
