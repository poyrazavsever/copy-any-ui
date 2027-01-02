import { ChevronDown } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Code, find, RATE_DAY } from "./data";
import { type Key, Keypad } from "./keypad";
import { figure, fitSize, rate, typed } from "./money";
import { Arrive, Ground, type Page, SwapButton, Tabs } from "./parts";
import { fonts, GROUND, tight } from "./theme";

export type Side = "top" | "bottom";

type ChangeProps = {
  pair: Record<Side, Code>;
  /** The half you type in, what you typed, and both amounts. */
  side: Side;
  text: string;
  amounts: Record<Side, number>;
  onSide: (side: Side) => void;
  onKey: (key: Key) => void;
  onSwap: () => void;
  onPick: (side: Side) => void;
  onOpen: (page: Page) => void;
};

/** Two flat halves, one per currency. Type in either; the other follows. */
export function ChangePage(props: ChangeProps) {
  const { pair, side, text, amounts, onSide, onKey, onSwap, onPick, onOpen } = props;
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const below = GROUND[pair.bottom].ink;

  const half = (place: Side) => (
    <Half
      place={place}
      code={pair[place]}
      shown={side === place ? typed(text) : figure(amounts[place], pair[place])}
      typing={side === place}
      onType={() => onSide(place)}
      onPick={() => onPick(place)}
    />
  );

  return (
    <ScrollView bounces={false} contentContainerStyle={styles.page}>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <Ground color={GROUND[pair.top].ground} from="bottom" />
        {half("top")}
        <View style={styles.seam}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.rate, { color: GROUND[pair.top].ink }]}>
            {rate(pair.top, pair.bottom)}
            {"\n"}
            {`Saved rate, ${RATE_DAY}`}
          </Text>
          <View style={styles.swap}>
            <SwapButton onPress={onSwap} />
          </View>
        </View>
      </View>
      <View style={styles.bottom}>
        <Ground color={GROUND[pair.bottom].ground} from="top" />
        <View style={styles.room}>{half("bottom")}</View>
        <Keypad ink={below} height={Math.max(46, Math.min(66, height * 0.073))} onKey={onKey} />
        <Tabs open="change" ink={below} onOpen={onOpen} />
      </View>
    </ScrollView>
  );
}

type HalfProps = {
  place: Side;
  code: Code;
  shown: string;
  typing: boolean;
  onType: () => void;
  onPick: () => void;
};

function Half({ place, code, shown, typing, onType, onPick }: HalfProps) {
  const { width, height } = useWindowDimensions();
  const { ink } = GROUND[code];
  const { name } = find(code);
  const size = fitSize(shown, width - 52, Math.min(112, height * 0.122));
  return (
    <>
      {/* A new currency comes over the seam, from the half it was in. */}
      <Arrive key={code} y={place === "top" ? 130 : -130}>
        <Pressable
          role="button"
          aria-label={`${name}, choose another currency`}
          onPress={onPick}
          style={({ pressed }) => [styles.name, pressed && { opacity: 0.6 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={[styles.nameWord, { color: ink }]}>
            {name}
          </Text>
          <ChevronDown size={22} color={ink} strokeWidth={2.6} />
        </Pressable>
      </Arrive>
      <Pressable
        role="button"
        aria-label={`${shown} ${name}${typing ? ", typing here" : ""}`}
        aria-live={typing ? "off" : "polite"}
        accessibilityHint="Type in this currency"
        onPress={onType}
        style={styles.number}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1}
          style={[styles.figure, { color: ink, fontSize: size, lineHeight: size * 1.25 }]}
        >
          {shown}
        </Text>
        {typing && <View style={[styles.caret, { backgroundColor: ink, height: size * 0.74 }]} />}
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  top: { flexGrow: 1, flexBasis: 0, minHeight: 176, zIndex: 1 },
  bottom: { flexGrow: 1.9, flexBasis: 0, minHeight: 340 },
  room: { flex: 1, minHeight: 116, paddingTop: 16 },
  name: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    minHeight: 44,
    marginLeft: 20,
    paddingRight: 12,
  },
  nameWord: { ...tight, fontFamily: fonts.bold, fontSize: 22 },
  number: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 60,
    paddingHorizontal: 20,
    gap: 6,
  },
  figure: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.5 },
  caret: { width: 4 },
  seam: { minHeight: 50, paddingLeft: 20, paddingRight: 92, paddingBottom: 14 },
  rate: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20 },
  swap: { position: "absolute", right: 20, bottom: -28 },
});
