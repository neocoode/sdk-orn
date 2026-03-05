export interface ISdkDeleteChatResponse {
  success: boolean;
  data?: { chatId: string; deleted?: boolean };
  error?: string;
}
