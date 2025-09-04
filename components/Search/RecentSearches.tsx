import { RecentSearchesProps } from "@/types/searchTypess";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

// Enhanced RecentSearches with better design and clear all option
export const RecentSearches: React.FC<RecentSearchesProps> = ({
  searches,
  onSelect,
  onDelete,
  onClear,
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
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
      }}
    >
      <Text style={{ fontWeight: "600", fontSize: 16, color: "#333" }}>
        {t("recentSearches")}
      </Text>
      {onClear && (
        <TouchableOpacity
          onPress={onClear}
          style={{
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
          activeOpacity={0.7}
        >
          <Text style={{ fontSize: 14, color: "#0066cc", fontWeight: "500" }}>
            {t("clearAll")}
          </Text>
        </TouchableOpacity>
      )}
    </View>

    <FlatList
      data={searches}
      keyExtractor={(_, index) => `recent-${index}`}
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: index < searches.length - 1 ? 1 : 0,
            borderBottomColor: "#f5f5f5",
          }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
            }}
            onPress={() => onSelect(item)}
            activeOpacity={0.7}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#fff4e6",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Ionicons name="time-outline" size={16} color="#ff9800" />
            </View>
            <Text style={{ flex: 1, fontSize: 16, color: "#333" }}>{item}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onDelete(item)}
            style={{
              padding: 8,
              marginLeft: 8,
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={18} color="#999" />
          </TouchableOpacity>
        </View>
      )}
    />
  </View>
);
