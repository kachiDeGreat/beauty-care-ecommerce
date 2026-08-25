/* ── Beauty Product Types ── */

export type BeautyCategory =
  | 'skincare'
  | 'cosmetics'
  | 'haircare'
  | 'fragrances'
  | 'bodycare'
  | 'tools';

export interface BeautyProduct {
  id: string;                 // Firestore document ID
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  category: BeautyCategory;
  image: string;              // Base64 string (data:image/...) or URL fallback
  images?: string[];          // Additional Base64 images
  description: string;
  ingredients?: string[];
  howToUse?: string;
  rating: number;
  reviewCount: number;
  stock: number;
  isNew?: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

// Legacy alias for backwards compatibility with components still using Product
export interface Product {
  id: number | string;
  name: string;
  price: number;
  slug?: string;
  discountPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewCount?: number;
  description?: string;
  details?: string[];
  image: string;
  isNew?: boolean;
  isFeatured?: boolean;
  category?: string;
  stock?: number;
  ingredients?: string[];
  howToUse?: string;
}

export const CATEGORY_LABELS: Record<BeautyCategory, string> = {
  skincare:    'Skincare',
  cosmetics:   'Cosmetics',
  haircare:    'Haircare',
  fragrances:  'Fragrances',
  bodycare:    'Body Care',
  tools:       'Tools & Devices',
};

