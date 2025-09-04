import { TrendingSearchesProps } from "@/types/searchTypess";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

// New TrendingSearches component with trending indicators
export const TrendingSearches: React.FC<TrendingSearchesProps> = ({
  searches,
  onSelect,
  t,
}) => (
  <View
    style={{
      backgroundColor: "#fff",
      borderRadius: 12,
      marginTop: 8,
      maxHeight: 250,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    }}
  >
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
        backgroundColor: "#fafafa",
      }}
    >
      <Ionicons
        name="trending-up"
        size={18}
        color="#4CAF50"
        style={{ marginRight: 8 }}
      />
      <Text style={{ fontWeight: "600", fontSize: 16, color: "#333" }}>
        {t("trendingSearches")}
      </Text>
    </View>

    <FlatList
      data={searches}
      keyExtractor={(_, index) => `trending-${index}`}
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => (
        <TouchableOpacity
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 14,
            borderBottomWidth: index < searches.length - 1 ? 1 : 0,
            borderBottomColor: "#f5f5f5",
          }}
          onPress={() => onSelect(item)}
          activeOpacity={0.7}
        >
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: "#e8f5e8",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "bold",
                color: "#4CAF50",
              }}
            >
              {index + 1}
            </Text>
          </View>

          <Text style={{ flex: 1, fontSize: 16, color: "#333" }}>{item}</Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#ff4444",
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                color: "white",
                fontWeight: "600",
              }}
            >
              HOT
            </Text>
          </View>
        </TouchableOpacity>
      )}
    />
  </View>
);
