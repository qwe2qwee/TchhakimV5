import { GestureResponderEvent } from "react-native";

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
