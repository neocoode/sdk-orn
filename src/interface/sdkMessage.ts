import type { TSdkMessageSender } from './sdkMessageSender';
import type { ISdkMessageFeedback } from './sdkMessageFeedback';

export interface ISdkMessage {
  id: string;
  chatId: string;
  projectId?: string;
  sender: TSdkMessageSender;
  content: string;
  contentLines?: string[];
  contentType: string;
  type?: string;
  data?: unknown;
  read: boolean;
  createdAt: string;
  metadata?: { responseSource?: string; [key: string]: unknown };
  feedback?: ISdkMessageFeedback;
}
