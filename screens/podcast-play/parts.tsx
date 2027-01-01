import type { LucideIcon } from "lucide-react-native";
import { Pause, Play } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Cover } from "./cover";
import { minutes, type Part, showOf } from "./data";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; solid?: boolean; onPress: () => void };

export function IconButton({ icon: Icon, label, solid, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, solid && styles.solid, pressed && { opacity: 0.6 }]}
    >
      <Icon size={25} strokeWidth={2.2} color={colors.paper} />
    </Pressable>
  );
}

type PlayProps = { playing: boolean; size: number; label?: string; onPress: () => void };

export function PlayButton({ playing, size, label, onPress }: PlayProps) {
  const Icon = playing ? Pause : Play;
  return (
    <Pressable
      role="button"
      aria-label={label ?? (playing ? "Pause" : "Play")}
      onPress={onPress}
      style={({ pressed }) => [
        styles.play,
        { width: size, height: size, borderRadius: size / 2 },
        pressed && { transform: [{ scale: 0.95 }] },
      ]}
    >
      <Icon
        size={size * 0.42}
        strokeWidth={2}
        color={colors.ink}
        fill={colors.ink}
        style={!playing && { marginLeft: size * 0.05 }}
      />
    </Pressable>
  );
}

type MiniProps = {
  part: Part;
  at: number;
  playing: boolean;
  bottom: number;
  onPlay: () => void;
  onOpen: () => void;
};

/** What is on, at the foot of every page but the player. */
export function Mini({ part, at, playing, bottom, onPlay, onOpen }: MiniProps) {
  return (
    <View style={[styles.mini, { paddingBottom: bottom + 10 }]}>
      <Pressable
        role="button"
        aria-label={`Open the player, ${part.title}`}
        onPress={onOpen}
        style={({ pressed }) => [styles.miniOpen, pressed && { opacity: 0.7 }]}
      >
        <Cover show={showOf(part.show)} size={48} radius={8} />
        <View style={styles.miniWords}>
          <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.miniTitle}>
            {part.title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.miniLeft}>
            {minutes(part.seconds - at)} min left
          </Text>
        </View>
      </Pressable>
      <PlayButton playing={playing} size={48} onPress={onPlay} />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  solid: { backgroundColor: colors.ground },
  play: { alignItems: "center", justifyContent: "center", backgroundColor: colors.yellow },
  mini: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: colors.raised,
  },
  miniOpen: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 },
  miniWords: { flex: 1, gap: 2 },
  miniTitle: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.paper,
  },
  miniLeft: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.mist },
});
