import { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Cargo } from "./cargo";
import { type Box, FURNITURE, LORRIES } from "./data";
import { cubicMetres, leftOut, loadSteps, pack, smallestFit } from "./packing";
import { MainButton } from "./parts";
import { StepRow } from "./step-row";
import { colors, fonts, tight } from "./theme";
import { Truck, useFrame } from "./truck";

/** Long enough to see one thing stand before the next comes in. */
const BEAT = 720;

type LorryPageProps = { boxes: Box[]; lorry: string; onLorry: (id: string) => void };

/** Does it all fit, and what goes in first. */
export function LorryPage({ boxes, lorry: id, onLorry }: LorryPageProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const lorry = LORRIES.find((one) => one.id === id) ?? LORRIES[0];
  const steps = useMemo(() => loadSteps(boxes), [boxes]);
  const spots = useMemo(() => pack(steps, lorry), [steps, lorry]);
  const [loaded, setLoaded] = useState(steps.length);
  const [playing, setPlaying] = useState(false);
  const list = useRef<ScrollViewInstance>(null);
  const tops = useRef<number[]>([]);

  const tall = Math.min(Math.max(height * 0.29, 150), 270);
  const frame = useFrame(lorry, width, tall);
  const all = loaded === steps.length;
  // On short phones the list shows one row, so the current step has to be the first.
  const before = height < 650 ? 1 : 2;

  useEffect(() => {
    if (!playing) return;
    if (all) {
      setPlaying(false);
      return;
    }
    const next = setTimeout(() => setLoaded(loaded + 1), loaded === 0 ? 420 : BEAT);
    return () => clearTimeout(next);
  }, [playing, all, loaded]);

  useEffect(() => {
    if (playing) list.current?.scrollTo({ y: tops.current[loaded - before] ?? 0, animated: true });
  }, [playing, loaded, before]);

  const behind = steps.reduce((total, step) => total + leftOut(step, spots), 0);
  const better = behind > 0 ? smallestFit(steps) : undefined;
  const pick = (next: string) => {
    setPlaying(false);
    setLoaded(steps.length);
    onLorry(next);
  };

  return (
    <View style={styles.page}>
      <View aria-live="polite" style={[styles.head, { paddingTop: insets.top + 12 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          {behind > 0 ? "Too small" : "It all fits"}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.sub}>
          {behind > 0
            ? `${behind} of ${boxes.length + FURNITURE.length} things stay behind`
            : `${cubicMetres(boxes)} of ${lorry.id} m³ with ${boxes.length} boxes`}
        </Text>
      </View>

      <View aria-hidden style={{ height: tall, overflow: "hidden" }}>
        <Truck frame={frame}>
          {steps.flatMap((step, at) =>
            step.things.map((thing, turn) => (
              <Cargo
                key={thing.id}
                thing={thing}
                spot={spots[thing.id]}
                loaded={at < loaded}
                turn={turn}
                frame={frame}
              />
            )),
          )}
        </Truck>
      </View>

      <View style={styles.road}>
        <View role="radiogroup" aria-label="Lorry size" style={styles.sizes}>
          {LORRIES.map((one) => (
            <Pressable
              key={one.id}
              role="radio"
              aria-checked={one.id === lorry.id}
              aria-label={`${one.id} cubic metres`}
              onPress={() => pick(one.id)}
              style={[styles.size, one.id === lorry.id && styles.sizeOn]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.sizeWord, one.id === lorry.id && { color: colors.ink }]}
              >
                {one.id} m³
              </Text>
            </Pressable>
          ))}
        </View>
        <ScrollView ref={list} showsVerticalScrollIndicator={false} style={styles.list}>
          {steps.map((step, at) => (
            <View
              key={step.id}
              onLayout={(event) => {
                tops.current[at] = event.nativeEvent.layout.y;
              }}
            >
              <StepRow
                step={step}
                place={at + 1}
                behind={leftOut(step, spots)}
                state={at >= loaded ? "waiting" : at === loaded - 1 && !all ? "now" : "in"}
                onPress={() => {
                  setPlaying(false);
                  setLoaded(at + 1);
                }}
              />
            </View>
          ))}
        </ScrollView>
        {better ? (
          <MainButton
            onRoad
            word={`Take the ${better.id} m³ lorry`}
            onPress={() => pick(better.id)}
          />
        ) : all ? (
          <MainButton
            onRoad
            word="Show me the loading"
            onPress={() => {
              setLoaded(0);
              setPlaying(true);
            }}
          />
        ) : (
          <MainButton
            onRoad
            word="Load everything"
            onPress={() => {
              setPlaying(false);
              setLoaded(steps.length);
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  head: { paddingHorizontal: 24, paddingBottom: 18 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 52,
    lineHeight: 54,
    letterSpacing: -1.5,
    color: colors.ink,
  },
  sub: { ...tight, marginTop: 4, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  road: {
    flex: 1,
    backgroundColor: colors.ink,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sizes: { flexDirection: "row", borderRadius: 10, backgroundColor: colors.inkLine },
  size: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  sizeOn: { backgroundColor: colors.white },
  sizeWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.white },
  list: {
    flex: 1,
    marginTop: 8,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.inkLine,
  },
});
