// screens/ChatRoom/hooks/useMessageHandlers.ts
import { ChatService } from "@/lib/services/chat-service";
import { useCallback } from "react";
import { Alert } from "react-native";

export function useMessageHandlers(
  chatId: string,
  setMessages: React.Dispatch<React.SetStateAction<any[]>>,
  setDeletingId: React.Dispatch<React.SetStateAction<string | null>>,
  isComponentMounted: boolean
) {
  const handleDelete = useCallback(
    async (message_id: string) => {
      if (!isComponentMounted) return;
      setDeletingId(message_id);

      try {
        const success = await ChatService.deleteMessage(
          chatId,
          message_id,
          true
        );
        if (isComponentMounted) {
          success
            ? setMessages((prev) =>
                prev.map((msg) =>
                  msg.message_id === message_id
                    ? { ...msg, is_deleted: true }
                    : msg
                )
              )
            : Alert.alert("خطأ", "فشل في حذف الرسالة");
        }
      } catch (error) {
        console.error("Error deleting message:", error);
        Alert.alert("خطأ", "حدث خطأ أثناء حذف الرسالة");
      } finally {
        if (isComponentMounted) setDeletingId(null);
      }
    },
    [chatId, isComponentMounted]
  );

  const confirmDelete = useCallback(
    (message_id: string) => handleDelete(message_id),
    [handleDelete]
  );

  return {
    handleDelete,
    confirmDelete,
  };
}
