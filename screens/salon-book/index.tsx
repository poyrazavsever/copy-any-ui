import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display/400Regular";
import { InstrumentSans_400Regular } from "@expo-google-fonts/instrument-sans/400Regular";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Booked } from "./booked";
import { type Booking, SAMPLE } from "./data";
import { PageTurn, usePages } from "./pages";
import { PersonPage } from "./person";
import { Salon } from "./salon";
import { colors } from "./theme";

export type Page = "salon" | "person" | "booked";

/** A price list you add to, somebody to go to at a free hour, and the appointment as a card. */
export default function SalonBook({ start = "salon" }: { start?: Page }) {
  const [ready] = useFonts({
    DMSerifDisplay_400Regular,
    InstrumentSans_400Regular,
    InstrumentSans_600SemiBold,
  });
  const { page, way, go, push, back } = usePages<Page>("salon", start);
  const [booking, setBooking] = useState(SAMPLE);
  // The appointment that stands, also while another hour is being looked for.
  const [made, setMade] = useState<Booking | undefined>(start === "booked" ? SAMPLE : undefined);
  const [saved, setSaved] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const change = (part: Partial<Booking>) => setBooking({ ...booking, ...part });
  const flip = (id: string) => {
    const { services } = booking;
    change({
      services: services.includes(id) ? services.filter((one) => one !== id) : [...services, id],
    });
  };
  const cancel = () => {
    setMade(undefined);
    setSaved(false);
    go("salon");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "salon" && (
          <Salon
            made={made}
            onMade={() => push("booked")}
            chosen={booking.services}
            onService={flip}
            onNext={() => go("person")}
          />
        )}
        {page === "person" && (
          <PersonPage
            booking={booking}
            moving={made !== undefined}
            onChange={change}
            onNext={() => {
              // A moved appointment has to go into the calendar again.
              if (made?.day !== booking.day || made.hour !== booking.hour) setSaved(false);
              setMade(booking);
              go("booked");
            }}
            onBack={back}
          />
        )}
        {page === "booked" && made && (
          <Booked
            booking={made}
            saved={saved}
            onSave={() => setSaved(!saved)}
            onMove={() => {
              setBooking(made);
              push("person");
            }}
            onCancel={cancel}
            onClose={() => go("salon")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.chalk },
});
