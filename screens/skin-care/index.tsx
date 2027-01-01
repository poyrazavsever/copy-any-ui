import { AlbertSans_300Light } from "@expo-google-fonts/albert-sans/300Light";
import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type Part, PRODUCTS, type ProductId, STEPS } from "./data";
import { Evening, type Spot } from "./evening";
import { PageTurn, usePages } from "./pages";
import { ProductPage } from "./product";
import { Shelf } from "./shelf";
import { colors, night } from "./theme";

export type Page = "shelf" | "product" | "evening";

const FRESH: Spot = { step: 0, left: STEPS[0]?.seconds ?? 0, running: false };
/** Only the page you open directly begins in the middle of the first step. */
const SAMPLE: Spot = { step: 0, left: 38, running: true };

/** Skin care shelf: bottles you take down when used, one bottle close up, three evening steps. */
export default function SkinCare({ start = "shelf" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_300Light, AlbertSans_400Regular, AlbertSans_500Medium });
  const { page, way, go, back } = usePages<Page>("shelf", start);
  const [products, setProducts] = useState(PRODUCTS);
  const [used, setUsed] = useState<Record<Part, ProductId[]>>({ morning: [], evening: [] });
  const [id, setId] = useState<ProductId>("cleanser");
  const [spot, setSpot] = useState(SAMPLE);
  const one = products.find((other) => other.id === id);

  const use = (part: Part, which: ProductId) => {
    const now = used[part];
    const next = now.includes(which) ? now.filter((other) => other !== which) : [...now, which];
    setUsed({ ...used, [part]: next });
  };

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: GROUND[page] }]}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "shelf" && (
            <Shelf
              products={products}
              used={used}
              onUse={use}
              onOpen={(which) => {
                setId(which);
                go("product");
              }}
              onEvening={() => {
                setSpot(FRESH);
                go("evening");
              }}
            />
          )}
          {page === "product" && one && (
            <ProductPage
              one={one}
              onChange={(next) =>
                setProducts(products.map((other) => (other.id === next.id ? next : other)))
              }
              onBack={back}
            />
          )}
          {page === "evening" && (
            <Evening
              products={products}
              from={spot}
              onDone={() => {
                setUsed({ ...used, evening: STEPS.map((step) => step.id) });
                back();
              }}
              onBack={back}
            />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const GROUND: Record<Page, string> = {
  shelf: colors.wall,
  product: colors.white,
  evening: night.floor,
};

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
