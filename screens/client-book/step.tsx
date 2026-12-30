import { ChevronDown } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { type Client, type ClientId, euros, type STAGES, type StageId } from "./data";
import { Face } from "./parts";
import { colors, fonts, tight } from "./theme";

const ROW = 76;
const LOOKS: Record<StageId, { ground: string; text: string; muted: string; face: string }> = {
  talking: {
    ground: colors.coal,
    text: colors.onBlack,
    muted: colors.onBlackMuted,
    face: colors.stoneDeep,
  },
  offered: {
    ground: colors.stone,
    text: colors.ink,
    muted: colors.muted,
    face: colors.stoneLight,
  },
  signed: { ground: colors.lime, text: colors.ink, muted: colors.ink, face: colors.stoneLight },
};

type Props = {
  stage: (typeof STAGES)[number];
  clients: Client[];
  open: boolean;
  onToggle: () => void;
  onClient: (id: ClientId) => void;
};

/** One wide step with its sum. Tapped, it opens and shows whose deals are on it. */
export function Step({ stage, clients, open, onToggle, onClient }: Props) {
  const still = useReducedMotion();
  const look = LOOKS[stage.id];
  const full = Math.max(1, clients.length) * ROW + 10;
  const tall = useSharedValue(open ? full : 0);

  useEffect(() => {
    const to = open ? full : 0;
    const ease = Easing.bezier(0.3, 0, 0.1, 1);
    tall.set(still ? to : withTiming(to, { duration: 340, easing: ease }));
  }, [open, full, still, tall]);

  const fold = useAnimatedStyle(() => ({ height: tall.get() }));
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(tall.get() / full) * 180}deg` }],
  }));
  const sum = clients.reduce((all, client) => all + client.sum, 0);

  return (
    <View style={[styles.step, { backgroundColor: look.ground }]}>
      <Pressable
        role="button"
        aria-expanded={open}
        onPress={onToggle}
        style={({ pressed }) => [styles.head, pressed && { opacity: 0.7 }]}
      >
        <Text maxFontSizeMultiplier={1.15} style={[styles.name, { color: look.text }]}>
          {stage.name}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={[styles.sum, { color: look.text }]}>
          {euros(sum)}
        </Text>
        <Animated.View style={turn}>
          <ChevronDown size={24} strokeWidth={2} color={look.text} />
        </Animated.View>
      </Pressable>
      <Animated.View style={[styles.fold, fold]}>
        {open && clients.length === 0 && (
          <Text style={[styles.empty, { color: look.muted }]}>No deals here right now</Text>
        )}
        {open &&
          clients.map((client) => (
            <Pressable
              key={client.id}
              role="button"
              aria-label={`${client.name}, ${client.deal}, ${euros(client.sum)}`}
              onPress={() => onClient(client.id)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            >
              <Face client={client} ground={look.face} />
              <View style={styles.words}>
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  style={[styles.who, { color: look.text }]}
                >
                  {client.name}
                </Text>
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  style={[styles.deal, { color: look.muted }]}
                >
                  {client.deal}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={[styles.who, { color: look.text }]}>
                {euros(client.sum)}
              </Text>
            </Pressable>
          ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { overflow: "hidden", borderRadius: 18 },
  head: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 18,
    paddingRight: 14,
  },
  name: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 24, letterSpacing: -0.8 },
  sum: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 24,
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
  },
  fold: { overflow: "hidden" },
  empty: { ...tight, padding: 18, fontFamily: fonts.body, fontSize: 16 },
  row: {
    height: ROW,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 18,
  },
  words: { flex: 1, gap: 2 },
  who: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  deal: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20 },
});
