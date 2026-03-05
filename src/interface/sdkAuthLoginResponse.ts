import type { ISdkAuthUser } from './sdkAuthUser';

export interface ISdkAuthLoginResponse {
  success: boolean;
  data?: { token: string; user: ISdkAuthUser };
  error?: string;
}
