// أنواع الدردشة والرسائل (مصمم للتوسعة مستقبلاً)

export type MessageType = "text" | "image" | "video" | "audio";

export interface Chat {
  chat_id: string; // uuid
  product_id: string; // uuid
  buyer_id: string; // uuid
  seller_id: string; // uuid
  created_at: string; // ISO timestamp
}

export interface Message {
  message_id: string; // uuid
  chat_id: string; // uuid

  sender_id: string; // uuid
  content: string;
  is_read: boolean;
  sent_at: string; // ISO timestamp
  media_url: string | null;
  is_deleted: boolean | null;
  is_edited: boolean | null;
  message_type: MessageType | null;
  client_id?: string; // في Message فقط، وورثه LocalMessage
}

// رسائل الكاش (offline/local) - إضافة client_id, status, progress, إلخ
export type LocalMessage = Message & {
  client_id?: string; // في Message فقط، وورثه LocalMessage
  status?: "pending" | "sent" | "failed" | "read";
  uploadProgress?: number;
  deleted_at?: string | null;
  is_read?: boolean;
  created_at: string;
  updated_at?: string;
  is_compressed?: boolean;
  localUri?: string;
  media_url?:
    | string
    | {
        audio_url: string;
        audio_duration: number;
      };
  timestamp: string;
  attachments?: string[];
  audio_duration?: number; // ✅ تمت الإضافة هنا
  [key: string]: any;
};

export interface RealtimeMessagePayload {
  message_id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  sent_at: string; // Or `Date` if you convert it later
  media_url: string | null;
  is_deleted: boolean | null;
  is_edited: boolean | null;
  message_type: "text" | "image" | "video" | "file" | null; // Based on your `message_type_enum`
  client_id: string | null;
  deleted_at: string | null; // Or `Date` if parsed
}
