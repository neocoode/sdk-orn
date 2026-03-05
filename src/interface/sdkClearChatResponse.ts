export interface ISdkClearChatResponse {
  success: boolean;
  data?: { chatId: string; deleted?: boolean };
  error?: string;
}
