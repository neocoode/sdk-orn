export interface OrionClientContext {
  getBaseUrl(): string;
  getHeaders(): Record<string, string>;
  setSessionToken(token: string | null): void;
}
