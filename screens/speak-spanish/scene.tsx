import { ArrowLeft, RotateCcw } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSentence } from "./build";
import { SCENES, type Scene, type Tone } from "./data";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { flow, type Size, type Spot, TILE, TRAY, WordTile } from "./tiles";
import { Tones } from "./tones";

const SIDE = 24;

type Props = {
  scene: Scene;
  laid: number[];
  next: Scene | undefined;
  onDone: () => void;
  onNext: () => void;
  onBack: () => void;
};

/** Say one thing in Spanish: tap the tiles in order, then hear how it changes with the tone. */
export function SceneView({ scene, laid, next, onDone, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { tiles, placed, full, right, wrong, tap, help, lay } = useSentence(scene, laid, onDone);
  const [tone, setTone] = useState<Tone>("plain");
  const [sizes, setSizes] = useState<Record<number, Size>>({});
  const [stage, setStage] = useState<number>();
  const [below, setBelow] = useState<number>();

  const size = Math.min(width * 0.108, height * 0.052, 48);
  const goal = Math.min((width - SIDE * 2) * 0.075, height * 0.04, 28);
  const pitch = size * 1.25;
  // Places are worked out from heights, measured from the foot of the red part.
  const room = width - SIDE * 2;
  const measured = tiles.every((_, index) => sizes[index]);
  const text = (index: number) => sizes[index]?.text ?? 0;
  const box = (index: number) => sizes[index]?.box ?? 0;

  const line = flow(placed.map(text), room, size * 0.25, pitch);
  const whole = flow(
    scene.words.map((_, index) => text(index)),
    room,
    size * 0.25,
    pitch,
  );
  const tray = flow(
    scene.tray.map((index) => box(index) * TRAY),
    room,
    9,
    55,
  );
  const rows = Math.max(line.rows, whole.rows);

  const spotOf = (index: number): Spot | undefined => {
    if (!measured || stage === undefined || below === undefined) return undefined;
    const at = placed.indexOf(index);
    const spot = at < 0 ? tray.spots[scene.tray.indexOf(index)] : line.spots[at];
    if (!spot) return undefined;
    if (at < 0) return { x: SIDE + spot.x, y: stage + 22 + spot.y };
    // The tile is wider and taller than its word; in the sentence only the word counts.
    return {
      x: SIDE + spot.x - (box(index) - text(index)) / 2,
      y: stage - below - rows * pitch + spot.y - (TILE - pitch) / 2,
    };
  };

  const says = scene.says[tone];
  const meaning = right
    ? says.en
    : full && wrong
      ? `Almost. Look at “${wrong.es}” again.`
      : placed.length
        ? placed.map((index) => tiles[index]?.en).join(" · ")
        : "Tap the words in order";
  const restart = () => {
    setTone("plain");
    lay([]);
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View
          onLayout={(event) => setStage(event.nativeEvent.layout.height)}
          style={[styles.stage, { paddingTop: insets.top + 4 }]}
        >
          <View style={styles.top}>
            <IconButton icon={ArrowLeft} label="Back" color={colors.white} onPress={onBack} />
            <Text maxFontSizeMultiplier={1.3} style={styles.where}>
              {SCENES.indexOf(scene) + 1} of {SCENES.length}
            </Text>
            {placed.length > 0 ? (
              <IconButton
                icon={RotateCcw}
                label="Start the sentence again"
                color={colors.white}
                onPress={restart}
              />
            ) : (
              <View style={{ width: 48 }} />
            )}
          </View>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.goal, { fontSize: goal, lineHeight: goal * 1.25 }]}
          >
            {scene.goal}
          </Text>
          <View style={styles.gap} />
          <View style={{ minHeight: rows * pitch }}>
            {!right &&
              Array.from({ length: rows }, (_, row) => (row + 1) * pitch - 3).map((top) => (
                <View key={top} style={[styles.rule, { top }]} />
              ))}
            {right && tone !== "plain" && (
              <Animated.Text
                key={tone}
                entering={FadeIn.duration(220)}
                maxFontSizeMultiplier={1}
                style={[styles.says, { fontSize: size, lineHeight: pitch }]}
              >
                {says.es.replace("por favor", "por\u00a0favor")}
              </Animated.Text>
            )}
          </View>
          <View
            style={styles.below}
            onLayout={(event) => setBelow(event.nativeEvent.layout.height)}
          >
            <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.meaning}>
              {meaning}
            </Text>
          </View>
        </View>

        <View style={[styles.tray, { minHeight: Math.max(tray.rows * 55 - 9, 166) + 40 }]}>
          {right && (
            <Animated.View entering={FadeIn.delay(180).duration(260)}>
              <Tones tone={tone} onTone={setTone} />
            </Animated.View>
          )}
        </View>

        {tiles.map((tile, index) => (
          <WordTile
            // biome-ignore lint/suspicious/noArrayIndexKey: the tiles of a scene never change order
            key={index}
            tile={tile}
            size={size}
            placed={placed.includes(index)}
            live={!right}
            shown={right ? tone === "plain" && placed.includes(index) : true}
            spot={spotOf(index)}
            onSize={(now) => setSizes((all) => ({ ...all, [index]: now }))}
            onPress={() => tap(index)}
          />
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          label={
            !right ? "Show me the next word" : next ? `Next: ${next.name}` : "Back to the trip"
          }
          fill={right ? colors.ink : colors.sand}
          color={right ? colors.white : colors.ink}
          onPress={right ? onNext : help}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1 },
  stage: { flexGrow: 1, paddingHorizontal: SIDE, backgroundColor: colors.chilli },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: -12,
  },
  where: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.onChilli },
  goal: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  gap: { flexGrow: 1, minHeight: 18 },
  rule: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.onChilli,
    opacity: 0.35,
  },
  says: { ...tight, fontFamily: fonts.heavy, letterSpacing: -0.8, color: colors.white },
  below: { paddingTop: 14, paddingBottom: 20 },
  meaning: {
    ...tight,
    minHeight: 52,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 26,
    color: colors.onChilli,
  },
  tray: { paddingHorizontal: SIDE, paddingTop: 20, paddingBottom: 18 },
  foot: { paddingHorizontal: SIDE, paddingTop: 8 },
});
