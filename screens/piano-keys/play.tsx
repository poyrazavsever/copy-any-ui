import { Repeat, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Place, partOf, pieceOf, SPEEDS, type Speed } from "./data";
import { Fall } from "./fall";
import { Keyboard, keyPlace } from "./keys";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { usePlayer } from "./use-player";

type Props = {
  place: Place;
  speed: Speed;
  repeat: boolean;
  onSpeed: (speed: Speed) => void;
  onRepeat: () => void;
  onDone: (slips: number) => void;
  /** Missing after the last part. */
  onNext?: () => void;
  onClose: () => void;
};

/** Bars above, keys below. Nothing moves on until the right key is down. */
export function Play(props: Props) {
  const { place, speed, repeat, onSpeed, onRepeat, onDone, onNext, onClose } = props;
  const insets = useSafeAreaInsets();
  const strip = useRef<ScrollViewInstance>(null);
  const { width, height } = useWindowDimensions();
  const [room, setRoom] = useState(0);
  const part = partOf(place);
  const player = usePlayer(part, 60_000 / SPEEDS[speed], repeat, onDone);

  // Nine white keys fit on most phones; a finger always gets its 44 points.
  const wide = Math.max(44, width / 9);
  const high = Math.min(230, Math.max(150, height * 0.26));
  const wanted = [...player.next.keys()];
  const low = wanted.length ? Math.min(...wanted) : 55;
  const top = wanted.length ? Math.max(...wanted) : 69;
  // The keys slide when the next note lies outside of the screen.
  const from = Math.max(0, keyPlace(top, wide).left + wide - width);
  const to = Math.min(keyPlace(Math.min(low, 55), wide).left, keyPlace(low, wide).left);
  const slide = Math.max(from, to);
  const still = useReducedMotion();
  const placed = useRef(false);
  useEffect(() => {
    if (room === 0) return;
    strip.current?.scrollTo({ x: slide, animated: placed.current && !still });
    placed.current = true;
  }, [slide, room, still]);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.icon}>
          <X size={26} strokeWidth={2.2} color={colors.ivory} />
        </Pressable>
        <Text role="heading" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.title}>
          {part.name}
        </Text>
        <Pressable
          role="switch"
          aria-checked={repeat}
          aria-label="Repeat this part"
          onPress={onRepeat}
          style={[styles.icon, repeat && styles.iconOn]}
        >
          <Repeat size={23} strokeWidth={2.2} color={repeat ? colors.ink : colors.ivory} />
        </Pressable>
      </View>
      <View style={styles.tools}>
        <Pressable role="button" onPress={player.show} style={styles.tool}>
          <Text maxFontSizeMultiplier={1.1} style={styles.toolWord}>
            {player.showing ? "Let me play" : "Show me"}
          </Text>
        </Pressable>
        <View role="radiogroup" aria-label="Speed" style={styles.speeds}>
          {(["slow", "full"] as const).map((one) => (
            <Pressable
              key={one}
              role="radio"
              aria-checked={one === speed}
              onPress={() => onSpeed(one)}
              style={[styles.speed, one === speed && { backgroundColor: colors.ivory }]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.toolWord, one === speed && { color: colors.ink }]}
              >
                {one === "slow" ? "Slow" : "Full speed"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.stage} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
        {room > 0 && (
          <ScrollView
            ref={strip}
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: slide, y: 0 }}
          >
            <View>
              <Fall
                part={part}
                beat={player.beat}
                pace={60_000 / SPEEDS[speed]}
                wide={wide}
                high={room - high}
              />
              <Keyboard
                wide={wide}
                high={high}
                next={player.next}
                down={player.down}
                onDown={player.press}
                onUp={player.release}
              />
            </View>
          </ScrollView>
        )}
        {player.over && (
          <View style={[styles.over, { height: room - high }]}>
            <Text aria-live="polite" maxFontSizeMultiplier={1} style={styles.result}>
              {player.slips === 0
                ? "No slips. It sits."
                : `${player.slips} ${player.slips === 1 ? "slip" : "slips"}. Once more?`}
            </Text>
            {repeat ? (
              <Text maxFontSizeMultiplier={1.2} style={styles.round}>
                {`Round ${player.round + 1} starts`}
              </Text>
            ) : (
              <View style={styles.choices}>
                <Button word="Again" quiet={player.slips === 0} onPress={player.again} />
                <Button
                  word={onNext ? "Next part" : `All of ${pieceOf(place).name}`}
                  quiet={player.slips > 0}
                  onPress={onNext ?? onClose}
                />
              </View>
            )}
          </View>
        )}
      </View>
      <View style={{ height: Math.max(insets.bottom, 10), backgroundColor: colors.deep }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  bar: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10 },
  icon: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  iconOn: { backgroundColor: colors.ivory },
  title: { ...tight, flex: 1, fontFamily: fonts.big, fontSize: 30, color: colors.ivory },
  tools: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  tool: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.dusk,
  },
  toolWord: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.ivory },
  speeds: { flexDirection: "row", borderRadius: 8, backgroundColor: colors.dusk },
  speed: { minHeight: 46, justifyContent: "center", paddingHorizontal: 13, borderRadius: 8 },
  stage: { flex: 1, borderTopWidth: 1, borderColor: colors.dusk },
  over: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    justifyContent: "center",
    gap: 18,
    paddingHorizontal: 20,
    backgroundColor: colors.night,
  },
  result: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 54,
    lineHeight: 56,
    letterSpacing: -0.5,
    color: colors.ivory,
  },
  round: { ...tight, fontFamily: fonts.strong, fontSize: 22, color: colors.ivory },
  choices: { flexDirection: "row", gap: 10 },
});
