export interface ISdkCreateChatResponse {
  success: boolean;
  data?: { id: string; title?: string };
  error?: string;
}
