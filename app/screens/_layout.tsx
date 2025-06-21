import { Stack } from "expo-router";

export default function StackLayout() {
  return (
    <Stack>
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen name="search" options={{ headerShown: false }} />
      <Stack.Screen
        name="ProductDetailsPage"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetailsPageN"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="ChatRoom/[chatId]" options={{ headerShown: false }} />
    </Stack>
  );
}
