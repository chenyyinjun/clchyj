import type { ApiConfig } from '../types/config';
import type { BranchOption, EmotionTone, GeneratedLyrics } from '../types/lyrics';
import { EMOTION_PRESETS } from '../types/lyrics';

const COMPLETIONS_PATH = '/v1/chat/completions';
const EMOTION_KEYS: EmotionTone[] = ['sadness', 'joyful', 'passionate'];

const isEmotionTone = (value: string): value is EmotionTone =>
  EMOTION_KEYS.includes(value as EmotionTone);

const normalizeEmotion = (value: string): EmotionTone =>
  isEmotionTone(value) ? (value as EmotionTone) : 'sadness';

const FALLBACK_SNIPPETS: Record<EmotionTone, { title: string; summary: string; imagery: string[] }> = {
  sadness: {
    title: '雨夜的独白',
    summary: '在霓虹雨幕里回望逝去的光，情绪缓慢滑落。',
    imagery: ['被雨水磨平的霓虹', '昏黄街灯下的影子', '湿润琴弦的颤动'],
  },
  joyful: {
    title: '晨光起舞',
    summary: '太阳跃上窗台，城市与心跳共同点亮。',
    imagery: ['清晨穿城的风', '跳动的斑驳光影', '清脆的脚步声'],
  },
  passionate: {
    title: '燃烧的呼喊',
    summary: '鼓点轰鸣着召唤勇气，灵魂正在破茧。',
    imagery: ['澎湃翻滚的海潮', '电闪雷鸣的穹顶', '火焰脉搏的律动'],
  },
};

const FALLBACK_LYRIC_OPENERS: Record<EmotionTone, string[]> = {
  sadness: [
    '深夜的霓虹慢慢耗尽最后的光',
    '雨水在指尖堆砌模糊的故乡',
    '回忆是沉默的列车，驶向不可抵达的地方',
  ],
  joyful: [
    '晨风推开窗，跃进心口的欢畅',
    '脚步在街角铺陈跳跃的音浪',
    '未来像炙热的光束，从掌心直冲云上',
  ],
  passionate: [
    '鼓点击碎夜的荒凉，燃起赤诚渴望',
    '雷鸣划破天空，我们迎风怒吼奔忙',
    '信念锻造的火焰，正把阴霾烧成光',
  ],
};

const stripJsonFence = (value: string) => {
  const trimmed = value.trim();
  if (trimmed.startsWith('```')) {
    const withoutFirstLine = trimmed.split('\n').slice(1).join('\n');
    const codeContent = withoutFirstLine.replace(/```$/m, '').trim();
    return codeContent;
  }
  return trimmed;
};

const ensureTrailingSlash = (url: string) => (url.endsWith('/') ? url.slice(0, -1) : url);

const resolveCompletionEndpoint = (apiUrl: string) => {
  if (!apiUrl) return '';
  if (apiUrl.includes('chat/completions')) {
    return apiUrl;
  }
  const sanitized = ensureTrailingSlash(apiUrl);
  return `${sanitized}${COMPLETIONS_PATH}`;
};

const buildHeaders = (config: ApiConfig) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey) {
    headers.Authorization = `Bearer ${config.apiKey}`;
  }
  return headers;
};

const parseJsonContent = (raw: string) => {
  try {
    return JSON.parse(stripJsonFence(raw));
  } catch (error) {
    return null;
  }
};

const fallbackBranches = (storyIntro: string): BranchOption[] => {
  const storyHint = storyIntro.trim() ? storyIntro.trim() : '故事';
  return EMOTION_KEYS.map((emotion) => {
    const preset = FALLBACK_SNIPPETS[emotion];
    return {
      id: emotion,
      emotion,
      title: preset.title,
      summary: `${preset.summary} 灵感源自：${storyHint.slice(0, 36)}...`,
      imagery: preset.imagery.join('、'),
    };
  });
};

const fallbackLyrics = (emotion: EmotionTone, storyIntro: string): GeneratedLyrics => {
  const baseLines = FALLBACK_LYRIC_OPENERS[emotion];
  const storySnippet = storyIntro.trim() ? storyIntro.trim() : '那故事的开端';
  const addOn = [
    `把${storySnippet.slice(0, 24)}的片段编织进旋律中央`,
    '让节奏带着情绪在声浪里回响',
    '把未竟的梦想，在副歌里恣意张扬',
  ];
  return {
    emotion,
    theme: FALLBACK_SNIPPETS[emotion].title,
    verses: [...baseLines, ...addOn],
  };
};

export const fetchEmotionBranches = async (
  config: ApiConfig,
  storyIntro: string,
): Promise<BranchOption[]> => {
  const endpoint = resolveCompletionEndpoint(config.apiUrl);
  if (!endpoint || !config.apiKey || !config.modelName) {
    return fallbackBranches(storyIntro);
  }

  try {
    const body = {
      model: config.modelName,
      temperature: 0.8,
      messages: [
        {
          role: 'system',
          content:
            '你是一位粗野主义风格的中文歌词创作者。只返回 JSON 数据，不要额外描述。',
        },
        {
          role: 'user',
          content: `根据以下故事开头生成三个情感分支（悲伤、欢快、激昂）。为每个分支给出 title、summary 和 imagery（用中文逗号分隔的意象名词列表）。请返回 JSON，格式为 {"branches": [{"emotion": "sadness" | "joyful" | "passionate", "title": "", "summary": "", "imagery": ""}] }。故事开头：${storyIntro}`,
        },
      ],
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(config),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败：${response.status}`);
    }

    const data = await response.json();
    const content: string | undefined = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('未获取到有效响应内容');
    }

    const parsed = parseJsonContent(content);
    const rawBranches = Array.isArray(parsed?.branches) ? parsed.branches : [];
    if (!rawBranches.length) {
      throw new Error('响应格式不符合预期');
    }

    return rawBranches.map((branch: Partial<BranchOption> & { emotion?: string; imagery?: string | string[] }) => {
      const emotion = normalizeEmotion(branch.emotion ?? '');
      const preset = FALLBACK_SNIPPETS[emotion];
      const imageryText = Array.isArray(branch.imagery)
        ? branch.imagery.join('、')
        : branch.imagery ?? preset.imagery.join('、');
      return {
        id: emotion,
        emotion,
        title: branch.title ?? preset.title,
        summary: branch.summary ?? preset.summary,
        imagery: imageryText,
      } satisfies BranchOption;
    });
  } catch (error) {
    console.warn('调用硅基流动 API 获取分支失败，使用本地兜底数据。', error);
    return fallbackBranches(storyIntro);
  }
};

export const generateLyrics = async (
  config: ApiConfig,
  storyIntro: string,
  emotion: EmotionTone,
): Promise<GeneratedLyrics> => {
  const endpoint = resolveCompletionEndpoint(config.apiUrl);
  if (!endpoint || !config.apiKey || !config.modelName) {
    return fallbackLyrics(emotion, storyIntro);
  }

  try {
    const body = {
      model: config.modelName,
      temperature: 0.85,
      messages: [
        {
          role: 'system',
          content:
            '你是一位擅长粗野主义视觉语言的中文音乐创作者。请输出 JSON 数据，不要包含额外文本。',
        },
        {
          role: 'user',
          content: `以${EMOTION_PRESETS[emotion].label}情绪创作歌词。请参考故事开头：${storyIntro}。输出 JSON：{"theme": "", "verses": ["第1句", "第2句", ...] }，每句字数不超过20个汉字。`,
        },
      ],
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(config),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败：${response.status}`);
    }

    const data = await response.json();
    const content: string | undefined = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('未获取到有效响应内容');
    }
    const parsed = parseJsonContent(content);
    const verses = Array.isArray(parsed?.verses) ? parsed.verses.map((line: unknown) => String(line)) : [];
    if (!verses.length) {
      throw new Error('响应格式不符合预期');
    }
    return {
      emotion,
      theme: typeof parsed?.theme === 'string' && parsed.theme.trim().length
        ? parsed.theme
        : EMOTION_PRESETS[emotion].label,
      verses,
    };
  } catch (error) {
    console.warn('调用硅基流动 API 生成歌词失败，使用本地兜底数据。', error);
    return fallbackLyrics(emotion, storyIntro);
  }
};

export const testApiConnection = async (config: ApiConfig): Promise<{ success: boolean; message: string } > => {
  const endpoint = resolveCompletionEndpoint(config.apiUrl);
  if (!endpoint) {
    return { success: false, message: '请先填写有效的 API 地址。' };
  }
  if (!config.apiKey) {
    return { success: false, message: '请先填写 API Key。' };
  }
  if (!config.modelName) {
    return { success: false, message: '请先填写模型名称。' };
  }
  try {
    const body = {
      model: config.modelName,
      messages: [
        {
          role: 'user',
          content: '测试连通性，请简要回答「OK」。',
        },
      ],
      max_tokens: 5,
      temperature: 0,
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(config),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const content: string | undefined = data?.choices?.[0]?.message?.content;
    if (content && /ok/i.test(content)) {
      return { success: true, message: '连接成功，API 返回 OK。' };
    }
    return { success: true, message: '连接成功。' };
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return { success: false, message: `连接失败：${message}` };
  }
};
