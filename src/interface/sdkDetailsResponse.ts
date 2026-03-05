export interface ISdkDetailsResponse {
  success: boolean;
  data?: { projectName: string; agentName: string; openChatsCount: number };
  error?: string;
}
