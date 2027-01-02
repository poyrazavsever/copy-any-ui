import { Repeat } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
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
import { AddBar } from "./add-bar";
import { Aisle } from "./aisle";
import { AISLES, type AisleId, type Item } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  list: Item[];
  onDone: (key: string, done: boolean) => void;
  onAdd: (item: Item) => void;
  onUsual: () => void;
  onTill: () => void;
};

/** The list in walking order. The aisle you are in is green; finish it and the next one turns green. */
export function ListPage({ list, onDone, onAdd, onUsual, onTill }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const scroll = useRef<ScrollViewInstance>(null);
  const tops = useRef<Partial<Record<AisleId, number>>>({});
  const [adding, setAdding] = useState(false);
  // Lines that were here when the page opened stand still; later ones drop in.
  const [first] = useState(() => list.map((one) => one.key));

  const open = list.filter((one) => !one.done);
  const here = AISLES.find((aisle) => open.some((one) => one.aisle === aisle.id))?.id;
  const title = Math.min(width * 0.145, height * 0.075, 58);

  const show = (id: AisleId) => {
    const top = tops.current[id];
    if (top !== undefined) scroll.current?.scrollTo({ y: top, animated: !still });
  };

  // A finished aisle makes way for the next one, once the last word is struck.
  const before = useRef(here);
  useEffect(() => {
    if (before.current === here) return;
    before.current = here;
    if (!here) return;
    const wait = setTimeout(() => {
      const top = tops.current[here];
      if (top !== undefined) scroll.current?.scrollTo({ y: top, animated: !still });
    }, 420);
    return () => clearTimeout(wait);
  }, [here, still]);

  const close = () => {
    setAdding(false);
    Keyboard.dismiss();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <View style={[styles.head, { paddingTop: insets.top + 10 }]}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.05 }]}
        >
          {open.length ? `${open.length} to get` : list.length ? "All in" : "New list"}
        </Text>
        <Pressable
          role="button"
          onPress={onUsual}
          style={({ pressed }) => [styles.usual, pressed && { opacity: 0.6 }]}
        >
          <Repeat size={19} strokeWidth={2.4} color={colors.spinach} />
          <Text maxFontSizeMultiplier={1.2} style={styles.usualWord}>
            Usual
          </Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scroll}
        style={styles.fill}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={close}
      >
        {!list.length && (
          <Text style={styles.empty}>Type the first thing below, or start with your usual.</Text>
        )}
        {AISLES.map((aisle) => {
          const items = list.filter((one) => one.aisle === aisle.id);
          if (!items.length) return null;
          return (
            <View
              key={aisle.id}
              onLayout={(event) => {
                tops.current[aisle.id] = event.nativeEvent.layout.y;
              }}
            >
              <Aisle
                name={aisle.name}
                items={items}
                here={aisle.id === here}
                first={first}
                onDone={onDone}
              />
            </View>
          );
        })}
      </ScrollView>

      <AddBar
        list={list}
        open={adding}
        canPay={list.some((one) => one.done)}
        onOpen={() => setAdding(true)}
        onClose={close}
        onAdd={(item) => {
          onAdd(item);
          show(item.aisle);
        }}
        onTill={onTill}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  fill: { flex: 1 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: { ...tight, flexShrink: 1, fontFamily: fonts.bold, letterSpacing: -2, color: colors.ink },
  usual: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: colors.pale,
  },
  usualWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.spinach },
  empty: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 22,
    lineHeight: 29,
    color: colors.muted,
  },
  content: { flexGrow: 1, paddingBottom: 24 },
});
