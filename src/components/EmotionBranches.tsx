import type { BranchOption, EmotionTone } from '../types/lyrics';
import { EMOTION_PRESETS } from '../types/lyrics';

interface EmotionBranchesProps {
  branches: BranchOption[];
  selectedEmotion: EmotionTone | null;
  onSelect: (emotion: EmotionTone) => void;
  loading: boolean;
}

const EmotionBranches = ({ branches, selectedEmotion, onSelect, loading }: EmotionBranchesProps) => {
  if (!branches.length) {
    return null;
  }
  return (
    <section className="panel emotion-branches">
      <header className="panel__header">
        <div>
          <p className="eyebrow">情感分支</p>
          <h2 className="panel__title">选择一条情绪路径，延展你的故事</h2>
        </div>
      </header>
      <div className="emotion-branches__grid">
        {branches.map((branch) => {
          const preset = EMOTION_PRESETS[branch.emotion];
          const isSelected = branch.emotion === selectedEmotion;
          return (
            <button
              key={branch.id}
              className={`branch-card ${isSelected ? 'branch-card--active' : ''}`}
              onClick={() => onSelect(branch.emotion)}
              disabled={loading}
              style={{ borderColor: preset.accent }}
            >
              <span className="branch-card__emotion" style={{ color: preset.accent }}>
                {preset.label}
              </span>
              <h3 className="branch-card__title">{branch.title}</h3>
              <p className="branch-card__summary">{branch.summary}</p>
              <p className="branch-card__imagery">{branch.imagery}</p>
              <span className="branch-card__cta">{isSelected ? '创作中...' : '选择这一支'}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default EmotionBranches;
