export default interface AiSettingModel {
  isEnabled: boolean;
  provider: 'Anthropic' | 'OpenAI' | 'Ollama' | 'Mock' | string;
  apiKey?: string;
  hasApiKey?: boolean;
  baseUrl?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  timeoutSeconds: number;
  enableResponseCache: boolean;
  cacheDurationMinutes: number;
  imageProvider: 'Gemini' | 'OpenAI' | 'OpenAICompatible' | 'Mock' | string;
  imageApiKey?: string;
  hasImageApiKey?: boolean;
  imageBaseUrl?: string;
  imageModel: string;
  imageTimeoutSeconds: number;
}

export interface TestAiConnectionRequest {
  target?: 'text' | 'image';
  provider?: string;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  timeoutSeconds?: number;
}
