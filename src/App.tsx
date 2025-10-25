import { NavLink, Route, Routes } from 'react-router-dom';
import HomePage from './pages/Home';
import ApiConfigPage from './pages/ApiConfig';
import './App.css';

const App = () => {
  return (
    <div className="app-shell">
      <div className="app-shell__background" aria-hidden />
      <header className="app-shell__header">
        <div className="brand">
          <span className="brand__block">BRUTAL</span>
          <span className="brand__text">音乐造景机</span>
        </div>
        <nav className="app-shell__nav">
          <NavLink
            end
            to="/"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
          >
            创作空间
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
          >
            API 配置
          </NavLink>
        </nav>
      </header>
      <main className="app-shell__main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/settings" element={<ApiConfigPage />} />
        </Routes>
      </main>
      <footer className="app-shell__footer">
        <p>粗野主义界面 · 动态树形歌词 · 即时交互体验</p>
      </footer>
    </div>
  );
};

export default App;
