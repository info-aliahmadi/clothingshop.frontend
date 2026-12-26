import ProductDisplayModel from "../Product/ProductDisplayModel";
import ProductAttributeDisplayModel from "../Product/ProductAttributeDisplayModel";

export interface GiftFinderRequest {
  query: string;
  childAgeMonths?: number | null;
  ageRangeKey?: string | null;
  preferredGrowthAreaKeys?: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
  preferredCategoryIds?: number[];
  language?: string;
  take?: number;
}

export interface ExtractedCriteria {
  ageRangeKey?: string | null;
  ageRangeLabel?: string | null;
  growthAreas?: string[];
  growthAreaKeys?: string[];
  growthAreaAttributes?: ProductAttributeDisplayModel[];
  keywords?: string[];
  safetyAdvisories?: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
}

export interface GiftFinderProductItem {
  product: ProductDisplayModel;
  matchScore: number;
  recommendationReason: string;
  highlights: string[];
}

export interface GiftFinderResponse {
  aiSummary: string;
  criteria: ExtractedCriteria;
  items: GiftFinderProductItem[];
}

export interface AiStatusResponse {
  isEnabled: boolean;
  provider: string;
  model: string;
}
