import { useRef, useState } from "react";
import { ActionSheetIOS, Alert, FlatList, Modal, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Ban, Flag, MoreVertical, Send, X } from "lucide-react-native";
import { apiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { REPORT_REASONS, useChatSafety, useConversation, useMessages, useSendMessage } from "@/lib/roles";
import { Button, Chips, Empty, Input, Loading, Notice, Screen, Text, colors, fonts, radius } from "@/ui";

/** One conversation. Polls every 4 seconds, like the web chat fallback. */
export default function Chat() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const { user } = useAuth();
  const msgs = useMessages(id);
  const send = useSendMessage(id);
  const conv = useConversation(id);
  const safety = useChatSafety(id);
  const [reporting, setReporting] = useState(false);
  const blockedByMe = !!conv.data?.blocked_by_me;
  const blocked = blockedByMe || !!conv.data?.blocked_me;
  const who = name || conv.data?.other_party || "this person";

  function confirmBlock() {
    Alert.alert(`Block ${who}?`, "Neither of you will be able to send messages in this chat. You can unblock any time.", [
      { text: "Cancel", style: "cancel" },
      { text: "Block", style: "destructive", onPress: () => safety.block.mutate(undefined, { onError: (e) => setError(apiError(e)) }) },
    ]);
  }
  function openMenu() {
    const options = [blockedByMe ? `Unblock ${who}` : `Block ${who}`, "Report this chat", "Cancel"];
    const pick = (i: number) => {
      if (i === 0) {
        if (blockedByMe) safety.unblock.mutate();
        else confirmBlock();
      }
      if (i === 1) setReporting(true);
    };
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions({ options, cancelButtonIndex: 2, destructiveButtonIndex: blockedByMe ? undefined : 0 }, pick);
    } else {
      Alert.alert("Chat options", undefined, [
        { text: options[0], onPress: () => pick(0) }, { text: options[1], onPress: () => pick(1) }, { text: "Cancel", style: "cancel" },
      ]);
    }
  }
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef<FlatList>(null);
  const data = msgs.data ?? [];

  function submit() {
    const text = body.trim();
    if (!text) return;
    setError("");
    send.mutate(text, { onSuccess: () => setBody(""), onError: (e) => setError(apiError(e, "Message not sent.")) });
  }

  return (
    <Screen back title={name || "Chat"} scroll={false} padded={false}
      right={<Pressable onPress={openMenu} hitSlop={12} accessibilityRole="button" accessibilityLabel="Block or report"><MoreVertical size={22} color={colors.brand900} /></Pressable>}
      footer={blocked ? (
        <View style={{ gap: 8 }}>
          <Notice kind="warning">{blockedByMe ? `You blocked ${who}. Unblock them to send messages.` : "You can't reply to this chat."}</Notice>
          {blockedByMe ? <Button title={`Unblock ${who}`} kind="secondary" onPress={() => safety.unblock.mutate()} loading={safety.unblock.isPending} /> : null}
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          {error ? <Notice kind="error">{error}</Notice> : null}
          <View style={s.composer}>
            <TextInput value={body} onChangeText={setBody} placeholder="Type a message" placeholderTextColor={colors.faint} multiline style={s.input} maxLength={2000} />
            <Pressable onPress={submit} disabled={!body.trim() || send.isPending} style={[s.send, (!body.trim() || send.isPending) && { opacity: 0.5 }]} accessibilityLabel="Send message">
              <Send size={18} color={colors.white} />
            </Pressable>
          </View>
        </View>
      )}>
      {reporting ? <ReportSheet who={who} onClose={() => setReporting(false)} onSubmit={(p) => safety.report.mutateAsync(p)} /> : null}
      {msgs.isLoading ? <View style={{ padding: 20 }}><Loading rows={4} /></View> : (
        <FlatList ref={listRef} data={data} keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, gap: 8, flexGrow: 1 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={<Empty title="Say hello 👋" body="Messages you send appear here." />}
          renderItem={({ item }) => {
            const mine = item.sender_email === user?.email;
            return (
              <View style={[s.bubble, mine ? s.mine : s.theirs]}>
                <Text style={{ color: mine ? colors.white : colors.ink, fontSize: 15 }}>{item.body}</Text>
                <Text style={{ color: mine ? "rgba(255,255,255,0.7)" : colors.faint, fontSize: 10.5, marginTop: 3, alignSelf: "flex-end" }}>{formatDateTime(item.created_at)}</Text>
              </View>
            );
          }} />
      )}
    </Screen>
  );
}

/** Report a chat to the JobCatch team (reviewed within 24 hours), optionally blocking too. */
function ReportSheet({ who, onClose, onSubmit }: { who: string; onClose: () => void; onSubmit: (p: { reason: string; details?: string; block: boolean }) => Promise<unknown> }) {
  const [reason, setReason] = useState<string>("harassment");
  const [details, setDetails] = useState("");
  const [block, setBlock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    setBusy(true); setError("");
    try { await onSubmit({ reason, details: details.trim(), block }); setDone(true); }
    catch (e) { setError(apiError(e, "Report not sent. Please try again.")); }
    finally { setBusy(false); }
  }
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white, padding: 20, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text variant="h2" style={{ flex: 1 }}>Report {who}</Text>
          <Pressable hitSlop={12} onPress={onClose} accessibilityLabel="Close"><X size={24} color={colors.brand900} /></Pressable>
        </View>
        {done ? (
          <>
            <Notice kind="success">Thanks — our team reviews every report within 24 hours and removes anyone who breaks our rules.{block ? ` ${who} is blocked.` : ""}</Notice>
            <Button title="Done" onPress={onClose} />
          </>
        ) : (
          <>
            <Text variant="label">What’s wrong?</Text>
            <Chips scroll={false} value={reason} onChange={setReason} options={REPORT_REASONS.map((r) => ({ value: r.value, label: r.label }))} />
            <Input label="Details (optional)" value={details} onChangeText={setDetails} multiline maxLength={2000} placeholder="Tell us what happened" />
            <Pressable onPress={() => setBlock((b) => !b)} style={{ flexDirection: "row", alignItems: "center", gap: 10 }} accessibilityRole="checkbox" accessibilityState={{ checked: block }}>
              <View style={[s.box, block && s.boxOn]}>{block ? <Ban size={14} color={colors.white} /> : null}</View>
              <Text style={{ flex: 1 }}>Also block {who}</Text>
            </Pressable>
            {error ? <Notice kind="error">{error}</Notice> : null}
            <Button title="Send report" icon={<Flag size={18} color={colors.white} />} onPress={submit} loading={busy} />
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: colors.brand200, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.danger, borderColor: colors.danger },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  input: { flex: 1, minHeight: 46, maxHeight: 120, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.mist, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.brand500, alignItems: "center", justifyContent: "center" },
  bubble: { maxWidth: "82%", paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18 },
  mine: { alignSelf: "flex-end", backgroundColor: colors.brand500, borderBottomRightRadius: 6 },
  theirs: { alignSelf: "flex-start", backgroundColor: colors.white, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: colors.line },
});
