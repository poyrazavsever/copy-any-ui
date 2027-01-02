import { Plus, RotateCw, Undo2 } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chessboard } from "./chessboard";
import { PLAYERS } from "./data";
import { endOf, type Game, now } from "./game";
import { Button, TABS_HEIGHT } from "./parts";
import { Figure } from "./piece";
import { inCheck, type Move, type Piece } from "./rules";
import { colors, fonts, night, tight } from "./theme";

type Props = {
  game: Game;
  canReturn: boolean;
  onMove: (move: Move) => void;
  onBack: () => void;
  onNew: () => void;
};

const nameOf = (white: boolean) => (white ? PLAYERS.white : PLAYERS.black);

/** The big line says whose turn it is, or how it ended; the small one adds what you can't see. */
function tell(game: Game): [string, string] {
  const position = now(game);
  const turn = Math.floor(game.steps.length / 2) + 1;
  const end = endOf(game);
  if (end === "mate") {
    return [`${nameOf(!position.white)} wins`, `Mate in ${Math.ceil(game.steps.length / 2)} moves`];
  }
  if (end === "stalemate") return ["Stalemate", `${nameOf(position.white)} has no move left`];
  if (end === "draw") return ["A draw", "Nobody can win this one"];
  return [
    `${nameOf(position.white)} to move`,
    inCheck(position)
      ? "Your king is in check"
      : `Move ${turn}, ${position.white ? "White" : "Black"}`,
  ];
}

/** Two people, one phone. The board runs from edge to edge, each player has a line beside it. */
export function BoardPage({ game, canReturn, onMove, onBack, onNew }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [turned, setTurned] = useState(false);
  const room = height - insets.top - insets.bottom - TABS_HEIGHT;
  const short = room < 600;
  const big = Math.min(width * 0.165, room * (short ? 0.08 : 0.09), 76);
  const beside = short ? 48 : 54;
  const size = Math.min(width, 560, Math.max(room - big * 1.06 - 28 - beside * 2, 300));
  const pieces = useMemo(() => game.start.squares.filter((one) => one !== null), [game.start]);
  const position = now(game);
  const over = endOf(game) !== null;
  const [title, note] = tell(game);
  const left = new Set(position.squares.map((piece) => piece?.id));
  const taken = (white: boolean) =>
    pieces
      .filter((piece) => piece.white === white && !left.has(piece.id))
      .sort((a, b) => "qrbnp".indexOf(a.kind) - "qrbnp".indexOf(b.kind));
  const empty = game.steps.length === 0;

  return (
    <ScrollView
      contentContainerStyle={[styles.page, { paddingTop: insets.top + (short ? 4 : 16) }]}
    >
      <View style={styles.head}>
        <View style={styles.words}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: big, lineHeight: big * 1.06 }]}
          >
            {title}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.note}>
            {note}
          </Text>
        </View>
        {!empty && !over && <Round label="New game" icon={Plus} onPress={onNew} />}
      </View>

      <View style={styles.table}>
        <View style={[styles.side, { minHeight: beside }]}>
          <Player white={turned} taken={taken(!turned)} />
          <Round label="Turn the board" icon={RotateCw} onPress={() => setTurned(!turned)} />
        </View>
        <Chessboard
          size={size}
          position={position}
          pieces={pieces}
          last={game.steps.at(-1)?.move}
          turned={turned}
          onMove={over ? undefined : onMove}
        />
        <View style={[styles.side, { minHeight: beside }]}>
          <Player white={!turned} taken={taken(turned)} />
          <View style={styles.act}>
            {over ? (
              <Button word="New game" look={night} onPress={onNew} />
            ) : (
              <Button
                word={canReturn ? "Last game" : "Take back"}
                quiet
                off={empty && !canReturn}
                look={night}
                icon={<Undo2 size={19} color={night.ink} />}
                onPress={onBack}
              />
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

/** A name and what this player has taken. */
function Player({ white, taken }: { white: boolean; taken: Piece[] }) {
  return (
    <View style={styles.player}>
      <Text maxFontSizeMultiplier={1.2} style={styles.name}>
        {nameOf(white)}
      </Text>
      <View role="img" aria-label={`has taken ${taken.length}`} style={styles.taken}>
        {taken.map((piece) => (
          <View key={piece.id} style={styles.small}>
            <Figure
              kind={piece.kind}
              white={piece.white}
              size={24}
              fill={piece.white ? colors.ivory : colors.ash}
              edge={colors.aubergine}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

type RoundProps = { label: string; icon: typeof Plus; onPress: () => void };

function Round({ label, icon: Icon, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.5 }]}
    >
      <Icon size={24} strokeWidth={1.8} color={night.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  head: { flexDirection: "row", alignItems: "flex-start", paddingLeft: 20, paddingRight: 8 },
  words: { flex: 1 },
  title: { ...tight, fontFamily: fonts.slim, letterSpacing: -0.5, color: night.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: night.soft },
  table: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  side: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
    paddingRight: 8,
  },
  player: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  name: { ...tight, fontFamily: fonts.narrow, fontSize: 23, lineHeight: 28, color: night.ink },
  // Fifteen taken pieces still fit beside the name: they stand close and may go on in a second line.
  taken: { flex: 1, flexDirection: "row", flexWrap: "wrap" },
  small: { marginRight: -9, marginVertical: -2 },
  act: { paddingRight: 12 },
  round: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
