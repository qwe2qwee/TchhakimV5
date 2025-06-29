import { Link } from "expo-router";
import { Button, Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <View>
      <Text>Page Not Found</Text>
      <Link href="/" asChild>
        <Button title="Go Home" />
      </Link>
    </View>
  );
}
