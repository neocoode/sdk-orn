import type { OrionSdkConfig } from '../types';
import {
  HEADER_CLIENT_API_KEY,
  HEADER_AGENT_API_KEY,
  HEADER_AGENT_ID,
  HEADER_CLIENT_GEO,
  HEADER_IDENTIFY_CLI,
} from '../interface/constants';
import type { OrionClientContext } from './context';
import * as auth from './auth';
import * as messages from './messages';
import * as feedback from './feedback';
import * as chat from './chat';
import type {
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
  SdkStreamEvent,
  SdkStreamCallbacks,
  SdkAuthLoginResponse,
  SdkAuthMeResponse,
} from '../types';

export class OrionSdkClient implements OrionClientContext {
  private readonly baseUrl: string;
  private readonly clientApiKey: string;
  private readonly agentApiKey: string;
  private readonly agentId: string | undefined;
  private readonly getGeoJson: (() => string) | undefined;
  private readonly getIdentifyCli: (() => string) | undefined;
  private sessionToken: string | null = null;

  constructor(config: OrionSdkConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.clientApiKey = config.clientApiKey;
    this.agentApiKey = config.agentApiKey;
    this.agentId = config.agentId;
    this.getGeoJson = config.getGeoJson;
    this.getIdentifyCli = config.getIdentifyCli;
  }

  setSessionToken(token: string | null): void {
    this.sessionToken = token;
  }

  getSessionToken(): string | null {
    return this.sessionToken;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      [HEADER_CLIENT_API_KEY]: this.clientApiKey,
      [HEADER_AGENT_API_KEY]: this.agentApiKey,
    };
    if (this.agentId) {
      headers[HEADER_AGENT_ID] = this.agentId;
    }
    if (this.sessionToken) {
      headers['Authorization'] = `Bearer ${this.sessionToken}`;
    }
    try {
      const geo = this.getGeoJson?.();
      if (geo && geo.trim()) {
        headers[HEADER_CLIENT_GEO] = geo;
      }
    } catch {
      //
    }
    try {
      const identify = this.getIdentifyCli?.();
      if (identify && identify.trim()) {
        headers[HEADER_IDENTIFY_CLI] = identify.trim();
      }
    } catch {
      //
    }
    return headers;
  }

  async loginEmail(email: string, password: string): Promise<SdkAuthLoginResponse> {
    return auth.loginEmail(this, email, password);
  }

  async loginGoogle(idToken: string): Promise<SdkAuthLoginResponse> {
    return auth.loginGoogle(this, idToken);
  }

  async register(email: string, password: string, name?: string): Promise<SdkAuthLoginResponse> {
    return auth.register(this, email, password, name);
  }

  async logout(): Promise<{ success: boolean; error?: string }> {
    return auth.logout(this);
  }

  async getMe(): Promise<SdkAuthMeResponse> {
    return auth.getMe(this);
  }

  async sendMessage(payload: SdkMessageSendRequest): Promise<SdkMessageSendResponse> {
    return messages.sendMessage(this, payload);
  }

  async sendMessageStream(
    payload: Omit<SdkMessageSendRequest, 'useStream'>,
    callbacks: SdkStreamCallbacks,
  ): Promise<SdkMessageSendResponseData | null> {
    return messages.sendMessageStream(this, payload, callbacks);
  }

  async *sendMessageStreamGenerator(
    payload: Omit<SdkMessageSendRequest, 'useStream'>,
  ): AsyncGenerator<SdkStreamEvent> {
    yield* messages.sendMessageStreamGenerator(this, payload);
  }

  async getMessages(params: SdkListMessagesParams): Promise<SdkListMessagesResponse> {
    return messages.getMessages(this, params);
  }

  async sendFeedback(payload: SdkFeedbackRequest): Promise<SdkFeedbackResponse> {
    return feedback.sendFeedback(this, payload);
  }

  async getChats(params?: SdkListChatsParams): Promise<SdkListChatsResponse> {
    return chat.getChats(this, params);
  }

  async getDetails(): Promise<SdkDetailsResponse> {
    return chat.getDetails(this);
  }

  async createChat(): Promise<SdkCreateChatResponse> {
    return chat.createChat(this);
  }

  async clearChat(chatId: string): Promise<SdkClearChatResponse> {
    return chat.clearChat(this, chatId);
  }

  async deleteChat(chatId: string): Promise<SdkDeleteChatResponse> {
    return chat.deleteChat(this, chatId);
  }

  async renameChat(chatId: string, title: string): Promise<SdkRenameChatResponse> {
    return chat.renameChat(this, chatId, title);
  }
}
