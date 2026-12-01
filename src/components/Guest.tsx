import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { LogIn, UserPlus } from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { Button, Card, Screen, Text, colors, fonts, radius } from "@/ui";

/**
 * Guest browsing (App Store 5.1.1(v)): signed-out people can browse jobs,
 * artisans, bill prices, flights and hotels. Only things that belong to an
 * account (wallet, payments, bookings, applications, messages…) need one.
 */
/** Stack screens a guest may open (route names under src/app/(app)). */
export const GUEST_SCREENS = new Set([
  "(tabs)", "jobs/[id]", "artisans/index", "artisans/[id]", "travel/flights", "travel/hotels", "pay/[service]",
]);
/** Tabs a guest may open; the Delivery tab needs an account. */
export const GUEST_TABS = new Set(["index", "bills", "jobs", "account"]);

/** Card inviting a guest to sign in (used on Home, Pay bills and Account). */
export function GuestCard({ title = "Get the full JobCatch", body = "Create a free account to pay bills, keep a wallet, apply for jobs, book artisans and send packages." }: { title?: string; body?: string }) {
  const { requestSignIn } = useAuth();
  return (
    <LinearGradient colors={[colors.brand900, colors.brand700, colors.brand500]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ borderRadius: radius.xl, padding: 20, gap: 8 }}>
      <Text style={{ color: colors.white, fontFamily: fonts.display, fontSize: 20 }}>{title}</Text>
      <Text style={{ color: "rgba(255,255,255,0.82)", fontSize: 13.5, lineHeight: 19 }}>{body}</Text>
      <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
        <Button kind="light" size="md" title="Create account" icon={<UserPlus size={16} color={colors.brand800} />}
          onPress={() => requestSignIn("register")} style={{ flex: 1 }} />
        <Button kind="outlineLight" size="md" title="Sign in" icon={<LogIn size={16} color={colors.white} />}
          onPress={() => requestSignIn("login")} style={{ flex: 1 }} />
      </View>
    </LinearGradient>
  );
}

/** Full screen shown when a guest opens something that needs an account. */
export function SignInRequired({ back = true }: { back?: boolean }) {
  return (
    <Screen back={back} title="Sign in to continue">
      <GuestCard title="This needs a JobCatch account" body="Your wallet, payments, bookings, applications and messages are kept in your account. It's free and takes a minute." />
      <Card style={{ gap: 6 }}>
        <Text variant="bodyStrong">You can still browse without an account</Text>
        <Text variant="small">Jobs, artisans, bill prices, flights and hotels are open to everyone.</Text>
      </Card>
    </Screen>
  );
}

/** Small inline "Sign in to …" link-button for guest actions. */
export function SignInButton({ title = "Sign in to continue" }: { title?: string }) {
  const { requestSignIn } = useAuth();
  return <Button title={title} icon={<LogIn size={18} color={colors.white} />} onPress={() => requestSignIn("login")} />;
}

/** Wraps an action: guests are sent to sign in instead. */
export function useAccountAction() {
  const { user, requestSignIn } = useAuth();
  return (action: () => void) => (user ? action() : requestSignIn("login"));
}
