import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { CalendarDays, ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react-native";
import { addDays, isoDate, parseIso, prettyDate } from "@/lib/travel";
import { Text, colors, fonts, radius } from "@/ui";

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** Date field that opens a month calendar. Pure JS, so it ships over the air. */
export function DateField({ label, value, onChange, min, placeholder = "Choose date" }: {
  label: string; value: string; onChange: (v: string) => void; min: string; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const minDate = parseIso(min);
  const maxDate = addDays(new Date(), 360);
  const start = value ? parseIso(value) : minDate;
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const cells = useMemo(() => {
    const lead = (month.getDay() + 6) % 7;
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const canPrev = month > new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const canNext = month < new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
  function show() {
    const s = value ? parseIso(value) : minDate;
    setMonth(new Date(s.getFullYear(), s.getMonth(), 1));
    setOpen(true);
  }
  return (
    <View style={{ gap: 6, flex: 1 }}>
      <Text variant="label">{label}</Text>
      <Pressable onPress={show} style={st.field} accessibilityRole="button" accessibilityLabel={label}>
        <CalendarDays size={18} color={colors.brand500} />
        <Text numberOfLines={1} style={{ flex: 1, fontSize: 14 }} color={value ? colors.ink : colors.faint}>{value ? prettyDate(value) : placeholder}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
          <View style={st.head}>
            <Text variant="h2" style={{ flex: 1 }}>{label}</Text>
            <Pressable hitSlop={12} onPress={() => setOpen(false)} accessibilityLabel="Close"><X size={24} color={colors.brand900} /></Pressable>
          </View>
          <View style={st.monthBar}>
            <Pressable disabled={!canPrev} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} hitSlop={10} style={{ opacity: canPrev ? 1 : 0.3 }} accessibilityLabel="Previous month">
              <ChevronLeft size={24} color={colors.brand800} />
            </Pressable>
            <Text variant="bodyStrong">{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</Text>
            <Pressable disabled={!canNext} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} hitSlop={10} style={{ opacity: canNext ? 1 : 0.3 }} accessibilityLabel="Next month">
              <ChevronRight size={24} color={colors.brand800} />
            </Pressable>
          </View>
          <View style={st.grid}>
            {WEEK.map((w) => <View key={w} style={st.cell}><Text variant="caption">{w}</Text></View>)}
            {cells.map((d, i) => {
              if (!d) return <View key={`b${i}`} style={st.cell} />;
              const iso = isoDate(d);
              const off = d < minDate || d > maxDate;
              const on = iso === value;
              return (
                <View key={iso} style={st.cell}>
                  <Pressable disabled={off} onPress={() => { Haptics.selectionAsync().catch(() => {}); onChange(iso); setOpen(false); }}
                    style={[st.day, on && { backgroundColor: colors.brand500 }]} accessibilityLabel={prettyDate(iso)} accessibilityState={{ selected: on, disabled: off }}>
                    <Text style={{ fontFamily: on ? fonts.semibold : fonts.medium, fontSize: 15, color: on ? colors.white : off ? colors.line : colors.ink }}>{d.getDate()}</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

/** − n + counter used for passengers. */
export function Stepper({ label, hint, value, min, max, onChange }: { label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const btn = (disabled: boolean, icon: React.ReactNode, next: number, a11y: string) => (
    <Pressable disabled={disabled} onPress={() => { Haptics.selectionAsync().catch(() => {}); onChange(next); }} style={[st.step, disabled && { opacity: 0.35 }]} accessibilityLabel={a11y}>{icon}</Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" style={{ fontSize: 14.5 }}>{label}</Text>
        <Text variant="caption">{hint}</Text>
      </View>
      {btn(value <= min, <Minus size={16} color={colors.brand700} />, value - 1, `Fewer ${label.toLowerCase()}`)}
      <Text variant="bodyStrong" style={{ minWidth: 20, textAlign: "center" }}>{value}</Text>
      {btn(value >= max, <Plus size={16} color={colors.brand700} />, value + 1, `More ${label.toLowerCase()}`)}
    </View>
  );
}

const st = StyleSheet.create({
  field: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.mist, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 8 },
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14 },
  monthBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12 },
  cell: { width: `${100 / 7}%`, alignItems: "center", paddingVertical: 4 },
  day: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.brand100, backgroundColor: colors.brand50, alignItems: "center", justifyContent: "center" },
});
