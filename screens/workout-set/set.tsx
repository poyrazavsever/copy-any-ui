import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Exercise, WEIGHT_STEP } from "./data";
import { BlockButton, Squares } from "./parts";
import { colors, fonts, tight } from "./theme";

export type Load = { weight: number; reps: number };
type Props = {
  exercise: Exercise;
  done: number;
  load: Load;
  onLoad: (load: Load) => void;
  onDone: () => void;
  onBack: () => void;
};

export function SetPage({ exercise, done, load, onLoad, onDone, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.125, 56);
  const { weight, reps } = load;

  return (
    <View style={styles.page}>
      <View style={[styles.photo, { height: height * 0.74 }]}>
        <Image
          alt=""
          source={exercise.photo}
          contentFit="cover"
          transition={200}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={["#12121280", "#12121200", "#12121230", "#121212"]}
          locations={[0, 0.24, 0.5, 0.94]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <ScrollView contentContainerStyle={styles.grow}>
        <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
          <Pressable
            role="button"
            aria-label="Back to plan"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={28} color={colors.onDark} />
          </Pressable>
        </View>

        <View style={styles.what}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
          >
            {exercise.name}
          </Text>
          <View style={styles.progress}>
            <Text role="status" maxFontSizeMultiplier={1.3} style={styles.count}>
              Set {done + 1} of {exercise.sets}
            </Text>
            <Squares sets={exercise.sets} done={done} />
          </View>
        </View>
        <View style={styles.steppers}>
          <Stepper
            value={weight}
            unit={exercise.unit}
            less="Less weight"
            more="More weight"
            onStep={(way) => onLoad({ weight: weight + way * WEIGHT_STEP, reps })}
            min={0}
          />
          <Stepper
            value={reps}
            unit="reps"
            less="Fewer reps"
            more="More reps"
            onStep={(way) => onLoad({ weight, reps: reps + way })}
            min={1}
          />
        </View>
      </ScrollView>
      <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.orange }}>
        <BlockButton label="Set done" color={colors.orange} onPress={onDone} />
      </View>
    </View>
  );
}

type StepperProps = {
  value: number;
  unit: string;
  less: string;
  more: string;
  min: number;
  onStep: (way: 1 | -1) => void;
};

function Stepper({ value, unit, less, more, min, onStep }: StepperProps) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.27, height * 0.135, 116);
  const least = value <= min;
  return (
    <View style={styles.stepper}>
      <View aria-live="polite" style={styles.figure}>
        <Text
          maxFontSizeMultiplier={1.05}
          style={[styles.value, { fontSize: size, lineHeight: size }]}
        >
          {value}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={styles.unit}>
          {unit}
        </Text>
      </View>
      <View style={styles.keys}>
        <Pressable
          role="button"
          aria-label={less}
          aria-disabled={least}
          disabled={least}
          onPress={() => onStep(-1)}
          style={({ pressed }) => [styles.key, (pressed || least) && { opacity: 0.45 }]}
        >
          <Minus size={26} color={colors.onDark} />
        </Pressable>
        <Pressable
          role="button"
          aria-label={more}
          onPress={() => onStep(1)}
          style={({ pressed }) => [styles.key, pressed && { opacity: 0.45 }]}
        >
          <Plus size={26} color={colors.onDark} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.dark },
  photo: { position: "absolute", top: 0, left: 0, right: 0 },
  grow: { flexGrow: 1, justifyContent: "space-between" },
  top: { paddingHorizontal: 20 },
  what: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 20 },
  back: { width: 44, height: 44, marginLeft: -8, alignItems: "center", justifyContent: "center" },
  title: { ...tight, fontFamily: fonts.display, color: colors.onDark },
  progress: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 4 },
  count: { ...tight, fontFamily: fonts.bold, fontSize: 22, color: colors.onDark },
  steppers: { flexDirection: "row", gap: 20, padding: 20, paddingTop: 14 },
  stepper: { flex: 1, gap: 10 },
  figure: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  value: {
    ...tight,
    fontFamily: fonts.display,
    fontVariant: ["tabular-nums"],
    letterSpacing: -1,
    color: colors.onDark,
  },
  unit: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.onDarkMuted },
  keys: { flexDirection: "row", gap: 4 },
  key: {
    flex: 1,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.key,
  },
});
