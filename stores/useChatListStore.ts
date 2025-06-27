import { ChatSummary } from "@/types/ChatList";
import { create } from "zustand";

interface ChatListState {
  chats: ChatSummary[];
  setChats: (
    chats: ChatSummary[] | ((prev: ChatSummary[]) => ChatSummary[])
  ) => void;
}

export const useChatListStore = create<ChatListState>((set) => ({
  chats: [],
  setChats: (chats) =>
    set((state) => ({
      chats: typeof chats === "function" ? chats(state.chats) : chats,
    })),
}));
