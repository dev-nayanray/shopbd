export interface CurrencyItem {
  id: string;
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number;
  isDefault: boolean;
  isActive: boolean;
  autoUpdate: boolean;
}

export interface LanguageItem {
  id: string;
  code: string;
  name: string;
  nativeName: string;
  isRtl: boolean;
  isActive: boolean;
  isDefault: boolean;
  progress: number;
}

export interface TranslationItem {
  id: string;
  key: string;
  value: string;
  languageCode: string;
  group: string;
}

export interface TaxRuleItem {
  id: string;
  name: string;
  country: string;
  state: string | null;
  rate: number;
  type: string;
  compound: boolean;
  priority: number;
  isActive: boolean;
}

export interface GeoPriceItem {
  id: string;
  country: string;
  region: string;
  adjustmentType: string;
  adjustmentValue: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

export type GlobalCommerceSection =
  | 'global-commerce'
  | 'global-currencies'
  | 'global-languages'
  | 'global-tax-rules'
  | 'global-geo-pricing';
