export interface ISdkListMessagesParams {
  chatId: string;
  page?: number;
  limit?: number;
  sender?: string;
  contentType?: string;
}
