export interface PosTerminal {
  id: string;
  name: string;
  location: string | null;
  deviceType: string;
  status: string;
  storeId: string | null;
  lastSyncAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { sessions: number };
  sessions?: PosSession[];
}

export interface PosSession {
  id: string;
  terminalId: string;
  userId: string;
  openedAt: string;
  closedAt: string | null;
  openingCash: number;
  closingCash: number | null;
  totalSales: number;
  totalRefunds: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  terminal?: { id: string; name: string; location: string | null };
  transactions?: PosTransaction[];
  _count?: { transactions: number };
}

export interface PosTransaction {
  id: string;
  sessionId: string;
  type: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentRef: string | null;
  customerId: string | null;
  receiptNumber: string | null;
  items: string;
  isOffline: boolean;
  syncedAt: string | null;
  createdAt: string;
  session?: {
    id: string;
    terminal: { id: string; name: string };
  };
}

export type PosSection =
  | 'pos'
  | 'pos-terminals'
  | 'pos-sessions'
  | 'pos-transactions'
  | 'pos-settings';
