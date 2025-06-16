import { useProductDetailsStore } from "@/stores/useProductDetails";
import { Text, View } from "react-native";

export default function ProductDetailsPage() {
  const { currentProduct, currentOwnerUser } = useProductDetailsStore();

  // You can fetch product details using the id here

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 24 }}>Product Details</Text>
      <Text>Product ID: {currentProduct?.product_id}</Text>
      <Text>Owner: {currentOwnerUser?.fullName}</Text>
      {/* Render product details here */}
    </View>
  );
}
