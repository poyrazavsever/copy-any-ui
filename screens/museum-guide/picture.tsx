import { ChevronLeft, Headphones } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Painting, Room } from "./data";
import { Look } from "./look";
import { Button, IconButton } from "./parts";
import { fonts, tight } from "./theme";

type Props = { room: Room; painting: Painting; onListen: () => void; onBack: () => void };

/** One painting, as large as the phone allows, with three points worth a closer look. */
export function PicturePage({ room, painting, onListen, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState<number | null>(null);
  const { paint } = room;
  const point = open === null ? undefined : painting.points[open];

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <IconButton icon={ChevronLeft} label="Back to the rooms" paint={paint} onPress={onBack} />
        <Text maxFontSizeMultiplier={1.2} style={[styles.number, { color: paint.ink }]}>
          {painting.number}
        </Text>
      </View>
      <Look
        painting={painting}
        paint={paint}
        width={width}
        height={Math.min(width / 0.78, height * 0.52)}
        open={open}
        onOpen={setOpen}
      />
      <ScrollView contentContainerStyle={styles.words}>
        {point ? (
          <Text aria-live="polite" style={[styles.remark, { color: paint.ink }]}>
            {point.text}
          </Text>
        ) : (
          <>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.2}
              style={[styles.title, height < 640 && styles.small, { color: paint.ink }]}
            >
              {painting.title}
            </Text>
            <Text style={[styles.painter, { color: paint.quiet }]}>
              {painting.painter}, {painting.year}
            </Text>
          </>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        <Button label="Listen" icon={Headphones} paint={paint} onPress={onListen} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 6,
    paddingRight: 20,
    paddingBottom: 4,
  },
  number: { ...tight, fontFamily: fonts.light, fontSize: 32, lineHeight: 40 },
  words: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { ...tight, fontFamily: fonts.light, fontSize: 34, lineHeight: 39 },
  small: { fontSize: 26, lineHeight: 31 },
  painter: { ...tight, marginTop: 8, fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  remark: { ...tight, fontFamily: fonts.body, fontSize: 20, lineHeight: 28 },
  foot: { paddingHorizontal: 20, paddingTop: 8 },
});
