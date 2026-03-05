export type SdkMessageSender = 'user' | 'agent';

export interface SdkMessageFeedback {
  isPositive: boolean;
  userId?: string;
  createdAt?: string;
}

export interface SdkMessage {
  id: string;
  chatId: string;
  projectId?: string;
  sender: SdkMessageSender;
  content: string;
  contentLines?: string[];
  contentType: string;
  type?: string;
  data?: unknown;
  read: boolean;
  createdAt: string;
  metadata?: { responseSource?: string; [key: string]: unknown };
  feedback?: SdkMessageFeedback;
}

export interface SdkChat {
  id: string;
  title?: string;
  lastMessage?: string;
  pinned?: boolean;
  messageCount?: number;
  status?: string;
  createdAt?: string;
}

export interface SdkMessageSendRequest {
  chatId: string;
  projectId?: string;
  content: string;
  sender?: string;
  language?: string;
  useStream?: boolean;
  recordTraining?: boolean;
  disableFallback?: boolean;
  timezoneOffsetMinutes?: number;
  inputFilters?: string[];
}

export interface UserMessageResponse {
  messageId: string;
  message: unknown;
}

export interface AgentMessageResponse {
  type: string;
  messageId: string;
  message: unknown;
  responseSource?: string;
}

export interface SdkMessageSendResponseData {
  user?: UserMessageResponse;
  agents?: AgentMessageResponse[];
  totalMessageTokens?: number;
  blocked?: boolean;
}

export interface SdkMessageSendResponse {
  success: boolean;
  data?: SdkMessageSendResponseData;
  error?: string;
}

export interface SdkFeedbackRequest {
  messageId: string;
  isPositive: boolean;
  userMessage?: string;
  aiResponse?: string;
  reason?: string;
}

export interface SdkFeedbackResponse {
  success: boolean;
  data?: { messageId: string; feedback: { isPositive: boolean } };
  error?: string;
}

export interface SdkListMessagesParams {
  chatId: string;
  page?: number;
  limit?: number;
  sender?: string;
  contentType?: string;
}

export interface SdkListMessagesResponse {
  success: boolean;
  data?: { messages: unknown[]; total: number };
  error?: string;
}

export interface SdkListChatsParams {
  page?: number;
  limit?: number;
}

export interface SdkListChatsResponse {
  success: boolean;
  data?: { chats: unknown[]; total: number };
  error?: string;
}

export interface SdkDetailsResponse {
  success: boolean;
  data?: { projectName: string; agentName: string; openChatsCount: number };
  error?: string;
}

export interface SdkCreateChatResponse {
  success: boolean;
  data?: { id: string; title?: string };
  error?: string;
}

export interface SdkClearChatResponse {
  success: boolean;
  data?: { chatId: string; deleted?: boolean };
  error?: string;
}

export interface SdkDeleteChatResponse {
  success: boolean;
  data?: { chatId: string; deleted?: boolean };
  error?: string;
}

export interface SdkRenameChatResponse {
  success: boolean;
  data?: { chatId: string; title: string };
  error?: string;
}

export interface OrionSdkConfig {
  baseUrl: string;
  clientApiKey: string;
  agentApiKey: string;
  agentId?: string;
  requireLogin?: boolean;
  getGeoJson?: () => string;
  getIdentifyCli?: () => string;
}

export interface SdkAuthUser {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  loginProvider?: string;
}

export interface SdkAuthLoginResponse {
  success: boolean;
  data?: { token: string; user: SdkAuthUser };
  error?: string;
}

export interface SdkAuthMeResponse {
  success: boolean;
  data?: SdkAuthUser;
  error?: string;
}

export type SdkStreamEventType = 'chunk' | 'item' | 'status' | 'done' | 'error';

export interface SdkStreamEventChunk {
  type: 'chunk';
  content?: string;
  source?: string;
}

export interface SdkStreamEventItem {
  type: 'item';
  contentType: string;
  data: string;
}

export interface SdkStreamEventStatus {
  type: 'status';
  content: string;
}

export interface SdkStreamEventDone {
  type: 'done';
  data?: SdkMessageSendResponseData;
}

export interface SdkStreamEventError {
  type: 'error';
  error?: string;
}

export type SdkStreamEvent =
  | SdkStreamEventChunk
  | SdkStreamEventItem
  | SdkStreamEventStatus
  | SdkStreamEventDone
  | SdkStreamEventError;

export interface SdkStreamCallbacks {
  onChunk?: (content: string, source?: string) => void;
  onItem?: (item: { contentType: string; data: string }) => void;
  onStatus?: (status: string) => void;
  onDone?: (data?: SdkMessageSendResponseData) => void;
  onError?: (error: string) => void;
}
