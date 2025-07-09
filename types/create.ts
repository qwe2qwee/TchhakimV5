// 📁 types/create/

import { ProductData } from "@/types";
import { LangType } from "./authTypes";
import { ProductPayload } from "./product";

// 2. types/create/form.types.ts
export interface ProductFormData {
  name: string;
  description: string;
  price: string;
  city: string;
  category1: string;
  category2: string;
  category3: string;
}

export interface ProductFormProps {
  language: "ar" | "en" | "fr";
  translations: any;
  initialData: Partial<ProductFormData>;
  saveButtonColor: string;
  showClearButton: boolean;
  showCancelButton: boolean;
  disabled: boolean;
  onFieldChange: (fieldName: string, value: any) => void;
  onSave: (formData?: ProductData) => void;
  onCancel: () => void;
}

export interface FormValidationResult {
  isValid: boolean;
  errorMessage?: string;
  field?: keyof ProductFormData;
}

// 3. types/create/photo.types.ts
export interface PhotoData {
  uri: string;
  type: "main" | "description";
  id: string;
  uploadedAt?: Date;
}

export interface PhotoPickerProps {
  language: string;
  maxDescriptionPhotos: number;
  folderPrefix: string;
  onPhotosChange: (photos: PhotoChangeData) => void;
}

export interface PhotoChangeData {
  mainPhoto: string;
  descriptionPhotos: string[];
}

export interface PhotoSectionProps {
  lang: string;
  mainPhoto: string;
  descriptionPhotos: string[];
  onPhotosChange: (photos: PhotoChangeData) => void;
  onClearAll?: () => void;
}

// 4. types/create/category.types.ts
export interface CategoryOption {
  label: string;
  value: string;
}

export interface CategoryPickerProps {
  lang: LangType;
  onFieldChange: (fieldName: string, value: any) => void;
}

export interface CategoryOptions {
  category1: CategoryOption[];
  category2: { [key: string]: CategoryOption[] };
  category3: { [key: string]: CategoryOption[] };
}

// 5. types/create/ui.types.ts
export interface CreateScreenProps {
  navigation: any; // Replace with proper navigation type
}

export interface ActionButtonsProps {
  lang: LangType;
  isLoading: boolean;
  isDeletingImages: boolean;
  onSave: () => void;
  onCancel: () => void;
}

export interface IndicatorsProps {
  lang: LangType;
  isDirty: boolean;
  mainPhoto: string;
  descriptionPhotos: string[];
  isDeletingImages: boolean;
}

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  lang: LangType;
}

export interface CancelModalProps extends ModalProps {
  onConfirm: () => void;
  isDeleting: boolean;
}

export interface ErrorModalProps extends ModalProps {
  errorMessage: string;
}

// 6. types/create/hooks.types.ts
export interface UseCreateLogicReturn {
  // State
  lang: LangType;
  translations: any;
  isDirty: boolean;
  isLoading: boolean;
  isDeletingImages: boolean;

  // Photos
  mainPhoto: string;
  descriptionPhotos: string[];

  // Form data
  formData: ProductFormData;

  // Handlers
  handleCancel: () => void;
  handleSaveProduct: (formData?: ProductData) => Promise<void>;
  handleFieldChange: (fieldName: string, value: any) => void;
  handlePhotosChange: (photos: PhotoChangeData) => void;
  handleConfirmCancel: () => void;

  // Modal states
  showCancelModal: boolean;
  setShowCancelModal: (show: boolean) => void;
  errorModalVisible: boolean;
  errorModalMessage: string;
  setErrorModalVisible: (visible: boolean) => void;
}

export interface UseCreateLogicParams {
  navigation: any;
}

// 7. types/create/store.types.ts
export interface CreateProductState {
  name: string;
  description: string;
  price: string;
  mainPhoto: string;
  descriptionPhotos: string[];
  city: string;
  category1: string;
  category2: string;
  category3: string;
  isUploadingImage: boolean;
}

export interface CreateProductActions {
  setField: (field: keyof CreateProductState, value: any) => void;
  reset: () => void;
  handlePhotosChange: (photos: PhotoChangeData) => void;
  addDescriptionPhoto: (photo: string) => void;
  removeDescriptionPhoto: (index: number) => void;
  getAllPhotos: () => string[];
  clearAllImages: () => void;
}

export type CreateProductStore = CreateProductState & CreateProductActions;

// 8. types/create/api.types.ts
export interface CreateProductRequest {
  userId: string;
  payload: ProductPayload;
}

export interface CreateProductResponse {
  product: any; // Replace with proper product type
  error?: any;
}

export interface DeleteImagesRequest {
  imageUrls: string[];
}

export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

// 9. types/create/validation.types.ts
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
}

export interface ValidationRules {
  [key: string]: ValidationRule;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// 10. types/create/translations.types.ts
export interface CreateTranslations {
  title: string;
  save: string;
  cancel: string;
  saving: string;
  cleaningUp: string;
  unsavedChanges: string;
  deletingImages: string;
  success: string;
  error: string;
  productSavedSuccessfully: string;
  failedToSaveProduct: string;
  networkError: string;
  validationError: string;
  pleaseFillIn: string;
  productName: string;
  description: string;
  price: string;
  mainPhoto: string;
  city: string;
  mainCategory: string;
  category1: string;
  category2: string;
  category3: string;
  ok: string;
  viewProduct: string;
  cancelled: string;
  noChangesMade: string;
  changesDiscarded: string;
  confirmClear: string;
  confirmClearMessage: string;
  clear: string;
  pleaseLoginFirst: string;
  pleaseSelectCategory: string;
  invalidCategorySelected: string;
  invalidProductData: string;
}

export interface TranslationsMap {
  ar: CreateTranslations;
  en: CreateTranslations;
  fr: CreateTranslations;
}
