import { create } from "zustand";

interface ChatState {
  newMessage: string;
  sendMessage: () => Promise<void>;
  setNewMessage: (text: string) => void;
  setSendMessage: (fn: () => Promise<void>) => void;
  scrollToBottom: () => void;
  setScrollFunction: (fn: () => void) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  newMessage: "",
  sendMessage: async () => {},
  scrollToBottom: () => {},
  setNewMessage: (text) => set({ newMessage: text }),
  setSendMessage: (fn) => set({ sendMessage: fn }),
  setScrollFunction: (fn) => set({ scrollToBottom: fn }),
}));
