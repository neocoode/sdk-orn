export interface ISdkRenameChatResponse {
  success: boolean;
  data?: { chatId: string; title: string };
  error?: string;
}
