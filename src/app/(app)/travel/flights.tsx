import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { ArrowLeftRight, Plane, ShieldCheck } from "lucide-react-native";
import { DateField, Stepper } from "@/components/travel";
import {
  AIRPORTS, POPULAR_INTL, POPULAR_LOCAL, addDays, airport, airportLabel, flightUrl, isoDate, parseIso, prettyDate,
  type TripScope, type TripType,
} from "@/lib/travel";
import { Button, Card, Chips, Notice, Screen, Section, Segmented, Select, Text, colors, fonts, radius } from "@/ui";

export default function Flights() {
  const today = isoDate(new Date());
  const [scope, setScope] = useState<TripScope>("local");
  const [trip, setTrip] = useState<TripType>("oneway");
  const [from, setFrom] = useState("LOS");
  const [to, setTo] = useState("ABV");
  const [depart, setDepart] = useState(isoDate(addDays(new Date(), 7)));
  const [ret, setRet] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);

  const options = useMemo(() => AIRPORTS.filter((a) => scope === "international" || a.local).map((a) => ({
    value: a.code, label: airportLabel(a), hint: `${a.name}${a.local ? "" : ` · ${a.country}`}`,
  })), [scope]);

  function changeScope(s: TripScope) {
    setScope(s); setError("");
    if (s === "local") { setFrom("LOS"); setTo("ABV"); } else { setFrom("LOS"); setTo("LHR"); }
  }
  function changeDepart(v: string) {
    setDepart(v);
    if (ret && parseIso(ret) < parseIso(v)) setRet("");
  }
  function swap() { setFrom(to); setTo(from); }

  async function search() {
    setError("");
    const a = airport(from), b = airport(to);
    if (!a || !b) return setError("Choose where you are flying from and to.");
    if (a.code === b.code) return setError("Departure and destination must be different.");
    if (scope === "local" && (!a.local || !b.local)) return setError("Local flights are within Nigeria — switch to International for this route.");
    if (scope === "international" && a.local && b.local) return setError("Both airports are in Nigeria — switch to Local flights.");
    if (!depart) return setError("Choose your departure date.");
    if (trip === "return" && !ret) return setError("Choose your return date.");
    if (infants > adults) return setError("Each infant must travel with an adult.");
    setOpening(true);
    try {
      await WebBrowser.openBrowserAsync(flightUrl({ from, to, depart, ret: trip === "return" ? ret : undefined, adults, children, infants }),
        { toolbarColor: colors.brand900, controlsColor: colors.white });
    } finally { setOpening(false); }
  }

  const popular = scope === "local" ? POPULAR_LOCAL : POPULAR_INTL;
  const travellers = adults + children + infants;

  return (
    <Screen back title="Book flights" subtitle="Local and international flights at the best fares.">
      <Card style={{ gap: 16 }}>
        <Segmented value={scope} onChange={changeScope} options={[{ value: "local", label: "Local (Nigeria)" }, { value: "international", label: "International" }]} />
        <Chips scroll={false} value={trip} onChange={setTrip} options={[{ value: "oneway", label: "One way" }, { value: "return", label: "Round trip" }]} />
        <View style={{ gap: 10 }}>
          <Select label="From" value={from} options={options} onChange={setFrom} placeholder="Departure city or airport" />
          <View style={{ alignItems: "center", marginVertical: -6 }}>
            <Pressable onPress={swap} hitSlop={8} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brand50, borderWidth: 1, borderColor: colors.brand100, alignItems: "center", justifyContent: "center", transform: [{ rotate: "90deg" }] }} accessibilityLabel="Swap departure and destination">
              <ArrowLeftRight size={16} color={colors.brand600} />
            </Pressable>
          </View>
          <Select label="To" value={to} options={options} onChange={setTo} placeholder="Destination city or airport" />
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <DateField label="Departure" value={depart} onChange={changeDepart} min={today} />
          {trip === "return" ? <DateField label="Return" value={ret} onChange={setRet} min={depart || today} /> : null}
        </View>
        <View>
          <Text variant="label">Passengers</Text>
          <Stepper label="Adults" hint="12 years and above" value={adults} min={1} max={9} onChange={setAdults} />
          <Stepper label="Children" hint="2 – 11 years" value={children} min={0} max={8} onChange={setChildren} />
          <Stepper label="Infants" hint="Under 2 years, on lap" value={infants} min={0} max={adults} onChange={setInfants} />
        </View>
        {error ? <Notice kind="error">{error}</Notice> : null}
        <View style={{ padding: 12, borderRadius: radius.md, backgroundColor: colors.mist, gap: 2 }}>
          <Text variant="bodyStrong" style={{ fontSize: 14 }}>{airport(from)?.city ?? "—"} → {airport(to)?.city ?? "—"}</Text>
          <Text variant="caption">
            {depart ? prettyDate(depart) : "Pick a date"}{trip === "return" && ret ? ` – ${prettyDate(ret)}` : ""} · {travellers} traveller{travellers > 1 ? "s" : ""}
          </Text>
        </View>
        <Button title="Search flights" icon={<Plane size={18} color={colors.white} />} onPress={search} loading={opening} />
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
          <ShieldCheck size={15} color={colors.success} style={{ marginTop: 2 }} />
          <Text variant="caption" style={{ flex: 1 }}>
            Fares from hundreds of airlines and agencies are compared by our travel partner Aviasales. You pay the airline or agency directly on their secure page.
          </Text>
        </View>
      </Card>

      <Section title="Popular routes">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {popular.map(([a, b]) => (
            <Pressable key={`${a}${b}`} onPress={() => { setFrom(a); setTo(b); setError(""); }}
              style={({ pressed }) => [{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }, pressed && { opacity: 0.8 }]}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.brand800 }}>{airport(a)?.city} → {airport(b)?.city}</Text>
            </Pressable>
          ))}
        </View>
      </Section>
    </Screen>
  );
}
