import { supabase } from "./supabase";

export interface ProductMessageThread {
  thread_id: string;
  product_id: string;
  created_at: string;
  updated_at: string;
}

export interface ProductThreadMessage {
  message_id: string;
  thread_id: string;
  sender_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ProductThreadParticipant {
  thread_id: string;
  user_id: string;
}

// Combined types for queries
export interface ThreadWithMessages extends ProductMessageThread {
  messages: ProductThreadMessage[];
  participants: ProductThreadParticipant[];
}

export interface MessageWithSender extends ProductThreadMessage {
  sender: {
    user_id: string;
    username?: string;
    avatar_url?: string;
  };
}

// Supabase functions

export class MessageService {
  // Create a new thread
  static async createThread(
    productId: string,
    userId: string,
    ownerId: string
  ): Promise<ProductMessageThread | null> {
    // First verify the product exists and user is either buyer or owner
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", productId)
      .single();

    if (productError || !product) {
      console.error("Error verifying product:", productError);
      return null;
    }

    // Verify user is either the owner or a different user (buyer)
    if (userId === product.user_id) {
      console.error("Owner cannot create thread with themselves");
      return null;
    }

    // Create thread with RLS bypass for initial creation
    const { data: thread, error: threadError } = await supabase
      .from("product_message_threads")
      .insert({ product_id: productId })
      .select()
      .single();

    if (threadError || !thread) {
      console.error("Error creating thread:", threadError);
      return null;
    }

    // Add both participants (buyer and owner)
    const participants = [
      { thread_id: thread.thread_id, user_id: userId }, // Buyer
      { thread_id: thread.thread_id, user_id: ownerId }, // Owner
    ];

    const { error: participantError } = await supabase
      .from("product_thread_participants")
      .insert(participants);

    if (participantError) {
      console.error("Error adding participants:", participantError);
      // Clean up the thread if participants couldn't be added
      await supabase
        .from("product_message_threads")
        .delete()
        .eq("thread_id", thread.thread_id);
      return null;
    }

    return thread;
  }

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

  // Get threads for a product
  static async getProductThreads(
    productId: string
  ): Promise<ProductMessageThread[]> {
    const { data, error } = await supabase
      .from("product_message_threads")
      .select("*")
      .eq("product_id", productId)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching threads:", error);
      return [];
    }

    return data || [];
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
  static async markMessagesAsRead(
    threadId: string,
    userId: string
  ): Promise<boolean> {
    const { error } = await supabase
      .from("product_thread_messages")
      .update({ is_read: true })
      .eq("thread_id", threadId)
      .neq("sender_id", userId);

    if (error) {
      console.error("Error marking messages as read:", error);
      return false;
    }

    return true;
  }

  // Add participant to thread
  static async addParticipant(
    threadId: string,
    userId: string
  ): Promise<boolean> {
    const { error } = await supabase
      .from("product_thread_participants")
      .insert({ thread_id: threadId, user_id: userId });

    if (error) {
      console.error("Error adding participant:", error);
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
