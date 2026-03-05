export interface IOrionSdkConfig {
  baseUrl: string;
  clientApiKey: string;
  agentApiKey: string;
  agentId?: string;
  requireLogin?: boolean;
  getGeoJson?: () => string;
  getIdentifyCli?: () => string;
}
