export interface ISdkListMessagesResponse {
  success: boolean;
  data?: { messages: unknown[]; total: number };
  error?: string;
}
