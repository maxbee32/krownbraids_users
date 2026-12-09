export type CollectionResponse<T> = T[] | {
  data?: T[] | { content?: T[] };
  content?: T[];
  products?: T[];
};

export function extractItems<T>(payload: CollectionResponse<T> | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  const data = payload?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.products)) return payload.products;
  return [];
}

export interface MarketplaceProductResponse {
  id?: string | number;
  productId?: string | number;
  name?: string;
  title?: string;
  description?: string;
  shortDescription?: string;
  category?: string;
  categoryName?: string;
  price?: number | string;
  unitPrice?: number | string;
  stockQuantity?: number | string;
  imageUrl?: string;
  image?: string;
  status?: string;
  createdAt?: string;
  rating?: number | string;
  averageRating?: number | string;
  avgRating?: number | string;
  reviewCount?: number | string;
  reviews?: number | string;
  totalReviews?: number | string;
  isNew?: boolean;
  newArrival?: boolean;
  isTrending?: boolean;
  featured?: boolean;
}
