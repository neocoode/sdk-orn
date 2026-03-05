import type { OrionClientContext } from './context';
import type { SdkFeedbackRequest, SdkFeedbackResponse } from '../types';

export async function sendFeedback(
  ctx: OrionClientContext,
  payload: SdkFeedbackRequest,
): Promise<SdkFeedbackResponse> {
  const url = `${ctx.getBaseUrl()}/v1/sdk/messages/feedback/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: ctx.getHeaders(),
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
