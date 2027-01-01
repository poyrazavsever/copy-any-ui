import { Image } from "expo-image";
import { Check, Plus, X } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DISHES, THINGS, type Thing } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  things: Thing[];
  list: string[];
  onList: (list: string[]) => void;
  onBack: () => void;
};

const nameOf = (id: string) => THINGS.find((one) => one.id === id)?.name ?? id;

export function Cook({ things, list, onList, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const plate = Math.min(width * 0.52, height * 0.212, 210);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4, paddingBottom: 8 }}
      >
        <View style={styles.head}>
          <Back onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {"Cook with\nwhat you have"}
          </Text>
        </View>
        {DISHES.map((dish) => {
          const have = dish.uses.filter((id) => things.some((one) => one.id === id && one.left));
          const missing = [
            ...dish.uses.filter((id) => !have.includes(id)).map(nameOf),
            ...dish.buy,
          ];
          const listed = missing.every((one) => list.includes(one));
          const what = missing.join(", ").toLowerCase();
          return (
            <View key={dish.id} style={[styles.dish, { minHeight: plate * 1.05 }]}>
              <Image
                source={dish.picture}
                contentFit="cover"
                alt=""
                style={[
                  styles.plate,
                  { width: plate, height: plate, right: -plate * 0.2, marginTop: -plate / 2 },
                ]}
              />
              <View style={{ width: width - plate * 0.8 - 32 }}>
                <Text maxFontSizeMultiplier={1.15} style={styles.name}>
                  {dish.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.detail}>
                  {`${dish.minutes} min`}
                  {have.length > 0 && `, ${have.map(nameOf).join(", ").toLowerCase()}`}
                </Text>
                <Pressable
                  role="button"
                  aria-label={listed ? `${what}, on the list` : `Put ${what} on the list`}
                  aria-disabled={listed}
                  disabled={listed}
                  onPress={() => onList([...new Set([...list, ...missing])])}
                  style={({ pressed }) => [styles.add, pressed && { opacity: 0.5 }]}
                >
                  {listed ? (
                    <Check size={20} strokeWidth={2.8} color={colors.green} />
                  ) : (
                    <Plus size={20} strokeWidth={2.8} color={colors.red} />
                  )}
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.addWord, listed && { color: colors.green }]}
                  >
                    {listed ? "On the list" : what}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.list, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Text maxFontSizeMultiplier={1.2} style={styles.buy}>
          {list.length ? "To buy" : "Nothing to buy"}
        </Text>
        <ScrollView
          horizontal
          style={styles.strip}
          aria-live="polite"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bought}
        >
          {list.map((one) => (
            <Pressable
              key={one}
              role="button"
              aria-label={`Take ${one} off the list`}
              onPress={() => onList(list.filter((other) => other !== one))}
              style={({ pressed }) => [styles.entry, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.entryWord}>
                {one}
              </Text>
              <X size={16} strokeWidth={2.6} color={colors.white} />
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cold },
  head: { paddingHorizontal: 20, paddingBottom: 6 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.9,
    color: colors.ink,
  },
  dish: { flexGrow: 1, overflow: "hidden", justifyContent: "center", paddingLeft: 20 },
  plate: { position: "absolute", top: "50%", borderRadius: 999 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 21, lineHeight: 26, color: colors.ink },
  detail: {
    ...tight,
    marginTop: 3,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  add: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7 },
  addWord: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 20,
    color: colors.red,
  },
  list: {
    minHeight: 96,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    paddingTop: 10,
    paddingLeft: 20,
    backgroundColor: colors.green,
  },
  buy: {
    ...tight,
    flexShrink: 0,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 44,
    color: colors.white,
  },
  strip: { flex: 1 },
  bought: { gap: 6, paddingRight: 20 },
  entry: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    backgroundColor: colors.greenDark,
    borderRadius: 8,
  },
  entryWord: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.white },
});
