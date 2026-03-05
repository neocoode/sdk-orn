export interface ISdkFeedbackRequest {
  messageId: string;
  isPositive: boolean;
  userMessage?: string;
  aiResponse?: string;
  reason?: string;
}
