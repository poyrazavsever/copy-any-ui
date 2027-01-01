import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ME, NOW, PAPER, PEOPLE, type Signature } from "./data";
import { Pad } from "./pad";
import { Back, Button, Written } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  sample: Signature | null;
  onKeep: (signature: Signature) => void;
  onBack: () => void;
};

const NAME = PEOPLE.find((one) => one.id === ME)?.name ?? "";

/** The last page of the paper with one line on it. Write on it with the finger. */
export function Sign({ sample, onKeep, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [signature, setSignature] = useState<Signature | null>(sample);
  // What was not drawn here, the sample or the typed name, is laid on the line as a whole.
  const [drawn, setDrawn] = useState(false);
  const title = Math.min(40, width * 0.102);
  const room = Math.max(230, Math.min(470, height - insets.top - insets.bottom - 330));

  return (
    <View style={styles.page}>
      <ScrollView
        // The page must not move under a finger that is writing.
        scrollEnabled={height < 600}
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 2 }}
      >
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
          >
            Write your name
          </Text>
          <Text maxFontSizeMultiplier={1.25} style={styles.core}>
            {PAPER.core}
          </Text>
        </View>
        <View style={[styles.paper, { height: room }]}>
          <View style={styles.line} />
          <Text maxFontSizeMultiplier={1.1} style={styles.name}>
            {`${NAME}, ${NOW}`}
          </Text>
          {signature && !drawn ? (
            <View pointerEvents="none" style={styles.typed}>
              <Written signature={signature} width={Math.min(width - 48, 330)} height={140} />
            </View>
          ) : (
            <Pad
              signature={signature}
              onSignature={(next) => {
                setDrawn(true);
                setSignature(next);
              }}
            />
          )}
        </View>
        <View style={styles.instead}>
          <Button
            look="bare"
            word={signature?.typed ? "Write by hand" : "Type it instead"}
            onPress={() => {
              setDrawn(false);
              setSignature(
                signature?.typed ? null : { strokes: [], box: [0, 0, 1, 1], typed: NAME },
              );
            }}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word="Again" look="line" off={!signature} onPress={() => setSignature(null)} />
        <View style={{ flex: 1 }}>
          <Button
            word="Keep and sign"
            off={!signature}
            onPress={() => signature && onKeep(signature)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.desk },
  side: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.paper, letterSpacing: -0.8, color: colors.ink },
  core: {
    ...tight,
    paddingTop: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  paper: { marginTop: 22, backgroundColor: colors.paper },
  line: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 76,
    height: 1.5,
    backgroundColor: colors.ink,
  },
  name: {
    ...tight,
    position: "absolute",
    left: 24,
    bottom: 40,
    fontFamily: fonts.paper,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  typed: { position: "absolute", left: 24, bottom: 70 },
  instead: { alignItems: "flex-start", paddingTop: 4, paddingHorizontal: 16 },
  foot: { flexDirection: "row", gap: 10, paddingTop: 10, paddingHorizontal: 20 },
});
