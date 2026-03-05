import { OrionSdkClient } from './client';
import type {
  SdkMessageSendRequest,
  SdkMessageSendResponse,
  SdkMessageSendResponseData,
  SdkStreamCallbacks,
  SdkListMessagesParams,
  SdkListMessagesResponse,
  SdkListChatsParams,
  SdkListChatsResponse,
  SdkDetailsResponse,
  SdkCreateChatResponse,
  SdkClearChatResponse,
  SdkDeleteChatResponse,
  SdkRenameChatResponse,
  SdkAuthLoginResponse,
  SdkAuthMeResponse,
  OrionSdkConfig,
} from './types';
import { createChatId as createChatIdUtil } from './utils/createChatId';

export interface OrionAuthApi {
  loginEmail(email: string, password: string): Promise<SdkAuthLoginResponse>;
  loginWithGoogle(idToken: string): Promise<SdkAuthLoginResponse>;
  register(email: string, password: string, name?: string): Promise<SdkAuthLoginResponse>;
  logout(): Promise<{ success: boolean; error?: string }>;
  getMe(): Promise<SdkAuthMeResponse>;
  getSessionToken(): string | null;
  setSessionToken(token: string | null): void;
}

export interface OrionChatApi {
  sendMessage(payload: SdkMessageSendRequest): Promise<SdkMessageSendResponse>;
  sendMessageStream(
    payload: Omit<SdkMessageSendRequest, 'useStream'>,
    callbacks?: SdkStreamCallbacks
  ): Promise<SdkMessageSendResponseData | null>;
  getMessages(chatId: string, params?: { page?: number; limit?: number }): Promise<SdkListMessagesResponse>;
  getChats(params?: SdkListChatsParams): Promise<SdkListChatsResponse>;
  getDetails(): Promise<SdkDetailsResponse>;
  createChat(): Promise<SdkCreateChatResponse>;
  clearChat(chatId: string): Promise<SdkClearChatResponse>;
  deleteChat(chatId: string): Promise<SdkDeleteChatResponse>;
  renameChat(chatId: string, title: string): Promise<SdkRenameChatResponse>;
  like(messageId: string): Promise<boolean>;
  dislike(messageId: string, reason?: string): Promise<boolean>;
  createChatId(): string;
}

export interface OrionInstance {
  chat: OrionChatApi;
  auth: OrionAuthApi;
  requireLogin: boolean;
}

function toConfig(
  urlOrConfig: string | OrionSdkConfig,
  projectApiKey?: string,
  agentApiKey?: string
): OrionSdkConfig {
  if (typeof urlOrConfig === 'string') {
    return {
      baseUrl: urlOrConfig,
      clientApiKey: projectApiKey!,
      agentApiKey: agentApiKey!,
    };
  }
  return urlOrConfig;
}

export function connect(
  urlOrConfig: string | OrionSdkConfig,
  projectApiKey?: string,
  agentApiKey?: string
): OrionInstance {
  const config = toConfig(urlOrConfig, projectApiKey, agentApiKey);
  const requireLogin = config.requireLogin !== false;
  const client = new OrionSdkClient(config);

  const chat: OrionChatApi = {
    sendMessage(payload) {
      return client.sendMessage(payload);
    },
    sendMessageStream(payload, callbacks) {
      return client.sendMessageStream(payload, callbacks ?? {});
    },
    getMessages(chatId, params) {
      return client.getMessages({
        chatId,
        page: params?.page,
        limit: params?.limit,
      });
    },
    getChats(params) {
      return client.getChats(params);
    },
    getDetails() {
      return client.getDetails();
    },
    createChat() {
      return client.createChat();
    },
    clearChat(chatId) {
      return client.clearChat(chatId);
    },
    deleteChat(chatId) {
      return client.deleteChat(chatId);
    },
    renameChat(chatId, title) {
      return client.renameChat(chatId, title);
    },
    async like(messageId) {
      const res = await client.sendFeedback({ messageId, isPositive: true });
      return res.success;
    },
    async dislike(messageId, reason) {
      const res = await client.sendFeedback({ messageId, isPositive: false, reason });
      return res.success;
    },
    createChatId: () => createChatIdUtil(),
  };

  const auth: OrionAuthApi = {
    loginEmail: (email, password) => client.loginEmail(email, password),
    loginWithGoogle: (idToken) => client.loginGoogle(idToken),
    register: (email, password, name) => client.register(email, password, name),
    logout: () => client.logout(),
    getMe: () => client.getMe(),
    getSessionToken: () => client.getSessionToken(),
    setSessionToken: (token) => client.setSessionToken(token),
  };

  return { chat, auth, requireLogin };
}
