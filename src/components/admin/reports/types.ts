export interface ReportItem {
  id: string;
  name: string;
  type: string;
  format: string;
  schedule: string | null;
  recipients: string[];
  parameters: string;
  lastGeneratedAt: string | null;
  fileUrl: string | null;
  isActive: boolean;
  createdAt: string;
}
