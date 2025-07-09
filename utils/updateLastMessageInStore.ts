// utils/updateLastMessageInStore.ts

import { useChatListStore } from "@/stores/useChatListStore";

export const updateLastMessageInStore = (
  chat_id: string,
  content: string,
  sent_at: string
) => {
  useChatListStore.getState().setChats((prevChats) =>
    prevChats.map((chat) =>
      chat.chat_id === chat_id
        ? {
            ...chat,
            last_message: content,
            last_message_at: sent_at,
          }
        : chat
    )
  );
};
