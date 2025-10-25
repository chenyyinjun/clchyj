import type { EmotionTone } from '../types/lyrics';
import { EMOTION_PRESETS } from '../types/lyrics';

interface LyricsStreamProps {
  lines: string[];
  isGenerating: boolean;
  activeEmotion: EmotionTone | null;
  theme?: string;
}

const LyricsStream = ({ lines, isGenerating, activeEmotion, theme }: LyricsStreamProps) => {
  const emotionPreset = activeEmotion ? EMOTION_PRESETS[activeEmotion] : null;

  return (
    <section className="panel lyrics-stream">
      <header className="panel__header">
        <div>
          <p className="eyebrow">实时歌词</p>
          <h2 className="panel__title">
            {emotionPreset ? `${emotionPreset.label} · ${theme ?? '现场即兴'}` : '等待选择情感分支'}
          </h2>
        </div>
        {emotionPreset ? (
          <span className="chip" style={{ backgroundColor: emotionPreset.accent }}>{emotionPreset.description}</span>
        ) : null}
      </header>
      <div className="lyrics-stream__content">
        {lines.length === 0 ? (
          <div className="lyrics-stream__placeholder">
            <p>
              {isGenerating
                ? '节奏正在成形，请稍候...'
                : '选择一条情绪分支，歌词将在此处实时生成'}
            </p>
          </div>
        ) : (
          <ol className="lyrics-stream__list">
            {lines.map((line, index) => (
              <li key={`${line}-${index}`} className="lyrics-stream__line">
                <span className="lyrics-stream__bullet">{index + 1}</span>
                <span className="lyrics-stream__text">{line}</span>
              </li>
            ))}
          </ol>
        )}
        {isGenerating ? <div className="lyrics-stream__progress" aria-hidden /> : null}
      </div>
    </section>
  );
};

export default LyricsStream;
