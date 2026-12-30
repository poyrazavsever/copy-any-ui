import { Image } from "expo-image";
import { CalendarDays, Layers } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Client } from "./data";
import { colors, fonts, tight } from "./theme";

const TABS = [
  { id: "month", name: "Month", icon: CalendarDays },
  { id: "deals", name: "Deals", icon: Layers },
] as const;
export type Tab = (typeof TABS)[number]["id"];

export function TabBar({ tab, onTab }: { tab: Tab; onTab: (tab: Tab) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 8) }]}>
      {TABS.map(({ id, name, icon: Icon }) => {
        const on = id === tab;
        const color = on ? colors.lime : colors.onBlackMuted;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={on}
            onPress={() => onTab(id)}
            style={styles.tab}
          >
            <Icon size={22} strokeWidth={2} color={color} />
            <Text maxFontSizeMultiplier={1.3} style={[styles.tabWord, { color }]}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The head from the picture, a little larger than its frame so the cut edges stay outside. */
export function Face({
  client,
  ground,
  size = 52,
}: {
  client: Client;
  ground: string;
  size?: number;
}) {
  return (
    <View style={[styles.face, { width: size, height: size, backgroundColor: ground }]}>
      <Image
        alt=""
        source={client.photo}
        contentFit="cover"
        contentPosition="top"
        style={styles.photo}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", paddingTop: 6, backgroundColor: colors.black },
  tab: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  tabWord: { ...tight, fontFamily: fonts.medium, fontSize: 16 },
  face: { overflow: "hidden", borderRadius: 12 },
  photo: { position: "absolute", top: "6%", left: "-12%", width: "124%", height: "124%" },
});
