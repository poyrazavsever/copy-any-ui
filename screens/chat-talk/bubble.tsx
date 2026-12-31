import { Image } from "expo-image";
import { CornerUpLeft } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Message, Photo } from "./data";
import { colors, fonts, tight } from "./theme";
import { Voice } from "./voice";

const POP = { stiffness: 260, damping: 19, mass: 0.9 };
/** How far a message is pulled before letting go means "answer this". */
const PULL = 54;

type Props = {
  message: Message;
  name: string;
  close: boolean;
  menu: boolean;
  onMenu: () => void;
  onReply: () => void;
  onRemove: () => void;
  onPhoto: (photo: Photo) => void;
};

export function Bubble(props: Props) {
  const { message, name, close, menu, onMenu, onReply, onRemove, onPhoto } = props;
  const { mine, photo, seconds, text, reply } = message;
  const still = useReducedMotion();
  const born = useSharedValue(message.fresh && !still ? 0 : 1);
  const pull = useSharedValue(0);

  useEffect(() => {
    born.set(still ? 1 : withSpring(1, POP));
  }, [still, born]);

  const pan = usePanGesture({
    activeOffsetX: [-1000, 14],
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      const far = Math.max(event.translationX, 0);
      pull.set(far < PULL ? far : PULL + (far - PULL) * 0.2);
    },
    onDeactivate: () => {
      if (pull.get() >= PULL) scheduleOnRN(onReply);
      pull.set(still ? 0 : withSpring(0, POP));
    },
  });

  const body = useAnimatedStyle(() => ({
    opacity: Math.min(born.get() * 2, 1),
    transform: [
      { translateX: pull.get() },
      { translateY: (1 - born.get()) * 26 },
      { scale: 0.6 + born.get() * 0.4 },
    ],
  }));
  const arrow = useAnimatedStyle(() => ({
    opacity: pull.get() / PULL,
    transform: [{ scale: 0.6 + Math.min(pull.get() / PULL, 1) * 0.4 }],
  }));

  const words = { color: mine ? colors.paper : colors.teal };
  const quote = reply && (
    <Text numberOfLines={1} style={[styles.quote, { color: mine ? colors.sand : colors.muted }]}>
      {reply}
    </Text>
  );

  return (
    <View style={{ marginTop: close ? 4 : 14 }}>
      <Animated.View aria-hidden style={[styles.arrow, arrow]}>
        <CornerUpLeft size={22} strokeWidth={2.4} color={colors.teal} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.wrap, mine ? styles.wrapMine : styles.wrapTheirs, body]}>
          {photo ? (
            <Pressable
              role="button"
              aria-label={`Open photo: ${photo.about}`}
              onPress={() => onPhoto(photo)}
              onLongPress={onMenu}
            >
              <Image
                source={photo.source}
                alt=""
                style={[styles.photo, { aspectRatio: photo.ratio }]}
              />
            </Pressable>
          ) : seconds ? (
            <View style={[styles.bubble, styles.theirs]}>
              {quote}
              <Voice seconds={seconds} name={name} onMenu={onMenu} />
            </View>
          ) : (
            <Pressable
              role="button"
              aria-expanded={menu}
              aria-label={`${mine ? "You" : name}: ${text}`}
              accessibilityHint="Shows reply and delete"
              onPress={onMenu}
              style={[styles.bubble, mine ? styles.mine : styles.theirs]}
            >
              {quote}
              <Text style={[styles.text, words]}>{text}</Text>
            </Pressable>
          )}
        </Animated.View>
      </GestureDetector>

      {menu && (
        <View style={[styles.menu, mine && { alignSelf: "flex-end" }]}>
          <Text style={styles.time}>{message.time}</Text>
          <Choice label="Reply" onPress={onReply} />
          {mine && <Choice label="Delete" onPress={onRemove} />}
        </View>
      )}
    </View>
  );
}

function Choice({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.choice, pressed && { opacity: 0.5 }]}
    >
      <Text style={styles.choiceText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { maxWidth: "84%" },
  wrapMine: { alignSelf: "flex-end", transformOrigin: "100% 100%" },
  wrapTheirs: { alignSelf: "flex-start", transformOrigin: "0% 100%" },
  bubble: { minHeight: 44, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22 },
  mine: { backgroundColor: colors.teal, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: colors.white, borderBottomLeftRadius: 6 },
  text: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  quote: {
    ...tight,
    marginBottom: 4,
    paddingLeft: 9,
    borderLeftWidth: 3,
    borderLeftColor: colors.tangerine,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  photo: { width: 264, maxWidth: "100%", borderRadius: 22 },
  arrow: { position: "absolute", left: 6, top: 0, bottom: 0, justifyContent: "center" },
  menu: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 4 },
  time: { ...tight, marginRight: 8, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  choice: { minWidth: 56, minHeight: 44, alignItems: "center", justifyContent: "center" },
  choiceText: { ...tight, fontFamily: fonts.bold, fontSize: 15, color: colors.teal },
});
