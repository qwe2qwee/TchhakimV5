import {
  ProductMessageThread,
  ProductThreadMessage,
  ProductThreadParticipant,
  ThreadWithMessages,
} from "@/types";
import { supabase } from "./supabase";

// Supabase functions

export class MessageService {
  // Create a new thread

  // جلب محادثة المستخدم مع منتج محدد
  static async getUserProductThread(productId: string, userId: string) {
    const { data, error } = await supabase
      .from("product_message_threads")
      .select("*, product_thread_participants(*)")
      .eq("product_id", productId)
      .contains("product_thread_participants", [{ user_id: userId }])
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error getting thread", error);
      return null;
    }

    return data;
  }

  // Get thread with messages
  static async getThreadWithMessages(
    threadId: string
  ): Promise<ThreadWithMessages | null> {
    const { data: thread, error: threadError } = await supabase
      .from("product_message_threads")
      .select(
        `
        *,
        messages:product_thread_messages(*),
        participants:product_thread_participants(*)
      `
      )
      .eq("thread_id", threadId)
      .single();

    if (threadError) {
      console.error("Error fetching thread:", threadError);
      return null;
    }

    return thread;
  }

  // Send a message
  static async sendMessage(
    threadId: string,
    senderId: string,
    message: string
  ): Promise<ProductThreadMessage | null> {
    const { data, error } = await supabase
      .from("product_thread_messages")
      .insert({
        thread_id: threadId,
        sender_id: senderId,
        message: message,
      })
      .select()
      .single();

    if (error) {
      console.error("Error sending message:", error);
      return null;
    }

    return data;
  }

  // Mark messages as read
  static async markMessagesAsRead(messageId: string): Promise<boolean> {
    if (!messageId) {
      console.warn("No message ID provided to mark as read.");
      return false;
    }

    const { error } = await supabase
      .from("product_thread_messages") // <== CHECK this name
      .update({ is_read: true })
      .eq("message_id", messageId);

    if (error) {
      console.error("Failed to mark message as read", error);
      return false;
    }

    return true;
  }

  // Mark messages as read
  static async markThreadMessagesAsRead(threadId: string, userId: string) {
    if (!threadId || !userId) {
      console.warn("No thread ID provided to mark as read.");
      return false;
    }

    const { error } = await supabase
      .from("product_thread_messages")
      .update({ is_read: true })
      .eq("thread_id", threadId)
      .neq("sender_id", userId); // Only mark messages not sent by the user

    if (error) {
      console.error("Failed to mark thread messages as read:", error);
      return false;
    }

    return true;
  }

  // Get user threads
  static async getUserThreads(userId: string): Promise<ProductMessageThread[]> {
    const { data, error } = await supabase
      .from("product_message_threads")
      .select(
        `
        *,
        product_thread_participants!inner(user_id)
      `
      )
      .eq("product_thread_participants.user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching user threads:", error);
      return [];
    }

    return data || [];
  }

  // Real-time subscription for thread messages
  static subscribeToThreadMessages(
    threadId: string,
    callback: (message: ProductThreadMessage) => void
  ) {
    return supabase
      .channel(`thread-${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "product_thread_messages",
          filter: `thread_id=eq.${threadId}`,
        },
        (payload) => {
          callback(payload.new as ProductThreadMessage);
        }
      )
      .subscribe();
  }

  // Add these methods to your MessageService class

  // Delete a thread (only for product owner)
  static async deleteThread(
    threadId: string,
    userId: string
  ): Promise<boolean> {
    // First verify user is product owner
    const { data: thread, error: threadError } = await supabase
      .from("product_message_threads")
      .select("product_id")
      .eq("thread_id", threadId)
      .single();

    if (threadError || !thread) {
      console.error("Error fetching thread:", threadError);
      return false;
    }

    const { data: product, error: productError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", thread.product_id)
      .single();

    if (productError || !product || product.user_id !== userId) {
      console.error("Unauthorized thread deletion attempt");
      return false;
    }

    const { error } = await supabase
      .from("product_message_threads")
      .delete()
      .eq("thread_id", threadId);

    if (error) {
      console.error("Error deleting thread:", error);
      return false;
    }

    return true;
  }

  // Delete a message (only for sender)
  static async deleteMessage(
    messageId: string,
    userId: string
  ): Promise<boolean> {
    // First verify user is message sender
    const { data: message, error: fetchError } = await supabase
      .from("product_thread_messages")
      .select("sender_id")
      .eq("message_id", messageId)
      .single();

    if (fetchError || !message || message.sender_id !== userId) {
      console.error("Unauthorized message deletion attempt");
      return false;
    }

    const { error } = await supabase
      .from("product_thread_messages")
      .delete()
      .eq("message_id", messageId);

    if (error) {
      console.error("Error deleting message:", error);
      return false;
    }

    return true;
  }

  // Update a message (only for sender)
  static async updateMessage(
    messageId: string,
    userId: string,
    newMessage: string
  ): Promise<ProductThreadMessage | null> {
    // First verify user is message sender
    const { data: message, error: fetchError } = await supabase
      .from("product_thread_messages")
      .select("sender_id")
      .eq("message_id", messageId)
      .single();

    if (fetchError || !message || message.sender_id !== userId) {
      console.error("Unauthorized message update attempt");
      return null;
    }

    const { data, error } = await supabase
      .from("product_thread_messages")
      .update({ message: newMessage })
      .eq("message_id", messageId)
      .select()
      .single();

    if (error) {
      console.error("Error updating message:", error);
      return null;
    }

    return data;
  }

  // Get thread participants
  static async getThreadParticipants(
    threadId: string
  ): Promise<ProductThreadParticipant[]> {
    const { data, error } = await supabase
      .from("product_thread_participants")
      .select("*")
      .eq("thread_id", threadId);

    if (error) {
      console.error("Error fetching participants:", error);
      return [];
    }

    return data || [];
  }
  static async getThreadByProductId(productId: string) {
    const { data, error } = await supabase
      .from("product_message_threads")
      .select("*")
      .eq("product_id", productId)
      .single();

    if (error) {
      console.error("Failed to fetch thread by product_id", error);
      return null;
    }

    return data;
  }
}
