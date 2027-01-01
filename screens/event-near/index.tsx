import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { eventOf, HELD, OPEN, type Tickets } from "./data";
import { EventPage } from "./event";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { TicketPage } from "./ticket";
import { Tonight } from "./tonight";

export type Page = "tonight" | "event" | "ticket";

/** Things to do near you: the evening as a line of hours, one event, and the ticket for it. */
export default function EventNear({ start = "tonight" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("tonight", start);
  const [tickets, setTickets] = useState<Tickets>(start === "ticket" ? HELD : {});
  const [openId, setOpenId] = useState(OPEN);

  if (!ready) return <View style={styles.screen} />;

  const event = eventOf(openId);
  const open = (id: string, to: Page) => {
    setOpenId(id);
    go(to);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "tonight" && (
          <Tonight
            tickets={tickets}
            onOpen={(id) => open(id, "event")}
            onTicket={(id) => open(id, "ticket")}
          />
        )}
        {page === "event" && (
          <EventPage
            event={event}
            held={openId in tickets}
            onTicket={() => {
              if (!(openId in tickets)) setTickets({ ...tickets, [openId]: [] });
              go("ticket");
            }}
            onBack={back}
          />
        )}
        {page === "ticket" && (
          <TicketPage
            event={event}
            guests={tickets[openId] ?? []}
            onGuests={(guests) => setTickets({ ...tickets, [openId]: guests })}
            onReturn={() => {
              const { [openId]: _, ...rest } = tickets;
              setTickets(rest);
              go("tonight");
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
