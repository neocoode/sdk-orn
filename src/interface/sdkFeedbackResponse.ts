export interface ISdkFeedbackResponse {
  success: boolean;
  data?: { messageId: string; feedback: { isPositive: boolean } };
  error?: string;
}
