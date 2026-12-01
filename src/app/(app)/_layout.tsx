import { View } from "react-native";
import { Stack } from "expo-router";
import { AIAssistant } from "@/components/AIAssistant";
import { GUEST_SCREENS, SignInRequired } from "@/components/Guest";
import { useAuth } from "@/lib/auth";
import { colors } from "@/ui/theme";

export default function AppLayout() {
  const { user } = useAuth();
  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
        // Guests browse the public screens; anything account-based asks them to sign in.
        screenLayout={({ route, children }) => (user || GUEST_SCREENS.has(route.name) ? children : <SignInRequired />)}
      />
      {user ? <AIAssistant /> : null}
    </View>
  );
}
