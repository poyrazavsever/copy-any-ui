import { Image } from "expo-image";
import { ArrowLeft, MessageCircle } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Person, Photo } from "./data";
import { Face, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Viewer } from "./viewer";

type Props = {
  person: Person;
  photos: Photo[];
  onChange: (part: Partial<Person>) => void;
  onWrite: () => void;
  onBack: () => void;
};

/** The person behind a chat: one large portrait, the photos you share, pin and mute. */
export function PersonPage({ person, photos, onChange, onWrite, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const portrait = Math.min(Math.max(height * 0.46, width * 0.98), width * 1.1);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
        <Face person={person} size={portrait} style={{ height: portrait }} />
        <View style={styles.head}>
          <View style={styles.names}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
              {person.name}
            </Text>
            <Text style={styles.about}>{person.about}</Text>
          </View>
          <IconButton
            icon={MessageCircle}
            label={`Write to ${person.name}`}
            onPress={onWrite}
            ground={colors.tangerine}
          />
        </View>

        {photos.length > 0 && (
          <View style={styles.photos}>
            {photos.map((one) => (
              <Pressable
                key={one.about}
                role="button"
                aria-label={`Open photo: ${one.about}`}
                onPress={() => setPhoto(one)}
                style={({ pressed }) => [styles.photo, pressed && { opacity: 0.8 }]}
              >
                <Image source={one.source} alt="" contentFit="cover" style={styles.fill} />
              </Pressable>
            ))}
          </View>
        )}

        <Toggle
          label="Keep on top"
          on={person.pinned}
          onPress={() => onChange({ pinned: !person.pinned })}
        />
        <Toggle label="Mute" on={person.muted} onPress={() => onChange({ muted: !person.muted })} />
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 4 }]}>
        <IconButton icon={ArrowLeft} label="Back" onPress={onBack} ground={colors.paper} />
      </View>
      {photo && <Viewer photo={photo} onClose={() => setPhoto(null)} />}
    </View>
  );
}

function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    at.set(still ? Number(on) : withTiming(Number(on), { duration: 160 }));
  }, [on, still, at]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * 22 }] }));

  return (
    <Pressable
      role="switch"
      aria-checked={on}
      aria-label={label}
      onPress={onPress}
      style={styles.row}
    >
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.track, on && { backgroundColor: colors.teal }]}>
        <Animated.View style={[styles.knob, knob]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  back: { position: "absolute", left: 14 },
  head: { flexDirection: "row", alignItems: "center", gap: 12, padding: 20 },
  names: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1,
    color: colors.teal,
  },
  about: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  photos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  photo: { flexGrow: 1, flexBasis: "45%", height: 124, borderRadius: 22, overflow: "hidden" },
  fill: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 58,
    paddingHorizontal: 20,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.teal },
  track: { width: 54, height: 32, padding: 3, borderRadius: 16, backgroundColor: "#8C9A9A" },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.white },
});
