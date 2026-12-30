import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DELIVERY, find, type OrderLine, WRAP } from "./data";
import { BackButton, MainButton, Toggle } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  lines: OrderLine[];
  wrapped: boolean;
  onWrap: (on: boolean) => void;
  onCount: (index: number, by: number) => void;
  onSent: () => void;
  onShop: () => void;
  onBack: () => void;
};

/** The pieces stand together in true size; below them a plain bill. */
export function Order({ lines, wrapped, onWrap, onCount, onSent, onShop, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Kept here after the order went out, so the page can still show what is on its way.
  const [sent, setSent] = useState<OrderLine[] | null>(null);
  const goods = lines.reduce((sum, line) => sum + find(line).size.price * line.count, 0);
  const total = goods + DELIVERY + (wrapped ? WRAP : 0);
  const empty = lines.length === 0;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.band, { height: height * 0.36, paddingTop: insets.top + 44 }]}>
          <Family lines={sent ?? lines} />
        </View>

        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
          {sent ? "Thank you, it is " : empty ? "Nothing here " : "Your "}
          <Text style={{ fontFamily: fonts.italic }}>
            {sent ? "being wrapped" : empty ? "yet" : "order"}
          </Text>
        </Text>
        {empty && (
          <Text style={styles.note}>
            {sent
              ? "The potter packs on Thursdays. You get a note when the box leaves."
              : "Pick a vessel and a size, and it will stand here."}
          </Text>
        )}

        {lines.map((line, index) => {
          const { vessel, size } = find(line);
          const name = vessel.name.join(" ");
          return (
            <View key={line.vessel + line.size} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {name}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.cm}>{`${size.cm} cm`}</Text>
              </View>
              <Step
                label={line.count > 1 ? `One ${name} less` : `Remove ${name}`}
                onPress={() => onCount(index, -1)}
              >
                <Minus size={18} strokeWidth={1.6} color={colors.plum} />
              </Step>
              <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
                {line.count}
              </Text>
              <Step label={`One ${name} more`} onPress={() => onCount(index, 1)}>
                <Plus size={18} strokeWidth={1.6} color={colors.plum} />
              </Step>
              <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                {`$${size.price * line.count}`}
              </Text>
            </View>
          );
        })}

        {!empty && (
          <>
            <View style={styles.row}>
              <Text maxFontSizeMultiplier={1.3} style={[styles.name, { flex: 1 }]}>
                Wrap as a gift
              </Text>
              <Toggle label="Wrap as a gift" on={wrapped} onChange={onWrap} />
              <Text maxFontSizeMultiplier={1.2} style={styles.price}>{`$${WRAP}`}</Text>
            </View>
            <View style={[styles.row, styles.last]}>
              <Text maxFontSizeMultiplier={1.3} style={[styles.name, { flex: 1 }]}>
                Delivery
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.price}>{`$${DELIVERY}`}</Text>
            </View>
          </>
        )}
      </ScrollView>

      <View style={[styles.back, { top: insets.top + 2 }]}>
        <BackButton onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <MainButton
          label={empty ? "Back to the shelf" : `Send order, $${total}`}
          onPress={() => {
            if (empty) return onShop();
            setSent(lines);
            onSent();
          }}
        />
      </View>
    </View>
  );
}

type StepProps = { label: string; onPress: () => void; children: React.ReactNode };

function Step({ label, onPress, children }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && { opacity: 0.5 }]}
    >
      {children}
    </Pressable>
  );
}

/** Every kind once, all at the same scale, on one shelf. */
function Family({ lines }: { lines: OrderLine[] }) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const pieces = lines.map(find);
  const gap = 18;
  const px = Math.min(
    box.height / Math.max(...pieces.map((piece) => piece.size.cm), 26),
    (box.width - gap * (pieces.length - 1)) /
      pieces.reduce((sum, piece) => sum + piece.size.cm * piece.vessel.shape, 1),
  );
  return (
    <View
      aria-hidden
      onLayout={(event) => setBox(event.nativeEvent.layout)}
      style={[styles.family, { gap }]}
    >
      {box.height > 0 &&
        pieces.map(({ vessel, size }) => (
          <Image
            key={vessel.id + size.id}
            source={vessel.picture}
            alt=""
            contentFit="contain"
            style={{ height: size.cm * px, width: size.cm * px * vessel.shape }}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1, paddingBottom: 8 },
  band: { minHeight: 200, backgroundColor: colors.shelf },
  family: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    marginHorizontal: 22,
  },
  back: { position: "absolute", left: 10 },
  title: {
    ...tight,
    paddingHorizontal: 22,
    marginTop: 18,
    marginBottom: 6,
    fontFamily: fonts.light,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -0.8,
    color: colors.plum,
  },
  note: {
    ...tight,
    paddingHorizontal: 22,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 27,
    color: colors.muted,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 66,
    marginHorizontal: 22,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  last: { borderBottomWidth: 0 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 25, color: colors.plum },
  cm: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  step: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  count: {
    ...tight,
    minWidth: 18,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 19,
    color: colors.plum,
  },
  price: {
    ...tight,
    minWidth: 58,
    textAlign: "right",
    fontFamily: fonts.body,
    fontSize: 19,
    color: colors.plum,
  },
  foot: { paddingHorizontal: 22, paddingTop: 10 },
});
