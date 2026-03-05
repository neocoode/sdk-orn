import type { OrionClientContext } from './context';
import { parseJsonSafe } from '../utils/parseJsonSafe';
import type {
  SdkListChatsParams,
  SdkListChatsResponse,
  SdkDetailsResponse,
  SdkCreateChatResponse,
  SdkClearChatResponse,
  SdkDeleteChatResponse,
  SdkRenameChatResponse,
} from '../types';

export async function getChats(
  ctx: OrionClientContext,
  params?: SdkListChatsParams,
): Promise<SdkListChatsResponse> {
  const search = new URLSearchParams();
  if (params?.page != null) search.set('page', String(params.page));
  if (params?.limit != null) search.set('limit', String(params.limit));
  const qs = search.toString();
  const url = `${ctx.getBaseUrl()}/v1/sdk/chats/${qs ? `?${qs}` : ''}`;
  const res = await fetch(url, { method: 'GET', headers: ctx.getHeaders() });
  const parsed = await parseJsonSafe<Record<string, unknown>>(res);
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

export async function getDetails(ctx: OrionClientContext): Promise<SdkDetailsResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/details/`;
  const res = await fetch(url, { method: 'GET', headers: ctx.getHeaders() });
  const parsed = await parseJsonSafe<SdkDetailsResponse>(res);
  if ('error' in parsed) return { success: false, error: parsed.error };
  const data = parsed.data;
  if (!res.ok) {
    return { success: false, error: data.error ?? `HTTP ${res.status}` };
  }
  return data;
}

export async function createChat(ctx: OrionClientContext): Promise<SdkCreateChatResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/chat/create/`;
  const res = await fetch(url, { method: 'POST', headers: ctx.getHeaders() });
  const data = (await res.json()) as SdkCreateChatResponse;
  if (!res.ok) {
    return { success: false, error: data.error ?? `HTTP ${res.status}` };
  }
  return data;
}

export async function clearChat(
  ctx: OrionClientContext,
  chatId: string,
): Promise<SdkClearChatResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/chat/clear/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { ...ctx.getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId }),
  });
  const data = (await res.json()) as SdkClearChatResponse;
  if (!res.ok) {
    return { success: false, error: data.error ?? `HTTP ${res.status}` };
  }
  return data;
}

export async function deleteChat(
  ctx: OrionClientContext,
  chatId: string,
): Promise<SdkDeleteChatResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/chat/delete/`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { ...ctx.getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId }),
  });
  const data = (await res.json()) as SdkDeleteChatResponse;
  if (!res.ok) {
    return { success: false, error: data.error ?? `HTTP ${res.status}` };
  }
  return data;
}

export async function renameChat(
  ctx: OrionClientContext,
  chatId: string,
  title: string,
): Promise<SdkRenameChatResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/chat/rename/`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { ...ctx.getHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId, title }),
  });
  const data = (await res.json()) as SdkRenameChatResponse;
  if (!res.ok) {
    return { success: false, error: data.error ?? `HTTP ${res.status}` };
  }
  return data;
}
