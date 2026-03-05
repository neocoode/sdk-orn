import type { ISdkStreamEventChunk } from './sdkStreamEventChunk';
import type { ISdkStreamEventItem } from './sdkStreamEventItem';
import type { ISdkStreamEventStatus } from './sdkStreamEventStatus';
import type { ISdkStreamEventDone } from './sdkStreamEventDone';
import type { ISdkStreamEventError } from './sdkStreamEventError';

export type TSdkStreamEvent =
  | ISdkStreamEventChunk
  | ISdkStreamEventItem
  | ISdkStreamEventStatus
  | ISdkStreamEventDone
  | ISdkStreamEventError;
