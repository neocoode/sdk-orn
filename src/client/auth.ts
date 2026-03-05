import type { OrionClientContext } from './context';
import type { SdkAuthUser, SdkAuthLoginResponse, SdkAuthMeResponse } from '../types';

export async function loginEmail(
  ctx: OrionClientContext,
  email: string,
  password: string,
): Promise<SdkAuthLoginResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/auth/login/email/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
    body: JSON.stringify({ email, password }),
  });
  const raw = (await res.json()) as {
    token?: string;
    user?: SdkAuthUser;
    error?: string;
    message?: string;
  };
  if (res.ok && raw?.token) {
    ctx.setSessionToken(raw.token);
    return { success: true, data: { token: raw.token, user: raw.user! } };
  }
  if (!res.ok) {
    return { success: false, error: raw?.error ?? raw?.message ?? `HTTP ${res.status}` };
  }
  return { success: false, error: raw?.error ?? 'Resposta inválida' };
}

export async function loginGoogle(
  ctx: OrionClientContext,
  idToken: string,
): Promise<SdkAuthLoginResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/auth/login/google/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
    body: JSON.stringify({ idToken }),
  });
  const raw = (await res.json()) as {
    token?: string;
    user?: SdkAuthUser;
    error?: string;
    message?: string;
  };
  if (res.ok && raw?.token) {
    ctx.setSessionToken(raw.token);
    return { success: true, data: { token: raw.token, user: raw.user! } };
  }
  if (!res.ok) {
    return { success: false, error: raw?.error ?? raw?.message ?? `HTTP ${res.status}` };
  }
  return { success: false, error: raw?.error ?? 'Resposta inválida' };
}

export async function register(
  ctx: OrionClientContext,
  email: string,
  password: string,
  name?: string,
): Promise<SdkAuthLoginResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/auth/register/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
    body: JSON.stringify({ email, password, name: name ?? '' }),
  });
  const raw = (await res.json()) as {
    token?: string;
    user?: SdkAuthUser;
    error?: string;
    message?: string;
  };
  if (res.ok && raw?.token) {
    ctx.setSessionToken(raw.token);
    return { success: true, data: { token: raw.token, user: raw.user! } };
  }
  if (!res.ok) {
    return { success: false, error: raw?.error ?? raw?.message ?? `HTTP ${res.status}` };
  }
  return { success: false, error: raw?.error ?? 'Resposta inválida' };
}

export async function logout(ctx: OrionClientContext): Promise<{ success: boolean; error?: string }> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/auth/logout/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
  });
  ctx.setSessionToken(null);
  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    return { success: false, error: data.error ?? `HTTP ${res.status}` };
  }
  return { success: true };
}

export async function getMe(ctx: OrionClientContext): Promise<SdkAuthMeResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/auth/me/`;
  const res = await fetch(url, { method: 'GET', headers: ctx.getHeaders() });
  const raw = (await res.json()) as SdkAuthUser | { error?: string; message?: string };
  if (res.ok && raw && 'id' in raw) {
    return { success: true, data: raw as SdkAuthUser };
  }
  const err = raw as { error?: string; message?: string };
  return { success: false, error: err?.error ?? err?.message ?? `HTTP ${res.status}` };
}
