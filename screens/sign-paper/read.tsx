import { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLAUSES, PAPER } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { signed: boolean; onGo: () => void };

/** The paper itself, in large letters. Notes stick out where a long part is said in one sentence. */
export function Read({ signed, onGo }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(44, width * 0.112);
  const tops = useRef<number[]>([]);
  const [part, setPart] = useState(1);

  return (
    <View style={styles.page}>
      <ScrollView
        tabIndex={0}
        scrollEventThrottle={60}
        onScroll={({ nativeEvent }) => {
          const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
          const line = contentOffset.y + height * 0.5;
          const end = contentOffset.y + layoutMeasurement.height > contentSize.height - 30;
          setPart(end ? CLAUSES.length : Math.max(1, tops.current.filter((y) => y < line).length));
        }}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        <View style={[styles.paper, { paddingTop: insets.top + 24 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.06 }]}
          >
            {PAPER.title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.about}>
            {PAPER.about}
          </Text>
          {CLAUSES.map((clause, index) => (
            <View
              key={clause.title}
              onLayout={(event) => {
                tops.current[index] = event.nativeEvent.layout.y;
              }}
              style={styles.clause}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                {`${index + 1}. ${clause.title}`}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={styles.text}>
                {clause.text}
              </Text>
              {clause.short && (
                <View style={styles.note}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.short}>
                    {clause.short}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
        <Text maxFontSizeMultiplier={1.3} style={styles.legal}>
          The blue notes are only there to help you read. They are not legal advice; the paper
          counts.
        </Text>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Text maxFontSizeMultiplier={1.15} style={styles.part}>
          {`Part ${part} of ${CLAUSES.length}`}
        </Text>
        <Button word={signed ? "Who has signed" : "Go and sign"} onPress={onGo} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.desk },
  // The paper lies to the left; the notes stick out of it into the right margin.
  paper: { marginRight: 22, paddingBottom: 36, paddingLeft: 24, backgroundColor: colors.paper },
  title: { ...tight, fontFamily: fonts.paper, letterSpacing: -1, color: colors.ink },
  about: {
    ...tight,
    paddingTop: 10,
    fontFamily: fonts.paper,
    fontSize: 19,
    lineHeight: 26,
    color: colors.muted,
  },
  clause: { paddingTop: 30 },
  name: {
    ...tight,
    paddingBottom: 8,
    fontFamily: fonts.paperStrong,
    fontSize: 21,
    lineHeight: 28,
    color: colors.ink,
  },
  text: {
    ...tight,
    paddingRight: 24,
    fontFamily: fonts.paper,
    fontSize: 20,
    lineHeight: 30,
    color: colors.ink,
  },
  note: {
    marginTop: 18,
    marginLeft: 28,
    marginRight: -22,
    paddingVertical: 16,
    paddingLeft: 18,
    paddingRight: 22,
    backgroundColor: colors.note,
  },
  short: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 23,
    color: colors.blue,
  },
  legal: {
    ...tight,
    paddingTop: 20,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    paddingLeft: 24,
    paddingRight: 20,
    backgroundColor: colors.desk,
  },
  part: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
});
