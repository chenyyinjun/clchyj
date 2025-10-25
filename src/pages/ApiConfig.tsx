import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useApiConfig } from '../context/ConfigContext';
import type { ApiConfig } from '../types/config';

const ApiConfigPage = () => {
  const { config, updateConfig, resetConfig, testConnection, isTesting, lastTestResult } = useApiConfig();
  const [formState, setFormState] = useState<ApiConfig>(config);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setFormState(config);
  }, [config]);

  const isDirty = useMemo(
    () =>
      formState.apiUrl !== config.apiUrl ||
      formState.apiKey !== config.apiKey ||
      formState.modelName !== config.modelName,
    [config.apiKey, config.apiUrl, config.modelName, formState.apiKey, formState.apiUrl, formState.modelName],
  );

  const handleChange = (field: keyof ApiConfig) => (event: FormEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value;
    setFormState((prev) => ({ ...prev, [field]: value }));
    setStatusMessage(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateConfig(formState);
    setStatusMessage('配置已保存。API Key 已安全写入浏览器本地存储。');
  };

  const handleReset = () => {
    resetConfig();
    setStatusMessage('配置已重置。');
  };

  const handleTest = async () => {
    const result = await testConnection(formState);
    setStatusMessage(result.message);
  };

  return (
    <div className="page page--config">
      <section className="panel">
        <header className="panel__header">
          <div>
            <p className="eyebrow">硅基流动 API 配置</p>
            <h2 className="panel__title">连接你的模型，驱动实时歌词生成</h2>
          </div>
          {lastTestResult ? (
            <span className={`chip chip--${lastTestResult.success ? 'success' : 'warning'}`}>
              {lastTestResult.success ? '最近测试成功' : '最近测试失败'} ·
              {new Date(lastTestResult.timestamp).toLocaleTimeString()}
            </span>
          ) : null}
        </header>
        <form className="form" onSubmit={handleSubmit}>
          <label className="form__item">
            <span className="form__label">API 地址</span>
            <input
              className="form__input"
              type="url"
              required
              placeholder="https://api.siliconflow.cn"
              value={formState.apiUrl}
              onInput={handleChange('apiUrl')}
            />
            <span className="form__hint">填写基础域名或完整的 chat/completions 接口地址</span>
          </label>
          <label className="form__item">
            <span className="form__label">API Key</span>
            <input
              className="form__input"
              type="password"
              required
              placeholder="sk-xxxx..."
              value={formState.apiKey}
              onInput={handleChange('apiKey')}
            />
            <span className="form__hint">密钥仅保存在本机 localStorage，用于后续请求凭证</span>
          </label>
          <label className="form__item">
            <span className="form__label">大模型名称</span>
            <input
              className="form__input"
              type="text"
              required
              placeholder="silicon-large-creative"
              value={formState.modelName}
              onInput={handleChange('modelName')}
            />
            <span className="form__hint">例如 siliconflow/chatglm3-6b 或其他可用模型名称</span>
          </label>
          <div className="form__actions">
            <button type="submit" className="btn btn--primary" disabled={!isDirty}>
              保存配置
            </button>
            <button type="button" className="btn btn--outline" onClick={handleReset}>
              重置
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handleTest}
              disabled={isTesting}
            >
              {isTesting ? '测试中...' : '测试连接'}
            </button>
          </div>
        </form>
        {statusMessage ? <p className="panel__status">{statusMessage}</p> : null}
      </section>
      <section className="panel panel--secondary">
        <header className="panel__header">
          <p className="eyebrow">使用说明</p>
          <h2 className="panel__title">无需注册，一键接入即可匿名体验</h2>
        </header>
        <ul className="guideline-list">
          <li>填写有效的 API 地址、Key 和模型名称后即可使用全部功能。</li>
          <li>所有请求都直接在浏览器中完成，不会经过第三方服务器。</li>
          <li>未配置 API 时，系统会提供离线素材，让你先体验交互流程。</li>
        </ul>
      </section>
    </div>
  );
};

export default ApiConfigPage;
