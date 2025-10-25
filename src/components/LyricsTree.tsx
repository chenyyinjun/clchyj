import type { LyricsTreeNode } from '../types/lyrics';

interface LyricsTreeProps {
  data: LyricsTreeNode | null;
}

const renderNode = (node: LyricsTreeNode, depth = 0) => {
  const accentStyle = node.accentColor ? { borderColor: node.accentColor } : undefined;
  return (
    <li key={node.id} className={`lyrics-tree__node lyrics-tree__node--${node.type}`}>
      <div className="lyrics-tree__card" style={accentStyle}>
        <span className="lyrics-tree__depth">{depth === 0 ? '◎' : depth}</span>
        <div className="lyrics-tree__content">
          <p className="lyrics-tree__label">{node.label}</p>
          {node.subtitle ? <p className="lyrics-tree__subtitle">{node.subtitle}</p> : null}
        </div>
      </div>
      {node.children?.length ? (
        <ul className="lyrics-tree__children">
          {node.children.map((child) => renderNode(child, depth + 1))}
        </ul>
      ) : null}
    </li>
  );
};

const LyricsTree = ({ data }: LyricsTreeProps) => {
  if (!data) {
    return (
      <section className="panel lyrics-tree">
        <header className="panel__header">
          <div>
            <p className="eyebrow">歌词发展路径</p>
            <h2 className="panel__title">待生成</h2>
          </div>
        </header>
        <div className="lyrics-tree__empty">
          <p>当你生成情感分支后，歌词树会在这里萌发并动态生长。</p>
        </div>
      </section>
    );
  }
  return (
    <section className="panel lyrics-tree">
      <header className="panel__header">
        <div>
          <p className="eyebrow">歌词发展路径</p>
          <h2 className="panel__title">情绪树的分形生长</h2>
        </div>
      </header>
      <div className="lyrics-tree__viewport">
        <ul className="lyrics-tree__root">{renderNode(data)}</ul>
      </div>
    </section>
  );
};

export default LyricsTree;
