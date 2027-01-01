import { ChevronLeft, Share } from "lucide-react-native";
import { type ComponentRef, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type PhotoId, SPREADS } from "./data";
import { IconButton } from "./parts";
import { SpreadPage } from "./spread";
import { colors, fonts, tight } from "./theme";

type Props = {
  spread: number;
  lines: string[];
  onSpread: (spread: number) => void;
  onLine: (spread: number, line: string) => void;
  onShare: (photos: PhotoId[]) => void;
  onBack: () => void;
};

/** The album itself: swipe from page to page. */
export function Trip({ spread, lines, onSpread, onLine, onShare, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // Where the album is opened; after that the finger decides.
  const [first] = useState(spread);
  const book = useRef<ComponentRef<typeof ScrollView>>(null);
  const opened = useRef(false);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 6 }]}>
      <View style={styles.bar}>
        <IconButton icon={ChevronLeft} label="Back to all photos" onPress={onBack} />
        <Text aria-live="polite" style={styles.count}>
          {spread + 1} of {SPREADS.length}
        </Text>
        <IconButton
          icon={Share}
          label="Share this page"
          onPress={() => onShare([...(SPREADS[spread]?.photos ?? [])])}
        />
      </View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        ref={book}
        onContentSizeChange={() => {
          if (opened.current) return;
          opened.current = true;
          book.current?.scrollTo({ x: first * width, animated: false });
        }}
        scrollEventThrottle={32}
        onScroll={(event) => {
          if (!opened.current) return;
          const next = Math.round(event.nativeEvent.contentOffset.x / width);
          if (next !== spread && SPREADS[next]) onSpread(next);
        }}
      >
        {SPREADS.map((item, i) => (
          <SpreadPage
            key={item.photos.join()}
            spread={item}
            line={lines[i] ?? ""}
            onLine={(line) => onLine(i, line)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 5,
  },
  count: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
});
