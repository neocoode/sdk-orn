import type { OrionClientContext } from './context';
import { parseJsonSafe } from '../utils/parseJsonSafe';
import type {
  SdkMessageSendRequest,
  SdkMessageSendResponse,
  SdkMessageSendResponseData,
  SdkListMessagesParams,
  SdkListMessagesResponse,
  SdkStreamCallbacks,
  SdkStreamEvent,
} from '../types';

export async function sendMessage(
  ctx: OrionClientContext,
  payload: SdkMessageSendRequest,
): Promise<SdkMessageSendResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/messages/send/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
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

export async function sendMessageStream(
  ctx: OrionClientContext,
  payload: Omit<SdkMessageSendRequest, 'useStream'>,
  callbacks: SdkStreamCallbacks,
): Promise<SdkMessageSendResponseData | null> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/messages/send/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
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
        const payloadStr = line.slice(6);
        if (payloadStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payloadStr) as SdkStreamEvent;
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
          //
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
  return finalData;
}

export async function* sendMessageStreamGenerator(
  ctx: OrionClientContext,
  payload: Omit<SdkMessageSendRequest, 'useStream'>,
): AsyncGenerator<SdkStreamEvent> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/messages/send/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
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
        const payloadStr = line.slice(6);
        if (payloadStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payloadStr) as SdkStreamEvent;
          yield parsed;
          if (parsed.type === 'done') return;
        } catch {
          //
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function getMessages(
  ctx: OrionClientContext,
  params: SdkListMessagesParams,
): Promise<SdkListMessagesResponse> {
  const search = new URLSearchParams();
  if (params.page != null) search.set('page', String(params.page));
  if (params.limit != null) search.set('limit', String(params.limit));
  if (params.sender) search.set('sender', params.sender);
  if (params.contentType) search.set('contentType', params.contentType);
  const url = `${ctx.getBaseUrl()}/v1/sdk/messages/${search.toString() ? `?${search}` : ''}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { ...ctx.getHeaders(), 'X-Chat-Id': params.chatId },
  });
  const parsed = await parseJsonSafe<Record<string, unknown>>(res);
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
