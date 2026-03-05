export interface ISdkMessageSendRequest {
  chatId: string;
  projectId?: string;
  content: string;
  sender?: string;
  language?: string;
  useStream?: boolean;
  recordTraining?: boolean;
  disableFallback?: boolean;
  timezoneOffsetMinutes?: number;
  inputFilters?: string[];
}
