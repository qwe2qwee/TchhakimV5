// Avatar.tsx - Create this file in your components folder
import React, { useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";

interface AvatarProps {
  imageUrl?: string;
  name: string;
  size?: number;
  showLoadingIndicator?: boolean;
}

export default function Avatar({
  imageUrl,
  name,
  size = 32,
  showLoadingIndicator = false,
}: AvatarProps) {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const initials = name
    .split(" ")
    .map((n) => n.charAt(0))
    .join("")
    .toUpperCase()
    .substring(0, 2);

  const avatarStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (!imageUrl || imageError) {
    return (
      <View
        className="bg-gray-300 items-center justify-center"
        style={avatarStyle}
      >
        <Text
          className="text-gray-600 font-semibold"
          style={{ fontSize: size * 0.4 }}
        >
          {initials}
        </Text>
      </View>
    );
  }

  return (
    <View style={avatarStyle}>
      <Image
        source={{ uri: imageUrl }}
        style={avatarStyle}
        onLoadStart={() => setImageLoading(true)}
        onLoadEnd={() => setImageLoading(false)}
        onError={() => {
          setImageError(true);
          setImageLoading(false);
        }}
      />

      {imageLoading && showLoadingIndicator && (
        <View
          className="absolute inset-0 bg-gray-200 items-center justify-center"
          style={avatarStyle}
        >
          <ActivityIndicator size="small" color="#666" />
        </View>
      )}
    </View>
  );
}
