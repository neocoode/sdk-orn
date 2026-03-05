import type { ISdkAuthUser } from './sdkAuthUser';

export interface ISdkAuthMeResponse {
  success: boolean;
  data?: ISdkAuthUser;
  error?: string;
}
