export interface ISdkChat {
  id: string;
  title?: string;
  lastMessage?: string;
  pinned?: boolean;
  messageCount?: number;
  status?: string;
  createdAt?: string;
}
