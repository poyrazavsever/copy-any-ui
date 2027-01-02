import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BigBox } from "./big-box";
import { type Box, MAX_KG, ROOMS, type Room } from "./data";
import { Measures } from "./measures";
import { inRoom } from "./packing";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type BoxesProps = {
  boxes: Box[];
  next: Box;
  onNext: (box: Box) => void;
  onClose: (box: Box) => void;
};

/** One open box to fill, and the closed ones of the same room under it. */
export function Boxes({ boxes, next, onNext, onClose }: BoxesProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [again, setAgain] = useState<Box | null>(null);
  const [gone, setGone] = useState<Box | null>(null);
  const still = useReducedMotion();
  const page = useRef<ScrollViewInstance>(null);
  const input = useRef<TextInputInstance>(null);

  const box = again ?? next;
  const change = (part: Partial<Box>) =>
    again ? setAgain({ ...again, ...part }) : onNext({ ...next, ...part });
  const packed = inRoom(boxes, box.room).reverse();
  const tooMuch = box.kg - MAX_KG;
  const size = { wide: width - 48, high: Math.min(Math.max(height * 0.285, 158), 270) };

  const close = () => {
    input.current?.blur();
    setGone(box);
    setAgain(null);
    onClose({ ...box, what: box.what.trim() });
  };
  const showRoom = (room: Room) => {
    setAgain(null);
    onNext({ ...next, room });
  };

  return (
    <ScrollView
      ref={page}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 28 }}
    >
      <ScrollView
        horizontal
        role="tablist"
        aria-label="Rooms"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.rooms}
      >
        {ROOMS.map((room) => (
          <Pressable
            key={room}
            role="tab"
            aria-selected={room === box.room}
            onPress={() => showRoom(room)}
            style={styles.room}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.roomWord, room === box.room && styles.roomOpen]}
            >
              {room}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.stage}>
        <BigBox
          key={`${box.no} after ${gone?.no}`}
          no={box.no}
          room={box.room}
          move={gone ? "enter" : "open"}
          {...size}
        >
          <TextInput
            ref={input}
            aria-label={`What is in box ${box.no}`}
            value={box.what}
            onChangeText={(what) => change({ what })}
            placeholder="What is in it?"
            placeholderTextColor={colors.muted}
            maxLength={40}
            maxFontSizeMultiplier={1.3}
            returnKeyType="done"
            style={styles.what}
          />
        </BigBox>
        {gone && !still && (
          <View key={gone.no} aria-hidden pointerEvents="none" style={styles.gone}>
            <BigBox no={gone.no} room={gone.room} move="leave" {...size}>
              <Text maxFontSizeMultiplier={1.3} style={[styles.what, styles.written]}>
                {gone.what}
              </Text>
            </BigBox>
          </View>
        )}
      </View>

      <View style={styles.controls}>
        <Measures kg={box.kg} size={box.size} onChange={change} />
        <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.hint}>
          {tooMuch > 0
            ? `Too heavy to lift. ${MAX_KG} kg is the most.`
            : `Write ${box.no} on two sides of the box.`}
        </Text>
        {tooMuch > 0 ? (
          <MainButton word={`Take ${tooMuch} kg out`} onPress={() => change({ kg: MAX_KG })} />
        ) : box.what.trim() ? (
          <MainButton word={`Close box ${box.no}`} onPress={close} />
        ) : (
          <MainButton word="Write what is in it" onPress={() => input.current?.focus()} />
        )}
      </View>

      <Text maxFontSizeMultiplier={1.4} style={styles.count}>
        {packed.length} closed here, {boxes.length} in all
      </Text>
      {packed.map((old) => (
        <Pressable
          key={old.no}
          role="button"
          aria-label={`Open box ${old.no} again: ${old.what}, ${old.kg} kilos`}
          onPress={() => {
            setGone(null);
            setAgain(old);
            page.current?.scrollTo({ y: 0, animated: true });
          }}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.rowNo}>
            {old.no}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.rowWhat}>
            {old.what}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.rowKg}>
            {old.kg} kg
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rooms: { paddingHorizontal: 14 },
  room: { minHeight: 48, justifyContent: "center", paddingHorizontal: 10 },
  roomWord: { ...tight, fontFamily: fonts.bold, fontSize: 24, color: "#75550B" },
  roomOpen: { color: colors.ink },
  stage: { marginTop: 8, paddingHorizontal: 24 },
  gone: { position: "absolute", left: 24, top: 0 },
  what: {
    ...tight,
    minHeight: 46,
    borderBottomWidth: 2,
    borderBottomColor: colors.ink,
    fontFamily: fonts.body,
    fontSize: 20,
    color: colors.ink,
    paddingHorizontal: 0,
    paddingVertical: 8,
  },
  written: { lineHeight: 28 },
  controls: { paddingHorizontal: 24, paddingTop: 16, gap: 12 },
  hint: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  count: {
    ...tight,
    marginTop: 28,
    marginBottom: 6,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.ink,
  },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  rowNo: { ...tight, minWidth: 36, fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  rowWhat: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  rowKg: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
});
