export interface DigitalCertificate {
  id: string;
  productId: string | null;
  certificateHash: string;
  certificateData: string;
  issuer: string;
  issuedAt: string;
  expiresAt: string | null;
  status: string;
  verificationUrl: string | null;
}

export interface SupplyChainStep {
  id: string;
  productId: string;
  step: string;
  location: string | null;
  verifiedBy: string | null;
  hash: string | null;
  prevHash: string | null;
  timestamp: string;
  createdAt: string;
}

export interface VerificationResult {
  valid?: boolean;
  hashMatch?: boolean;
  status?: string;
  totalSteps?: number;
  details?: { step: string; hashValid: boolean; chainLinkValid: boolean }[];
  error?: string;
}

export const CERT_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  expired: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  revoked: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const STEP_COLORS: Record<string, string> = {
  raw_material: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  manufacturing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  quality_check: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  shipping: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  delivery: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
};
