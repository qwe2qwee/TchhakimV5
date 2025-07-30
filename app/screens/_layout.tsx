import { Stack } from "expo-router";

export default function StackLayout() {
  return (
    <Stack>
      <Stack.Screen name="Categories" options={{ headerShown: false }} />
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
      <Stack.Screen name="[edit]" options={{ headerShown: false }} />
      <Stack.Screen name="EditProfile" options={{ headerShown: false }} />
      <Stack.Screen name="Likes" options={{ headerShown: false }} />
      <Stack.Screen name="ChangeLang" options={{ headerShown: false }} />
      <Stack.Screen name="TermsPage" options={{ headerShown: false }} />
      <Stack.Screen name="Support" options={{ headerShown: false }} />
      <Stack.Screen name="TchackimIntroPage" options={{ headerShown: false }} />
      <Stack.Screen name="AboutTchakam" options={{ headerShown: false }} />

      <Stack.Screen
        name="CityNeighborhoodPicker"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForgotPasswordScreen"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SetNewPasswordScreen"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="VerifyResetOtpScreen"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Profile/UserProfileScreen"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Profile/FollowingScreen"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Profile/FollowersScreen"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Profile/Tests" options={{ headerShown: false }} />
    </Stack>
  );
}
