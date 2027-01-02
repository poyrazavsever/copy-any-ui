import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { type Seats, TABLES, type TableId } from "./data";
import type { Geometry } from "./geometry";
import { colors, fonts, tight } from "./theme";

type TabsProps = {
  at: Geometry;
  seats: Seats;
  open: TableId;
  over: SharedValue<number>;
  onOpen: (table: TableId) => void;
};

/** Every table is called after its flower. A name dropped on one gets the first free chair. */
export function TableTabs({ at, seats, open, over, onOpen }: TabsProps) {
  const size = at.tabs < 80 ? 34 : 48;
  return (
    <View role="tablist" style={[styles.tabs, { height: at.tabs }]}>
      {TABLES.map(({ id, name, picture, shape }, index) => {
        const taken = seats[id].filter(Boolean).length;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={id === open}
            aria-label={`${name}, ${taken} of 8 chairs taken`}
            onPress={() => onOpen(id)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Grow on={10 + index} over={over}>
              <Image
                source={picture}
                alt=""
                contentFit="contain"
                style={{ width: size * shape, height: size }}
              />
            </Grow>
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.tabWord,
                at.tab < 120 && { fontSize: 13 },
                id === open && styles.tabOpen,
              ]}
            >
              {name} {taken}/8
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Swells while a name is held over it. */
function Grow(props: { on: number; over: SharedValue<number>; children: React.ReactNode }) {
  const { on, over, children } = props;
  const grow = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(over.get() === on ? 1.3 : 1, { duration: 140 }) }],
  }));
  return <Animated.View style={grow}>{children}</Animated.View>;
}

type TableProps = {
  at: Geometry;
  table: TableId;
  chairs: (string | null)[];
  turned: boolean;
  over: SharedValue<number>;
  onChair: (chair: number) => void;
};

/** The cloth, its flower and the chairs; the names lie on top of them. */
export function RoundTable({ at, table, chairs, turned, over, onChair }: TableProps) {
  const cloth = at.ring - at.seat / 2 - 6;
  const halo = at.seat + 14;
  const landing = useAnimatedStyle(() => {
    const chair = at.chairs[over.get()];
    return {
      opacity: withTiming(chair ? 1 : 0, { duration: 120 }),
      transform: [
        { translateX: (chair?.x ?? at.middle.x) - halo / 2 },
        { translateY: (chair?.y ?? at.middle.y) - halo / 2 },
      ],
    };
  });
  // A little smaller than a name, so nothing shows around it.
  const size = at.seat - 4;
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <>
      <View
        style={[
          styles.cloth,
          {
            left: at.middle.x - cloth,
            top: at.middle.y - cloth,
            width: cloth * 2,
            height: cloth * 2,
            borderRadius: cloth,
          },
        ]}
      >
        <Flower key={table} table={table} size={cloth * 1.3} turned={turned} />
      </View>
      <Animated.View
        aria-hidden
        style={[styles.halo, { width: halo, height: halo, borderRadius: halo / 2 }, landing]}
      />
      {at.chairs.map((chair, index) => (
        <Pressable
          key={`${chair.x} ${chair.y}`}
          role="button"
          aria-label={`Free chair ${index + 1}`}
          aria-hidden={chairs[index] !== null}
          disabled={chairs[index] !== null}
          onPress={() => onChair(index)}
          style={[styles.chair, round, { left: chair.x - size / 2, top: chair.y - size / 2 }]}
        />
      ))}
    </>
  );
}

/** The flower turns into place when you come to another table. */
function Flower({ table, size, turned }: { table: TableId; size: number; turned: boolean }) {
  const still = useReducedMotion();
  const open = useSharedValue(turned && !still ? 0 : 1);
  useEffect(() => {
    open.set(still ? 1 : withSpring(1, { stiffness: 110, damping: 15, mass: 1 }));
  }, [still, open]);
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(1 - open.get()) * -70}deg` }, { scale: 0.5 + open.get() * 0.5 }],
  }));
  const flower = TABLES.find(({ id }) => id === table);
  return (
    <Animated.View style={turn}>
      <Image
        source={flower?.picture}
        alt=""
        contentFit="contain"
        style={{ width: size, height: size }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row" },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 5 },
  tabWord: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  tabOpen: { fontFamily: fonts.strong, color: colors.poppy },
  cloth: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cloth,
  },
  halo: { position: "absolute", left: 0, top: 0, backgroundColor: colors.edge },
  chair: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: colors.edge,
    backgroundColor: colors.lilac,
  },
});
