import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { ApiConfig, ApiTestResult } from '../types/config';
import { testApiConnection } from '../services/apiClient';

interface ApiConfigContextValue {
  config: ApiConfig;
  updateConfig: (partial: Partial<ApiConfig>) => void;
  resetConfig: () => void;
  testConnection: (override?: ApiConfig) => Promise<ApiTestResult>;
  isTesting: boolean;
  lastTestResult?: ApiTestResult;
}

const DEFAULT_CONFIG: ApiConfig = {
  apiUrl: '',
  apiKey: '',
  modelName: '',
};

const CONFIG_STORAGE_KEY = 'brutalist-music-config';
const API_KEY_STORAGE_KEY = 'brutalist-music-secret';

const ConfigContext = createContext<ApiConfigContextValue | undefined>(undefined);

const safeParse = (value: string | null) => {
  if (!value) return null;
  try {
    return JSON.parse(value) as ApiConfig;
  } catch (error) {
    console.warn('解析配置失败，将重置为默认值。', error);
    return null;
  }
};

const decodeKey = (value: string | null) => {
  if (!value) return '';
  try {
    return atob(value);
  } catch (error) {
    console.warn('API Key 解码失败，将忽略存储的密钥。', error);
    return '';
  }
};

const readStoredConfig = (): ApiConfig => {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;
  const stored = safeParse(localStorage.getItem(CONFIG_STORAGE_KEY));
  const decodedKey = decodeKey(localStorage.getItem(API_KEY_STORAGE_KEY));
  return {
    ...DEFAULT_CONFIG,
    ...stored,
    apiKey: decodedKey,
  };
};

const persistConfig = (config: ApiConfig) => {
  if (typeof window === 'undefined') return;
  const { apiKey, ...rest } = config;
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(rest));
  try {
    localStorage.setItem(API_KEY_STORAGE_KEY, btoa(apiKey));
  } catch (error) {
    console.warn('API Key 编码失败，未写入本地存储。', error);
  }
};

interface ProviderProps {
  children: ReactNode;
}

export const ApiConfigProvider = ({ children }: ProviderProps) => {
  const [config, setConfig] = useState<ApiConfig>(() => readStoredConfig());
  const [isTesting, setIsTesting] = useState(false);
  const [lastTestResult, setLastTestResult] = useState<ApiTestResult>();

  useEffect(() => {
    persistConfig(config);
  }, [config]);

  const updateConfig = useCallback((partial: Partial<ApiConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
  }, []);

  const testConnection = useCallback(
    async (override?: ApiConfig) => {
      setIsTesting(true);
      try {
        const targetConfig = override ?? config;
        const result = await testApiConnection(targetConfig);
        const payload: ApiTestResult = {
          timestamp: Date.now(),
          ...result,
        };
        setLastTestResult(payload);
        return payload;
      } finally {
        setIsTesting(false);
      }
    },
    [config],
  );

  const value = useMemo<ApiConfigContextValue>(
    () => ({ config, updateConfig, resetConfig, testConnection, isTesting, lastTestResult }),
    [config, updateConfig, resetConfig, testConnection, isTesting, lastTestResult],
  );

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
};

export const useApiConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useApiConfig 必须在 ApiConfigProvider 内使用');
  }
  return context;
};
