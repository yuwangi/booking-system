import './Header.css';

const Header = ({ isConnected }) => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          <h1 className="app-title">
            <svg className="title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            实时预定系统
          </h1>
          <span className="subtitle">High-Concurrency Real-time Booking</span>
        </div>
        <div className="header-right">
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"></span>
            <span className="status-text">{isConnected ? '实时同步' : '连接中...'}</span>
          </div>
          <div className="user-info">
            <div className="user-avatar">U</div>
            <span className="user-name">演示用户</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
