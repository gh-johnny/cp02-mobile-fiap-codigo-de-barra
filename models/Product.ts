export interface ProductBrand {
  name: string;
  picture: string;
}

export interface Product {
  gtin: number;
  description: string;
  thumbnail: string | null;
  localImage?: string;
  avg_price: number | null;
  min_price: number;
  max_price: number;
  brand: ProductBrand;
  addedAt: string;
  order: number;
}
