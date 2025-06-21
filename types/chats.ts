// types/chat.ts
export interface ChatSummary {
  chat_id: string;
  product_id: string;
  other_user_id: string;
  other_full_name?: string;
  other_profile_image?: string | null;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
  created_at?: string; // Added for sorting
}

export interface RealtimeMessagePayload {
  chat_id: string;
  content: string;
  sent_at: string;
}
