import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PHOTOS, type PhotoId, type Spread } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { spread: Spread; line: string; onLine: (line: string) => void };

const EDGE = 20;

/** One page: two photos the way you would stick them in, and a line you can write over. */
export function SpreadPage({ spread, line, onLine }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [writing, setWriting] = useState(false);
  const room = width - EDGE * 2;
  const [first, second, ...rest] = spread.photos;

  const words = (
    <TextInput
      aria-label="Your line for this page"
      value={line}
      onChangeText={onLine}
      onFocus={() => setWriting(true)}
      onBlur={() => setWriting(false)}
      multiline
      maxLength={90}
      placeholder="Write a line"
      placeholderTextColor={colors.muted}
      maxFontSizeMultiplier={1.3}
      style={[
        styles.line,
        spread.layout === "stack" && styles.beside,
        writing && { borderColor: colors.ink },
      ]}
    />
  );

  return (
    <ScrollView
      style={{ width }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {spread.title}
        </Text>
        <Text style={styles.when}>{spread.when}</Text>
      </View>

      {spread.layout === "stack" ? (
        <>
          <Print id={first} width={width} />
          <View style={styles.below}>
            {words}
            <Print id={second} width={room * 0.56} />
          </View>
        </>
      ) : (
        <View style={styles.side}>
          <Print id={first} width={room * 0.58} />
          <View style={styles.lower}>
            <Print id={second} width={width - EDGE - room * 0.58 - 12} />
          </View>
        </View>
      )}

      {spread.layout === "side" && words}
      {rest.length > 0 && (
        <View style={styles.rest}>
          {rest.map((id) => (
            <Print key={id} id={id} width={(width - 3 * (rest.length - 1)) / rest.length} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function Print({ id, width }: { id: PhotoId; width: number }) {
  const photo = PHOTOS[id];
  return (
    <Image
      source={photo.source}
      alt={photo.what}
      contentFit="cover"
      style={{ width, height: width / photo.ratio, backgroundColor: colors.soft }}
    />
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: EDGE, paddingTop: 6, paddingBottom: 20 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1,
    color: colors.ink,
  },
  when: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  below: { flexDirection: "row", gap: 16, paddingTop: 12, paddingHorizontal: EDGE },
  // Next to a photo the line is a narrow column.
  beside: {
    flex: 1,
    marginTop: 0,
    marginHorizontal: 0,
    paddingTop: 0,
    fontSize: 18,
    lineHeight: 25,
  },
  rest: { flexDirection: "row", gap: 3, marginTop: 16 },
  side: { flexDirection: "row", gap: 12, paddingLeft: EDGE },
  lower: { paddingTop: 72 },
  line: {
    ...tight,
    marginTop: 16,
    marginHorizontal: EDGE,
    minHeight: 72,
    paddingVertical: 8,
    borderBottomWidth: 1.5,
    borderColor: colors.page,
    fontFamily: fonts.body,
    fontSize: 24,
    lineHeight: 32,
    textAlignVertical: "top",
    color: colors.ink,
  },
});
