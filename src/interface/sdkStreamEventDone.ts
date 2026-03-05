import type { ISdkMessageSendResponseData } from './sdkMessageSendResponseData';

export interface ISdkStreamEventDone {
  type: 'done';
  data?: ISdkMessageSendResponseData;
}
