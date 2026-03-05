import { connect } from './connect';

export { connect };
export { createChatId } from './utils/createChatId';
export { OrionSdkClient } from './client';
export type { OrionInstance, OrionChatApi, OrionAuthApi } from './connect';
export type {
  OrionSdkConfig,
  SdkMessage,
  SdkMessageSender,
  SdkMessageFeedback,
  SdkChat,
  SdkMessageSendRequest,
  SdkMessageSendResponse,
  SdkMessageSendResponseData,
  SdkFeedbackRequest,
  SdkFeedbackResponse,
  SdkListMessagesParams,
  SdkListMessagesResponse,
  SdkListChatsParams,
  SdkListChatsResponse,
  SdkDetailsResponse,
  SdkCreateChatResponse,
  SdkClearChatResponse,
  SdkDeleteChatResponse,
  SdkRenameChatResponse,
  UserMessageResponse,
  AgentMessageResponse,
  SdkStreamEvent,
  SdkStreamEventChunk,
  SdkStreamEventItem,
  SdkStreamEventStatus,
  SdkStreamEventDone,
  SdkStreamEventError,
  SdkStreamCallbacks,
  SdkAuthUser,
  SdkAuthLoginResponse,
  SdkAuthMeResponse,
} from './types';

export default { connect };
