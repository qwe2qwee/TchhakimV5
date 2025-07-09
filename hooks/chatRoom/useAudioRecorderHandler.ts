// screens/ChatRoom/hooks/useAudioRecorderHandler.ts
import { uploadAudioToCloudChat } from "@/lib/idriveE2Simple";
import { ChatService } from "@/lib/services/chat-service";
import { useCallback } from "react";

export function useAudioRecorderHandler(
  stopRecording: () => Promise<any>,
  chatId: string,
  userId: string,
  isComponentMounted: boolean
) {
  const stopAndSendRecording = useCallback(async () => {
    if (!isComponentMounted) return;

    try {
      const result = await stopRecording();
      if (!result?.uri || result.duration < 0.5) return;

      const audioUrl = await uploadAudioToCloudChat(result.uri);
      const clientId = `audio-${Date.now()}`;

      await ChatService.sendMessage(
        chatId,
        userId,
        "",
        "audio",
        clientId,
        audioUrl,
        result.uri,
        result.duration
      );
    } catch (error) {
      console.error("Error sending audio:", error);
    }
  }, [stopRecording, chatId, userId, isComponentMounted]);

  return {
    stopAndSendRecording,
  };
}
