export interface ISdkStreamEventChunk {
  type: 'chunk';
  content?: string;
  source?: string;
}
