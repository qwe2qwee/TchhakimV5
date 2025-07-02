export interface ProductData {
  name: string;
  description: string;
  price: string;
}

export type Language = "ar" | "en" | "fr";

export interface CreateProductData {
  mainPhoto: string;
  descriptionPhotos: string[];
  totalPhotos: number;
  hasMainPhoto: boolean;
  allPhotos: string[];
  isComplete: boolean;
  productInfo?: ProductData;
}

export interface ProductData {
  name: string;
  description: string;
  price: string;
}

export interface ValidationErrors {
  name?: string;
  description?: string;
  price?: string;
}

export interface ProductFormProps {
  language: Language;
  initialData?: Partial<ProductData>;
  onSave: (data: ProductData) => void;
  onCancel?: () => void;
  translations: any;
  saveButtonColor?: string;
  showClearButton?: boolean;
  showCancelButton?: boolean;
  disabled?: boolean;
}

// Individual FormField Component
export interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  type: "n" | "t";
  placeholder?: string;
  multiline?: boolean;
  language: Language;
  error?: string;
  required?: boolean;
  maxLength?: number;
  onFocus?: () => void;
  onBlur?: () => void;
}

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

export interface ProfileImage {
  uri: string;
  mimeType: string;
  name: string;
  size: number;
}
