import type { ISdkMessageSendResponseData } from './sdkMessageSendResponseData';

export interface ISdkMessageSendResponse {
  success: boolean;
  data?: ISdkMessageSendResponseData;
  error?: string;
}
