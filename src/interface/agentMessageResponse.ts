export interface IAgentMessageResponse {
  type: string;
  messageId: string;
  message: unknown;
  responseSource?: string;
}
