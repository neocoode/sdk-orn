import type {
  OrionSdkConfig,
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
  SdkAuthUser,
  SdkAuthLoginResponse,
  SdkAuthMeResponse,
} from './types';

const HEADER_CLIENT_API_KEY = 'X-Client-Api-Key';
const HEADER_AGENT_API_KEY = 'X-Agent-Api-Key';
const HEADER_AGENT_ID = 'X-Agent-Id';

const HEADER_CLIENT_GEO = 'X-Client-Geo';
const HEADER_IDENTIFY_CLI = 'X-Identify-Cli';

export class OrionSdkClient {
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

  private getHeaders(): Record<string, string> {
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

  private async parseJsonSafe<T>(res: Response): Promise<{ data: T } | { error: string }> {
    const text = await res.text();
    if (!text.trim()) return { data: {} as T };
    try {
      return { data: JSON.parse(text) as T };
    } catch {
      return { error: `Resposta inválida da API (${res.status})` };
    }
  }

  async loginEmail(email: string, password: string): Promise<SdkAuthLoginResponse> {
    const url = `${this.baseUrl}/v1/sdk/auth/login/email/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    const raw = (await res.json()) as {
      token?: string;
      user?: SdkAuthUser;
      error?: string;
      message?: string;
    };
    if (res.ok && raw?.token) {
      this.sessionToken = raw.token;
      return { success: true, data: { token: raw.token, user: raw.user! } };
    }
    if (!res.ok) {
      return { success: false, error: raw?.error ?? raw?.message ?? `HTTP ${res.status}` };
    }
    return { success: false, error: raw?.error ?? 'Resposta inválida' };
  }

  async loginGoogle(idToken: string): Promise<SdkAuthLoginResponse> {
    const url = `${this.baseUrl}/v1/sdk/auth/login/google/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ idToken }),
    });
    const raw = (await res.json()) as {
      token?: string;
      user?: SdkAuthUser;
      error?: string;
      message?: string;
    };
    if (res.ok && raw?.token) {
      this.sessionToken = raw.token;
      return { success: true, data: { token: raw.token, user: raw.user! } };
    }
    if (!res.ok) {
      return { success: false, error: raw?.error ?? raw?.message ?? `HTTP ${res.status}` };
    }
    return { success: false, error: raw?.error ?? 'Resposta inválida' };
  }

  async register(email: string, password: string, name?: string): Promise<SdkAuthLoginResponse> {
    const url = `${this.baseUrl}/v1/sdk/auth/register/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password, name: name ?? '' }),
    });
    const raw = (await res.json()) as {
      token?: string;
      user?: SdkAuthUser;
      error?: string;
      message?: string;
    };
    if (res.ok && raw?.token) {
      this.sessionToken = raw.token;
      return { success: true, data: { token: raw.token, user: raw.user! } };
    }
    if (!res.ok) {
      return { success: false, error: raw?.error ?? raw?.message ?? `HTTP ${res.status}` };
    }
    return { success: false, error: raw?.error ?? 'Resposta inválida' };
  }

  async logout(): Promise<{ success: boolean; error?: string }> {
    const url = `${this.baseUrl}/v1/sdk/auth/logout/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    this.sessionToken = null;
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return { success: true };
  }

  async getMe(): Promise<SdkAuthMeResponse> {
    const url = `${this.baseUrl}/v1/sdk/auth/me/`;
    const res = await fetch(url, { method: 'GET', headers: this.getHeaders() });
    const raw = (await res.json()) as SdkAuthUser | { error?: string; message?: string };
    if (res.ok && raw && 'id' in raw) {
      return { success: true, data: raw as SdkAuthUser };
    }
    const err = raw as { error?: string; message?: string };
    return { success: false, error: err?.error ?? err?.message ?? `HTTP ${res.status}` };
  }

  async sendMessage(payload: SdkMessageSendRequest): Promise<SdkMessageSendResponse> {
    const url = `${this.baseUrl}/v1/sdk/messages/send/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        chatId: payload.chatId,
        projectId: payload.projectId,
        content: payload.content,
        sender: payload.sender,
        language: payload.language ?? 'pt-BR',
        useStream: payload.useStream ?? false,
        recordTraining: payload.recordTraining,
        disableFallback: payload.disableFallback,
        timezoneOffsetMinutes: payload.timezoneOffsetMinutes,
        inputFilters: payload.inputFilters,
      }),
    });

    const data = (await res.json()) as SdkMessageSendResponse;
    if (!res.ok) {
      return {
        success: false,
        error: data.error ?? `HTTP ${res.status}`,
      };
    }
    return data;
  }

  async sendMessageStream(
    payload: Omit<SdkMessageSendRequest, 'useStream'>,
    callbacks: SdkStreamCallbacks,
  ): Promise<SdkMessageSendResponseData | null> {
    const url = `${this.baseUrl}/v1/sdk/messages/send/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ ...payload, useStream: true }),
    });

    if (!res.ok) {
      callbacks.onError?.(`HTTP ${res.status}`);
      return null;
    }

    const contentType = res.headers.get('content-type');
    if (!contentType?.includes('text/event-stream')) {
      const json = (await res.json()) as SdkMessageSendResponse;
      if (json.data) callbacks.onDone?.(json.data);
      return json.data ?? null;
    }

    const reader = res.body?.getReader();
    if (!reader) {
      callbacks.onError?.('No response body');
      return null;
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let finalData: SdkMessageSendResponseData | null = null;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6);
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload) as SdkStreamEvent;
            if (parsed.type === 'chunk' && 'content' in parsed) {
              const source = (parsed as { source?: string }).source;
              const content = parsed.content ?? '';
              if (source === 'status') {
                const m = content.match(/^\[\{\{(.*)\}\}\]$/s);
                const statusText = (m ? m[1] : content).trim();
                callbacks.onStatus?.(statusText || content);
              } else {
                callbacks.onChunk?.(content, source);
              }
            } else if (parsed.type === 'item' && 'contentType' in parsed && 'data' in parsed) {
              callbacks.onItem?.({ contentType: parsed.contentType, data: parsed.data });
            } else if (parsed.type === 'status' && 'content' in parsed) {
              callbacks.onStatus?.(parsed.content);
            } else if (parsed.type === 'done' && 'data' in parsed) {
              finalData = parsed.data ?? null;
              callbacks.onDone?.(parsed.data);
            } else if (parsed.type === 'error') {
              callbacks.onError?.((parsed as { error?: string }).error ?? 'Unknown error');
            }
          } catch {
            // skip malformed
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
    return finalData;
  }

  async *sendMessageStreamGenerator(
    payload: Omit<SdkMessageSendRequest, 'useStream'>,
  ): AsyncGenerator<SdkStreamEvent> {
    const url = `${this.baseUrl}/v1/sdk/messages/send/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ ...payload, useStream: true }),
    });

    if (!res.ok) {
      yield { type: 'error', error: `HTTP ${res.status}` };
      return;
    }

    if (!res.body) {
      yield { type: 'error', error: 'No response body' };
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6);
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload) as SdkStreamEvent;
            yield parsed;
            if (parsed.type === 'done') return;
          } catch {
            // skip
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  async getMessages(params: SdkListMessagesParams): Promise<SdkListMessagesResponse> {
    const search = new URLSearchParams();
    if (params.page != null) search.set('page', String(params.page));
    if (params.limit != null) search.set('limit', String(params.limit));
    if (params.sender) search.set('sender', params.sender);
    if (params.contentType) search.set('contentType', params.contentType);
    const url = `${this.baseUrl}/v1/sdk/messages/${search.toString() ? `?${search}` : ''}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: { ...this.getHeaders(), 'X-Chat-Id': params.chatId },
    });
    const parsed = await this.parseJsonSafe<Record<string, unknown>>(res);
    if ('error' in parsed) return { success: false, error: parsed.error };
    const raw = parsed.data;
    if (!res.ok) {
      return { success: false, error: (raw.error as string) ?? `HTTP ${res.status}` };
    }
    const dataObj = raw.data as { messages?: unknown[]; total?: number } | undefined;
    const messages = dataObj?.messages ?? (raw.messages as unknown[] | undefined) ?? [];
    const total =
      typeof dataObj?.total === 'number'
        ? dataObj.total
        : typeof raw.total === 'number'
          ? raw.total
          : Array.isArray(messages)
            ? messages.length
            : 0;
    return { success: true, data: { messages: Array.isArray(messages) ? messages : [], total } };
  }

  async sendFeedback(payload: SdkFeedbackRequest): Promise<SdkFeedbackResponse> {
    const url = `${this.baseUrl}/v1/sdk/messages/feedback/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        messageId: payload.messageId,
        isPositive: payload.isPositive,
        userMessage: payload.userMessage,
        aiResponse: payload.aiResponse,
        reason: payload.reason,
      }),
    });
    const data = (await res.json()) as SdkFeedbackResponse;
    if (!res.ok) {
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return data;
  }

  async getChats(params?: SdkListChatsParams): Promise<SdkListChatsResponse> {
    const search = new URLSearchParams();
    if (params?.page != null) search.set('page', String(params.page));
    if (params?.limit != null) search.set('limit', String(params.limit));
    const qs = search.toString();
    const url = `${this.baseUrl}/v1/sdk/chats/${qs ? `?${qs}` : ''}`;
    const res = await fetch(url, { method: 'GET', headers: this.getHeaders() });
    const parsed = await this.parseJsonSafe<Record<string, unknown>>(res);
    if ('error' in parsed) return { success: false, error: parsed.error };
    const raw = parsed.data;
    if (!res.ok) {
      return { success: false, error: (raw.error as string) ?? `HTTP ${res.status}` };
    }
    const dataObj = raw.data as { chats?: unknown[]; total?: number } | unknown[] | undefined;
    const fromDataChats =
      dataObj != null &&
      !Array.isArray(dataObj) &&
      typeof dataObj === 'object' &&
      'chats' in dataObj
        ? (dataObj as { chats?: unknown[] }).chats
        : undefined;
    const fromRawChats = raw.chats as unknown[] | undefined;
    const fromDataArray = Array.isArray(raw.data) ? raw.data : undefined;
    const chats = fromDataChats ?? fromRawChats ?? fromDataArray;
    const total =
      (dataObj != null &&
      typeof dataObj === 'object' &&
      !Array.isArray(dataObj) &&
      'total' in dataObj
        ? (dataObj as { total?: number }).total
        : undefined) ??
      (raw.total as number | undefined) ??
      (Array.isArray(chats) ? chats.length : 0);
    return {
      success: true,
      data: {
        chats: Array.isArray(chats) ? chats : [],
        total: typeof total === 'number' ? total : 0,
      },
    };
  }

  async getDetails(): Promise<SdkDetailsResponse> {
    const url = `${this.baseUrl}/v1/sdk/details/`;
    const res = await fetch(url, { method: 'GET', headers: this.getHeaders() });
    const parsed = await this.parseJsonSafe<SdkDetailsResponse>(res);
    if ('error' in parsed) return { success: false, error: parsed.error };
    const data = parsed.data;
    if (!res.ok) {
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return data;
  }

  async createChat(): Promise<SdkCreateChatResponse> {
    const url = `${this.baseUrl}/v1/sdk/chat/create/`;
    const res = await fetch(url, { method: 'POST', headers: this.getHeaders() });
    const data = (await res.json()) as SdkCreateChatResponse;
    if (!res.ok) {
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return data;
  }

  async clearChat(chatId: string): Promise<SdkClearChatResponse> {
    const url = `${this.baseUrl}/v1/sdk/chat/clear/`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { ...this.getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId }),
    });
    const data = (await res.json()) as SdkClearChatResponse;
    if (!res.ok) {
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return data;
  }

  async deleteChat(chatId: string): Promise<SdkDeleteChatResponse> {
    const url = `${this.baseUrl}/v1/sdk/chat/delete/`;
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { ...this.getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId }),
    });
    const data = (await res.json()) as SdkDeleteChatResponse;
    if (!res.ok) {
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return data;
  }

  async renameChat(chatId: string, title: string): Promise<SdkRenameChatResponse> {
    const url = `${this.baseUrl}/v1/sdk/chat/rename/`;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { ...this.getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId, title }),
    });
    const data = (await res.json()) as SdkRenameChatResponse;
    if (!res.ok) {
      return { success: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return data;
  }
}
