import type { ISdkMessageSendResponseData } from './sdkMessageSendResponseData';

export interface ISdkStreamCallbacks {
  onChunk?: (content: string, source?: string) => void;
  onItem?: (item: { contentType: string; data: string }) => void;
  onStatus?: (status: string) => void;
  onDone?: (data?: ISdkMessageSendResponseData) => void;
  onError?: (error: string) => void;
}
