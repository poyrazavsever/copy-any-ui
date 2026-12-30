import { type ComponentRef, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Art, GROUND } from "./art";
import { ALBUMS, type Album } from "./data";
import { PLAYER_ROOM } from "./mini-player";
import { colors, fonts, tight } from "./theme";

const SIDE = 16;
const GAP = 14;

type Card = ComponentRef<typeof View> | null;
type Props = {
  /** An album lies on top: nothing here can be reached. */
  covered: boolean;
  /** The sleeve that is away on its own page. */
  away?: string;
  playing: string;
  kept: string[];
  onOpen: (id: string, card: Card) => void;
};

/** All albums in two columns of uneven height. */
export function Hub({ covered, away, playing, kept, onOpen }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [only, setOnly] = useState(false);
  const column = (width - SIDE * 2 - GAP) / 2;
  const list = only
    ? ALBUMS.filter((album) => kept.some((id) => id.startsWith(`${album.id}/`)))
    : ALBUMS;

  return (
    <View
      aria-hidden={covered}
      importantForAccessibility={covered ? "no-hide-descendants" : "auto"}
      accessibilityElementsHidden={covered}
      style={StyleSheet.absoluteFill}
    >
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + PLAYER_ROOM + 24,
        }}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, { fontSize: Math.min(42, width * 0.104) }]}
        >
          Every record has a story
        </Text>
        <View role="tablist" style={styles.tabs}>
          {[false, true].map((mine) => (
            <Pressable
              key={String(mine)}
              role="tab"
              aria-selected={only === mine}
              tabIndex={covered ? -1 : 0}
              onPress={() => setOnly(mine)}
              style={[styles.tab, only === mine && styles.tabOn]}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.tabText, only === mine && { color: colors.ink }]}
              >
                {mine ? "With kept songs" : "All records"}
              </Text>
            </Pressable>
          ))}
        </View>

        {list.length === 0 && (
          <Text maxFontSizeMultiplier={1.4} style={styles.empty}>
            Nothing kept yet. Open a record and keep a song you like.
          </Text>
        )}
        <View style={styles.columns}>
          {[0, 1].map((side) => (
            <View key={side} style={{ width: column, gap: 24 }}>
              {list
                .filter((_, i) => i % 2 === side)
                .map((album) => (
                  <Sleeve
                    key={album.id}
                    album={album}
                    width={column}
                    on={album.id === playing}
                    covered={covered}
                    away={album.id === away}
                    onOpen={onOpen}
                  />
                ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

type SleeveProps = {
  album: Album;
  width: number;
  on: boolean;
  covered: boolean;
  away: boolean;
  onOpen: Props["onOpen"];
};

function Sleeve({ album, width, on, covered, away, onOpen }: SleeveProps) {
  const card = useRef<ComponentRef<typeof View>>(null);
  return (
    <Pressable
      role="button"
      aria-label={`${album.title} by ${album.band}`}
      tabIndex={covered ? -1 : 0}
      onPress={() => onOpen(album.id, card.current)}
      style={({ pressed }) => [styles.sleeve, pressed && { opacity: 0.75 }]}
    >
      <View
        ref={card}
        collapsable={false}
        style={[
          styles.card,
          { height: width * album.tall, backgroundColor: GROUND[album.art] },
          away && { opacity: 0 },
        ]}
      >
        <Art name={album.art} />
      </View>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.3} style={[styles.name, on && { color: colors.lilac }]}>
          {album.title}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.band}>
          {album.band}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -1.4,
    paddingHorizontal: SIDE + 4,
    maxWidth: 380,
    color: colors.paper,
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: SIDE,
    paddingTop: 18,
    paddingBottom: 20,
  },
  tab: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: colors.inkSoft,
  },
  tabOn: { backgroundColor: colors.pistachio },
  tabText: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.paper },
  empty: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    paddingHorizontal: SIDE + 4,
    color: colors.onInkMuted,
  },
  columns: { flexDirection: "row", gap: GAP, paddingHorizontal: SIDE },
  sleeve: { gap: 10 },
  card: { borderRadius: 24, overflow: "hidden" },
  words: { gap: 3, paddingHorizontal: 4 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.paper },
  band: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.onInkMuted },
});
