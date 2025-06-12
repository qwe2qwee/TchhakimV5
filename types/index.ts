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
