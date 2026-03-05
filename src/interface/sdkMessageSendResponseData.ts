import type { IUserMessageResponse } from './userMessageResponse';
import type { IAgentMessageResponse } from './agentMessageResponse';

export interface ISdkMessageSendResponseData {
  user?: IUserMessageResponse;
  agents?: IAgentMessageResponse[];
  totalMessageTokens?: number;
  blocked?: boolean;
}
