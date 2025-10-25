import { useMemo } from 'react';

interface StoryInputProps {
  value: string;
  onChange: (value: string) => void;
  onGenerate: () => void;
  loading: boolean;
  disabled?: boolean;
  error?: string | null;
}

const StoryInput = ({ value, onChange, onGenerate, loading, disabled, error }: StoryInputProps) => {
  const wordCount = useMemo(() => value.trim().length, [value]);
  const canGenerate = value.trim().length >= 12 && !loading && !disabled;

  return (
    <section className="panel story-input">
      <header className="panel__header">
        <div>
          <p className="eyebrow">故事开头情节</p>
          <h2 className="panel__title">写下灵感，让情绪树开始生长</h2>
        </div>
        <span className="chip chip--ghost">{wordCount} 字符</span>
      </header>
      <div className="panel__body">
        <textarea
          className="story-input__textarea"
          placeholder="例如：午夜的城市陷入停电，只有一把旧吉他还在寻找光的节拍..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={5}
          spellCheck={false}
        />
        {error ? <p className="panel__error">{error}</p> : null}
      </div>
      <footer className="panel__footer">
        <button
          className="btn btn--primary"
          onClick={onGenerate}
          disabled={!canGenerate}
        >
          {loading ? '生成中...' : '生成情感分支'}
        </button>
        <p className="footnote">至少输入 12 个字符即可开始创作</p>
      </footer>
    </section>
  );
};

export default StoryInput;
