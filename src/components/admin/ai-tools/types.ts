export interface AiGenerationHistory {
  id: string;
  type: string;
  input: string;
  output: string;
  model: string;
  tokensUsed: number | null;
  createdAt: string;
}

export interface DescriptionResult {
  description: string;
  shortDescription: string;
  keyPoints: string[];
}

export interface SeoResult {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  seoScore: number;
}

export interface TagResult {
  tags: { tag: string; relevance: number }[];
}

export interface ReviewAnalysisResult {
  sentiment: { positive: number; neutral: number; negative: number };
  themes: { theme: string; count: number; sentiment: string }[];
  actionItems: string[];
  summary: string;
}

export interface SalesForecastResult {
  forecast: { date: string; revenue: number; lower: number; upper: number }[];
  demandPredictions: { product: string; demand: number; trend: string }[];
  seasonalTrends: { season: string; factor: number }[];
}

export type AiSection =
  | 'ai'
  | 'ai-description'
  | 'ai-seo'
  | 'ai-tags'
  | 'ai-analysis'
  | 'ai-forecast';
