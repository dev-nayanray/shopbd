export interface Channel {
  id: string;
  name: string;
  type: string;
  description: string | null;
  isPrivate: boolean;
  createdBy: string | null;
  createdAt: string;
  _count?: { messages: number; members: number };
}

export interface Message {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  type: string;
  isPinned: boolean;
  metadata: string | null;
  createdAt: string;
}

export interface Meeting {
  id: string;
  title: string;
  description: string | null;
  hostId: string;
  meetingUrl: string | null;
  status: string;
  startedAt: string | null;
  endedAt: string | null;
  recordingUrl: string | null;
  participants: string | null;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: string;
  targetAudience: string | null;
  authorId: string | null;
  isPinned: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export const CHANNEL_TYPE_LABELS: Record<string, string> = {
  team: 'Team',
  department: 'Department',
  project: 'Project',
  announcement: 'Announcement',
  direct: 'Direct',
};

export const MEETING_STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  live: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  ended: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

export const PRIORITY_COLORS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  normal: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  low: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};
