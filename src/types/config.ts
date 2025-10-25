export interface ApiConfig {
  apiUrl: string;
  apiKey: string;
  modelName: string;
}

export interface ApiTestResult {
  success: boolean;
  message: string;
  timestamp: number;
}
