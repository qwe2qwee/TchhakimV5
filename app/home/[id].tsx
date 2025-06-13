import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function DetailsPage() {
  const { id } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 24 }}>Details for ID: {id}</Text>
      {/* Fetch and display details for this id */}
    </View>
  );
}
