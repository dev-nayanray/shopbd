export interface AiModelItem {
  id: string;
  name: string;
  type: string;
  config: string;
  isActive: boolean;
  lastTrainedAt: string | null;
  createdAt: string;
}

export interface DynamicPricingRuleItem {
  id: string;
  name: string;
  condition: string;
  adjustment: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
}

export interface CustomerSegmentItem {
  id: string;
  name: string;
  description: string | null;
  type: string;
  criteria: string;
  customerCount: number;
  isActive: boolean;
  createdAt: string;
}
