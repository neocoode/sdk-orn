import type { OrionSdkConfig } from '../types';

export function normalizeConfig(
  urlOrConfig: string | OrionSdkConfig,
  projectApiKey?: string,
  agentApiKey?: string,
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
