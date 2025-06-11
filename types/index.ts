export interface ProductData {
  name: string;
  description: string;
  price: string;
}

export interface CreateProductData {
  mainPhoto: string;
  descriptionPhotos: string[];
  totalPhotos: number;
  hasMainPhoto: boolean;
  allPhotos: string[];
  isComplete: boolean;
  productInfo?: ProductData;
}
