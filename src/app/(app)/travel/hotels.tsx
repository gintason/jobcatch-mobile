import { useState } from "react";
import { View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { BedDouble, MapPin, ShieldCheck } from "lucide-react-native";
import { HOTEL_CITIES, hotelUrl } from "@/lib/travel";
import { Button, Card, Screen, Section, Text, colors, radius } from "@/ui";

export default function Hotels() {
  const [opening, setOpening] = useState(false);
  async function open() {
    setOpening(true);
    try { await WebBrowser.openBrowserAsync(hotelUrl(), { toolbarColor: colors.brand900, controlsColor: colors.white }); }
    finally { setOpening(false); }
  }
  return (
    <Screen back title="Book hotels" subtitle="Hotels, apartments and resorts in Nigeria and worldwide.">
      <Card style={{ gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: "#f973161a", alignItems: "center", justifyContent: "center" }}>
          <BedDouble size={26} color="#ea580c" />
        </View>
        <Text variant="h2">Find a place to stay</Text>
        <Text variant="small">
          Search thousands of hotels with real guest reviews, flexible cancellation and secure payment through our travel partner Klook.
        </Text>
        <Button title="Search hotels" icon={<BedDouble size={18} color={colors.white} />} onPress={open} loading={opening} />
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
          <ShieldCheck size={15} color={colors.success} style={{ marginTop: 2 }} />
          <Text variant="caption" style={{ flex: 1 }}>You book and pay on Klook’s secure page. Your booking confirmation comes from Klook by email.</Text>
        </View>
      </Card>
      <Section title="Popular destinations">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {HOTEL_CITIES.map((c) => (
            <Card key={c} onPress={open} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.pill }}>
              <MapPin size={14} color={colors.brand500} /><Text variant="bodyStrong" style={{ fontSize: 13 }}>{c}</Text>
            </Card>
          ))}
        </View>
      </Section>
    </Screen>
  );
}
