import { GestureResponderEvent } from "react-native";
import { ProductDisplay } from "./product";

export type SidebarProps = {
  open?: boolean;
  onClose: () => void;
  isGuest: boolean;
};

export interface NavTopHProps {
  title: string;
  containerStyle?: any;
  logo?: boolean;
  toggleSidebar: (event: GestureResponderEvent) => void;
}

export interface Category {
  id: number;
  imageUrl: any;
  title: { ar: string; en: string; fr: string };
  category: string;
  gradient?: string[];
}

// Owner user data type for display
export interface OwnerUserData {
  fullName: string;
  profileImage: string;
  phone: string;
  isGuest?: boolean;
  id?: string;
  isLoading?: boolean;
}

// Props interface
export interface CardHomeProps {
  item: ProductDisplay;
  setPhone: (phone: string) => void;
  setModalVisible: (visible: boolean) => void;
  isOwnerProduct: boolean;
  isGuest: boolean;
  currentUserId?: string;
}

// Shape of messages used in the sidebar
export interface SidebarMessage {
  id: string;
  productId: string;
  message: string;
  time: string;
  unread: boolean;
  senderName: string;
  senderPhoto: string;
  sourceType: "product" | "chat";
  senderId: string;
}

// User presence interface
export interface UserPresence {
  userId: string;
  isOnline: boolean;
  lastSeen: string | null;
}
