export interface DmsFolder {
  id: string;
  name: string;
  parentId: string | null;
  path: string;
  createdBy: string | null;
  _count?: { files: number };
  files?: DmsFile[];
}

export interface DmsFile {
  id: string;
  folderId: string | null;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  version: number;
  isLocked: boolean;
  lockedBy: string | null;
  tags: string | null;
  createdAt: string;
  updatedAt: string;
  folder?: { id: string; name: string };
  versions?: DmsFileVersion[];
  approvals?: DmsApproval[];
}

export interface DmsFileVersion {
  id: string;
  fileId: string;
  version: number;
  path: string;
  size: number;
  checksum: string | null;
  uploadedBy: string | null;
  changeNote: string | null;
  createdAt: string;
}

export interface DmsApproval {
  id: string;
  fileId: string;
  requestedBy: string | null;
  approvedBy: string | null;
  status: string;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  file?: { id: string; name: string; originalName: string };
}

export const FILE_TYPE_ICONS: Record<string, string> = {
  'application/pdf': '📄',
  'image/': '🖼️',
  'text/': '📝',
  'application/vnd': '📊',
  'video/': '🎬',
  'audio/': '🎵',
};

export const APPROVAL_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getFileIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return FILE_TYPE_ICONS['image/'];
  if (mimeType.startsWith('text/')) return FILE_TYPE_ICONS['text/'];
  if (mimeType.startsWith('video/')) return FILE_TYPE_ICONS['video/'];
  if (mimeType.startsWith('audio/')) return FILE_TYPE_ICONS['audio/'];
  if (mimeType.includes('pdf')) return FILE_TYPE_ICONS['application/pdf'];
  if (mimeType.includes('vnd') || mimeType.includes('spreadsheet') || mimeType.includes('document')) return FILE_TYPE_ICONS['application/vnd'];
  return '📎';
}
