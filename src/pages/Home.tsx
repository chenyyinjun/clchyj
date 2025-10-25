import { useEffect, useMemo, useState } from 'react';
import StoryInput from '../components/StoryInput';
import EmotionBranches from '../components/EmotionBranches';
import LyricsStream from '../components/LyricsStream';
import LyricsTree from '../components/LyricsTree';
import { useApiConfig } from '../context/ConfigContext';
import type { BranchOption, EmotionTone, LyricsTreeNode } from '../types/lyrics';
import { EMOTION_PRESETS } from '../types/lyrics';
import { fetchEmotionBranches, generateLyrics } from '../services/apiClient';

const MIN_STORY_LENGTH = 12;

const HomePage = () => {
  const { config } = useApiConfig();
  const [storyIntro, setStoryIntro] = useState('');
  const [storyError, setStoryError] = useState<string | null>(null);
  const [branchLoading, setBranchLoading] = useState(false);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionTone | null>(null);
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false);
  const [targetLyrics, setTargetLyrics] = useState<string[]>([]);
  const [renderedLyrics, setRenderedLyrics] = useState<string[]>([]);
  const [activeTheme, setActiveTheme] = useState<string>('');
  const [treeData, setTreeData] = useState<LyricsTreeNode | null>(null);

  const configReady = useMemo(
    () => Boolean(config.apiUrl && config.apiKey && config.modelName),
    [config.apiKey, config.apiUrl, config.modelName],
  );

  const handleStoryChange = (value: string) => {
    setStoryIntro(value);
    if (storyError) {
      setStoryError(null);
    }
  };

  const handleGenerateBranches = async () => {
    if (storyIntro.trim().length < MIN_STORY_LENGTH) {
      setStoryError('再多写一点点故事开头，至少 12 个字符。');
      return;
    }
    setStoryError(null);
    setBranchLoading(true);
    setSelectedEmotion(null);
    setIsGeneratingLyrics(false);
    setBranches([]);
    setTreeData(null);
    setTargetLyrics([]);
    setRenderedLyrics([]);
    setActiveTheme('');
    try {
      const options = await fetchEmotionBranches(config, storyIntro);
      setBranches(options);
      const root: LyricsTreeNode = {
        id: 'root',
        label: '故事开端',
        subtitle: storyIntro.trim().slice(0, 68),
        type: 'story',
        children: options.map((option) => {
          const preset = EMOTION_PRESETS[option.emotion];
          return {
            id: option.emotion,
            label: `${preset.label} · ${option.title}`,
            subtitle: option.summary,
            type: 'emotion',
            accentColor: preset.accent,
            children: [],
          } satisfies LyricsTreeNode;
        }),
      } satisfies LyricsTreeNode;
      setTreeData(root);
    } catch (error) {
      console.error(error);
      setStoryError('生成情感分支时遇到问题，请稍后再试。');
    } finally {
      setBranchLoading(false);
    }
  };

  const handleSelectEmotion = async (emotion: EmotionTone) => {
    setSelectedEmotion(emotion);
    setIsGeneratingLyrics(true);
    setTargetLyrics([]);
    setRenderedLyrics([]);
    try {
      const result = await generateLyrics(config, storyIntro, emotion);
      setActiveTheme(result.theme);
      setTargetLyrics(result.verses);
      if (!result.verses.length) {
        setIsGeneratingLyrics(false);
      }
    } catch (error) {
      console.error(error);
      setIsGeneratingLyrics(false);
    }
  };

  useEffect(() => {
    if (!selectedEmotion) {
      return;
    }
    if (!targetLyrics.length) {
      setRenderedLyrics([]);
      setTreeData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          children: prev.children.map((child) =>
            child.id === selectedEmotion ? { ...child, children: [] } : child,
          ),
        };
      });
      return;
    }

    setRenderedLyrics([]);
    setTreeData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        children: prev.children.map((child) =>
          child.id === selectedEmotion ? { ...child, children: [] } : child,
        ),
      };
    });

    let step = 0;
    const timer = window.setInterval(() => {
      const line = targetLyrics[step];
      if (!line) {
        window.clearInterval(timer);
        setIsGeneratingLyrics(false);
        return;
      }
      setRenderedLyrics((prev) => [...prev, line]);
      setTreeData((prev) => {
        if (!prev) return prev;
        const treeLines = targetLyrics.slice(0, step + 1).map((currentLine, lineIndex) => ({
          id: `${selectedEmotion}-line-${lineIndex}`,
          label: currentLine,
          type: 'lyrics' as const,
          children: [],
        }));
        return {
          ...prev,
          children: prev.children.map((child) =>
            child.id === selectedEmotion ? { ...child, children: treeLines } : child,
          ),
        };
      });
      step += 1;
      if (step >= targetLyrics.length) {
        window.clearInterval(timer);
        setIsGeneratingLyrics(false);
      }
    }, 620);

    return () => {
      window.clearInterval(timer);
    };
  }, [selectedEmotion, targetLyrics]);

  const branchNotice = useMemo(() => {
    if (configReady) return null;
    return '为了获得真实的 API 生成效果，请前往右上角「API 配置」填入硅基流动接口信息。当前将使用离线灵感素材演示。';
  }, [configReady]);

  return (
    <div className="page page--home">
      {branchNotice ? <div className="banner banner--warning">{branchNotice}</div> : null}
      <div className="grid">
        <div className="grid__column">
          <StoryInput
            value={storyIntro}
            onChange={handleStoryChange}
            onGenerate={handleGenerateBranches}
            loading={branchLoading}
            disabled={isGeneratingLyrics}
            error={storyError}
          />
          <EmotionBranches
            branches={branches}
            selectedEmotion={selectedEmotion}
            onSelect={handleSelectEmotion}
            loading={isGeneratingLyrics}
          />
        </div>
        <div className="grid__column">
          <LyricsStream
            lines={renderedLyrics}
            isGenerating={isGeneratingLyrics}
            activeEmotion={selectedEmotion}
            theme={activeTheme}
          />
          <LyricsTree data={treeData} />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
