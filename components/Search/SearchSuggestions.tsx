import { SearchSuggestionsProps } from "@/types/searchTypess";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";

// Enhanced SearchSuggestions with instant results and better highlighting
export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  suggestions,
  onSelect,
  searchTerm = "",
  instantResults = [],
  t,
}) => {
  // Highlight matching text in suggestions
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;

    const regex = new RegExp(
      `(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    const parts = text.split(regex);

    return parts.map((part, index) => {
      const isMatch = regex.test(part);
      return (
        <Text
          key={index}
          style={{
            fontWeight: isMatch ? "bold" : "normal",
            color: isMatch ? "#0066cc" : "#333",
          }}
        >
          {part}
        </Text>
      );
    });
  };

  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 12,
        marginTop: 8,
        maxHeight: 300,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
      }}
    >
      {/* Instant Results Section */}
      {instantResults.length > 0 && (
        <>
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: "#f0f0f0",
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#666" }}>
              {t("instantResults")}
            </Text>
          </View>

          {instantResults.map((item, index) => (
            <TouchableOpacity
              key={`instant-${item.id}-${index}`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: index < instantResults.length - 1 ? 1 : 0,
                borderBottomColor: "#f5f5f5",
              }}
              onPress={() => onSelect(item.title)}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: item.images[0] }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  backgroundColor: "#f0f0f0",
                }}
                resizeMode="cover"
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={{ fontSize: 15, fontWeight: "500", color: "#333" }}
                  numberOfLines={1}
                >
                  {highlightText(item.title, searchTerm)}
                </Text>
                <Text
                  style={{ fontSize: 13, color: "#666", marginTop: 2 }}
                  numberOfLines={1}
                >
                  {item.price} {t("currency")} • {item.location}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color="#ccc" />
            </TouchableOpacity>
          ))}
        </>
      )}

      {/* Query Suggestions */}
      {suggestions.length > 0 && (
        <>
          {instantResults.length > 0 && (
            <View
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: "#f0f0f0",
                backgroundColor: "#fafafa",
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: "600", color: "#666" }}>
                {t("suggestions")}
              </Text>
            </View>
          )}

          <FlatList
            data={suggestions}
            keyExtractor={(_, index) => `suggestion-${index}`}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: index < suggestions.length - 1 ? 1 : 0,
                  borderBottomColor: "#f5f5f5",
                }}
                onPress={() => onSelect(item)}
                activeOpacity={0.7}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#f0f8ff",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Ionicons name="search" size={16} color="#0066cc" />
                </View>
                <Text style={{ flex: 1, fontSize: 16, color: "#333" }}>
                  {highlightText(item, searchTerm)}
                </Text>
                <Ionicons name="trending-up" size={14} color="#999" />
              </TouchableOpacity>
            )}
          />
        </>
      )}
    </View>
  );
};
