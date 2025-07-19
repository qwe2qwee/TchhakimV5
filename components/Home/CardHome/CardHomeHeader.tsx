import { ProductDisplay } from "@/types/product";
import React from "react";
import UserTopHome from "../UserTopHome";

type SupportedLang = "ar" | "en" | "fr";

interface CardHomeHeaderProps {
  timeAgo: string;
  city: string;
  lang: SupportedLang;
  isOwner: boolean;
  item: ProductDisplay;
  userId: string;
  onLikeToggle: (liked: boolean) => void;
  isGuest: boolean;
  userDisplayData: {
    fullName: string;
    profileImage: string | null;
    isLoading?: boolean;
  };
}

const CardHomeHeader: React.FC<CardHomeHeaderProps> = ({
  timeAgo,
  city,
  lang,
  isOwner,
  item,
  userId,
  onLikeToggle,
  isGuest,
  userDisplayData,
}) => {
  return (
    <UserTopHome
      timeAgo={timeAgo}
      city={city}
      lang={lang}
      isOwner={isOwner}
      item={item}
      userId={userId}
      onLikeToggle={onLikeToggle}
      isGuest={isGuest}
      userDisplayData={{
        fullName: userDisplayData.fullName,
        profileImage: userDisplayData.profileImage ?? undefined, // 🔁 التحويل هنا
        isLoading: userDisplayData.isLoading ?? false,
      }}
    />
  );
};

export default CardHomeHeader;
