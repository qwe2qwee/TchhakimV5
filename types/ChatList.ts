export interface ChatSummary {
  chat_id: string;
  product_id?: string;
  buyer_id?: string;
  seller_id?: string;

  title?: string;

  other_user_id?: string;
  other_full_name?: string;
  other_profile_image?: string | null;
  other_last_seen?: string; // ⏱️ آخر ظهور

  last_message?: string;
  last_message_preview?: string;
  last_message_time?: string;

  unread_count: number;

  created_at?: string;
  updated_at?: string;

  [key: string]: any; // خصائص إضافية مستقبلًا
}

export interface ChatBatchUpdate {
  upsert?: (Partial<ChatSummary> & { chat_id: string })[];
  remove?: string[];
}

export interface UserInfo {
  name: string;
  image: string;
}

export interface Chat {
  chat_id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
  deleted_for_buyer?: boolean; // ممكن تكون null أو false
  deleted_for_seller?: boolean; // ممكن تكون null أو false
}

export type ChatStartResult =
  | { success: true; chatId: string }
  | { success: false; error: string };

// types/swipeable.ts
export interface SwipeableRef {
  close: () => void;
}

export interface UseChatListReturn {
  loading: boolean;
  initialLoading: boolean;
  refreshing: boolean;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  isConnected: boolean;
  retryCount: number;
  hasMore: boolean;
  chats: ChatSummary[];
  filteredChats: ChatSummary[];

  initChats: () => Promise<void>;
  fetchServerChats: (forceRefresh?: boolean) => Promise<void>;
  handleChatPress: (chat: ChatSummary) => void;
  handleDeleteChat: (chatId: string) => Promise<void>;
  loadMoreChats: () => Promise<void>;
  closeOtherSwipeables: (currentChatId: string) => void;
  handleSwipeableRef: (chatId: string, ref: SwipeableRef | null) => void;
  handleEndReached: () => void;
  handleMomentumScrollBegin: () => void;

  prevUserIdRef: React.MutableRefObject<string | null>;
  isScreenFocusedRef: React.MutableRefObject<boolean>;
}
