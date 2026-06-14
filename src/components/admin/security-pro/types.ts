export interface SsoProvider {
  id: string;
  name: string;
  type: string;
  clientId: string;
  clientSecret: string;
  callbackUrl: string;
  isEnabled: boolean;
  domainWhitelist: string[];
  lastTestedAt: string | null;
  testResult: 'success' | 'failed' | null;
}

export interface FraudRule {
  id: string;
  name: string;
  type: string;
  condition: string;
  action: 'block' | 'flag' | 'review';
  isEnabled: boolean;
  triggerCount: number;
  createdAt: string;
}

export interface FraudEvent {
  id: string;
  type: string;
  userName: string;
  ip: string;
  details: string;
  riskScore: number;
  actionTaken: string;
  isFalsePositive: boolean;
  createdAt: string;
}

export interface BotProtectionConfig {
  recaptchaEnabled: boolean;
  recaptchaSiteKey: string;
  recaptchaSecretKey: string;
  recaptchaThreshold: number;
  honeypotEnabled: boolean;
  rateLimitEnabled: boolean;
  rateLimitRequests: number;
  rateLimitWindow: number;
  challengeEnabled: boolean;
  challengeType: string;
}

export type SecurityProSection =
  | 'security-pro'
  | 'security-pro-sso'
  | 'security-pro-fraud-rules'
  | 'security-pro-fraud-events'
  | 'security-pro-bot-protection';
