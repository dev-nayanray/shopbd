export interface Conversation {
  id: string;
  title: string | null;
  userId: string;
  context: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CopilotMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  insights: string | null;
  chartData: string | null;
  actions: string | null;
  createdAt: string;
}

export interface AiInsight {
  id: string;
  category: string;
  type: string;
  title: string;
  description: string;
  impact: string;
  confidence: number;
  data: string | null;
  actionItems: string | null;
  isRead: boolean;
  isDismissed: boolean;
  isPinned?: boolean;
  createdAt: string;
}

export type AiCopilotSection = 'ai-copilot';
