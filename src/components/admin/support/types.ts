export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  user?: { id: string; name: string; email: string; avatar?: string } | null;
  assignee?: { id: string; name: string } | null;
  _count?: { replies: number };
  replies?: TicketReply[];
  createdAt: string;
  updatedAt: string;
}

export interface TicketReply {
  id: string;
  ticketId: string;
  userId: string;
  message: string;
  isInternal: boolean;
  user?: { id: string; name: string; avatar?: string } | null;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  authorId: string | null;
  author?: { id: string; name: string } | null;
  views: number;
  helpfulVotes: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatConversation {
  id: string;
  userId: string;
  agentId: string | null;
  status: string;
  user?: { id: string; name: string; email: string } | null;
  agent?: { id: string; name: string } | null;
  lastMessage?: string;
  lastMessageAt: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: 'user' | 'agent';
  message: string;
  createdAt: string;
}

export type SupportSection =
  | 'support'
  | 'support-tickets'
  | 'support-faq'
  | 'support-knowledge-base'
  | 'support-chat';
