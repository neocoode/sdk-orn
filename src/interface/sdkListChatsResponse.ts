export interface ISdkListChatsResponse {
  success: boolean;
  data?: { chats: unknown[]; total: number };
  error?: string;
}
