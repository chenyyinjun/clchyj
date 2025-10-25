export type EmotionTone = 'sadness' | 'joyful' | 'passionate';

export interface BranchOption {
  id: string;
  emotion: EmotionTone;
  title: string;
  summary: string;
  imagery: string;
}

export interface GeneratedLyrics {
  emotion: EmotionTone;
  theme: string;
  verses: string[];
}

export interface LyricsTreeNode {
  id: string;
  label: string;
  subtitle?: string;
  type: 'story' | 'emotion' | 'lyrics';
  accentColor?: string;
  children: LyricsTreeNode[];
}

export const EMOTION_PRESETS: Record<EmotionTone, { label: string; accent: string; description: string } > = {
  sadness: {
    label: '悲伤',
    accent: '#5B5FC7',
    description: '低沉抒情，缓缓铺陈情绪起伏',
  },
  joyful: {
    label: '欢快',
    accent: '#FF7B54',
    description: '明亮跳跃，呈现轻盈与希望',
  },
  passionate: {
    label: '激昂',
    accent: '#00A884',
    description: '势如破竹，冲破重压的力量感',
  },
};
