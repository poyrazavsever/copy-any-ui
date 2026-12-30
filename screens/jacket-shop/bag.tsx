import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type BagLine, dollars, find } from "./data";
import { BackButton, IconButton, MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  lines: BagLine[];
  /** The first thing of an order that was just placed. */
  placed: BagLine | null;
  onCount: (index: number, by: number) => void;
  onPlace: () => void;
  onShop: () => void;
  onBack: () => void;
};

export function Bag({ lines, placed, onCount, onPlace, onShop, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const total = lines.reduce((sum, line) => sum + find(line.model, "").model.price * line.count, 0);
  const empty = lines.length === 0;
  const title = placed ? "Order placed" : empty ? "Nothing here yet" : "Your bag";

  return (
    <View style={[styles.page, { paddingTop: insets.top + 2 }]}>
      <View style={styles.top}>
        <BackButton onPress={onBack} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
          {title}
        </Text>
        {empty && (
          <Text style={styles.note}>
            {placed
              ? "It leaves our shelf tomorrow morning. We will write when it does."
              : "Pick a jacket and it will wait for you here."}
          </Text>
        )}

        {placed && empty && (
          <Image
            source={find(placed.model, placed.look).look.picture}
            alt=""
            contentFit="contain"
            style={styles.sent}
          />
        )}

        {lines.map((line, index) => {
          const { model, look } = find(line.model, line.look);
          return (
            <View key={line.model + line.look + line.size} style={styles.line}>
              <View style={[styles.tile, { backgroundColor: look.ground }]}>
                <Image source={look.picture} alt="" contentFit="contain" style={styles.picture} />
              </View>
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {model.name}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.detail}>
                  {`${look.color}, ${line.size}`}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.price}>
                  {dollars(model.price * line.count)}
                </Text>
                <View style={styles.stepper}>
                  <IconButton
                    label={line.count > 1 ? `One ${model.name} less` : `Remove ${model.name}`}
                    onPress={() => onCount(index, -1)}
                  >
                    <Minus size={20} color={colors.ink} />
                  </IconButton>
                  <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
                    {line.count}
                  </Text>
                  <IconButton label={`One ${model.name} more`} onPress={() => onCount(index, 1)}>
                    <Plus size={20} color={colors.ink} />
                  </IconButton>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        {!empty && (
          <View style={styles.sum}>
            <Text maxFontSizeMultiplier={1.3} style={styles.shipping}>
              Shipping is free
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.total}>
              {dollars(total)}
            </Text>
          </View>
        )}
        <MainButton
          label={empty ? "Back to the shop" : "Place order"}
          onPress={empty ? onShop : onPlace}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.snow },
  top: { paddingHorizontal: 8 },
  scroll: { flexGrow: 1, paddingBottom: 16 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 18,
    fontFamily: fonts.heavy,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  note: {
    ...tight,
    paddingHorizontal: 20,
    maxWidth: 340,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 26,
    color: colors.muted,
  },
  sent: { flexGrow: 1, minHeight: 200, marginHorizontal: 20, marginTop: 24 },
  line: { flexDirection: "row", marginBottom: 12 },
  tile: { width: "48%", aspectRatio: 0.96, justifyContent: "center", paddingHorizontal: 8 },
  picture: { width: "100%", height: "86%" },
  words: { flex: 1, paddingLeft: 18, paddingRight: 12, justifyContent: "center" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  detail: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.muted },
  price: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  stepper: { flexDirection: "row", alignItems: "center", marginLeft: -14, marginTop: 4 },
  count: {
    ...tight,
    minWidth: 22,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.ink,
  },
  foot: { paddingHorizontal: 20, paddingTop: 12 },
  sum: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  shipping: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  total: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 28,
    letterSpacing: -0.7,
    color: colors.ink,
  },
});
