import {
  ProductMessageThread,
  ProductThreadMessage,
  ProductThreadParticipant,
  ThreadWithMessages,
} from "@/types";
import { Thread } from "@/types/product";
import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export class MessageService {
  // Create a new thread

  // ✅ جلب محادثة المستخدم مع منتج (باستخدام join داخلي)
  static async getUserProductThread(productId: string, userId: string) {
    const { data, error } = await supabase
      .from("product_message_threads")
      .select(
        `
        *,
        product_thread_participants!inner(user_id)
      `
      )
      .eq("product_id", productId)
      .eq("product_thread_participants.user_id", userId)
      .single();

    if (error) {
      console.error("Error getting user thread", error);
      return null;
    }

    return data;
  }

  // ✅ جلب محادثة كاملة مع ترتيب الرسائل
  static async getThreadWithMessages(
    threadId: string
  ): Promise<ThreadWithMessages | null> {
    const { data, error } = await supabase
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

    if (error) {
      console.error("Error fetching thread with messages", error);
      return null;
    }

    if (data?.messages) {
      data.messages.sort(
        (a: ProductThreadMessage, b: ProductThreadMessage) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }

    return data;
  }

  // ✅ إرسال رسالة جديدة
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
        message,
        created_at: new Date().toISOString(), // ⏱️ إضافة وقت واضح
      })
      .select()
      .single();

    if (error) {
      console.error("Error sending message", error);
      return null;
    }

    return data;
  }

  // ✅ تعليم الرسائل كمقروءة (موحدة)
  static async markAsRead({
    threadId,
    userId,
    messageId,
  }: {
    threadId?: string;
    userId?: string;
    messageId?: string;
  }): Promise<boolean> {
    const query = supabase
      .from("product_thread_messages")
      .update({ is_read: true });

    if (messageId) {
      query.eq("message_id", messageId);
    } else if (threadId && userId) {
      query.eq("thread_id", threadId).neq("sender_id", userId);
    } else {
      console.warn("Invalid parameters for markAsRead");
      return false;
    }

    const { error } = await query;
    if (error) {
      console.error("Error marking messages as read", error);
      return false;
    }

    return true;
  }

  // ✅ جلب محادثات المستخدم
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
      console.error("Error fetching user threads", error);
      return [];
    }

    return data || [];
  }

  // ✅ الاشتراك للرسائل الجديدة
  static subscribeToThreadMessages(
    threadId: string,
    callback: (message: ProductThreadMessage) => void
  ): RealtimeChannel {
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

  // ✅ إلغاء الاشتراك
  static unsubscribe(channel: RealtimeChannel) {
    supabase.removeChannel(channel);
  }

  // ✅ حذف محادثة (للمالك فقط)
  static async deleteThread(
    threadId: string,
    userId: string
  ): Promise<boolean> {
    const { data: thread, error: threadError } = await supabase
      .from("product_message_threads")
      .select("product_id")
      .eq("thread_id", threadId)
      .single();

    if (threadError || !thread) {
      console.error("Thread not found or error", threadError);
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
      console.error("Error deleting thread", error);
      return false;
    }

    return true;
  }

  // ✅ حذف رسالة (للمرسل فقط)
  static async deleteMessage(
    messageId: string,
    userId: string
  ): Promise<boolean> {
    const { data: message, error: fetchError } = await supabase
      .from("product_thread_messages")
      .select("sender_id")
      .eq("message_id", messageId)
      .single();

    if (fetchError || !message || message.sender_id !== userId) {
      console.error("Unauthorized delete attempt");
      return false;
    }

    const { error } = await supabase
      .from("product_thread_messages")
      .delete()
      .eq("message_id", messageId);

    if (error) {
      console.error("Error deleting message", error);
      return false;
    }

    return true;
  }

  // ✅ تعديل رسالة (للمرسل فقط)
  static async updateMessage(
    messageId: string,
    userId: string,
    newMessage: string
  ): Promise<ProductThreadMessage | null> {
    const { data: message, error: fetchError } = await supabase
      .from("product_thread_messages")
      .select("sender_id")
      .eq("message_id", messageId)
      .single();

    if (fetchError || !message || message.sender_id !== userId) {
      console.error("Unauthorized update attempt");
      return null;
    }

    const { data, error } = await supabase
      .from("product_thread_messages")
      .update({ message: newMessage })
      .eq("message_id", messageId)
      .select()
      .single();

    if (error) {
      console.error("Error updating message", error);
      return null;
    }

    return data;
  }

  // ✅ جلب المشاركين في المحادثة
  static async getThreadParticipants(
    threadId: string
  ): Promise<ProductThreadParticipant[]> {
    const { data, error } = await supabase
      .from("product_thread_participants")
      .select("*")
      .eq("thread_id", threadId);

    if (error) {
      console.error("Error fetching participants", error);
      return [];
    }

    return data || [];
  }

  // ✅ جلب محادثة المنتج
  static async getThreadByProductId(productId: string): Promise<Thread | null> {
    const { data, error } = await supabase
      .from("product_message_threads")
      .select("thread_id, product_id, created_at, updated_at")
      .eq("product_id", productId)
      .single();

    if (error) {
      console.error("Failed to fetch thread by product_id", error);
      return null;
    }

    return data as Thread; // تأكد من التحويل للنوع المناسب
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
}
