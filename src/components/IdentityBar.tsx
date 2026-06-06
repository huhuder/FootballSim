// 顶部身份切换栏 - 暗金仪表盘

import React from 'react';
import type { Identity } from '../stores/game-store';
import './IdentityBar.css';

interface IdentityBarProps {
  identity: Identity;
  onToggle: () => void;
  clubName?: string;
  seasonInfo?: string;
  budget?: number;
  wage?: number;
  reputation?: number;
}

const IdentityBar: React.FC<IdentityBarProps> = ({
  identity,
  onToggle,
  clubName = '未选择俱乐部',
  seasonInfo = '2024/25 赛季',
  budget = 0,
  wage = 0,
  reputation = 0,
}) => {
  const isClub = identity === 'club';

  return (
    <header className="identity-bar">
      <div className="identity-bar__main">
        <div className="identity-bar__mode">
          <button
            className={`identity-bar__tab ${isClub ? 'identity-bar__tab--active' : ''}`}
            onClick={() => !isClub && onToggle()}
          >
            俱乐部
          </button>
          <button
            className={`identity-bar__tab ${!isClub ? 'identity-bar__tab--active' : ''}`}
            onClick={() => isClub && onToggle()}
          >
            经纪公司
          </button>
        </div>
        <div className="identity-bar__info">
          <span className="identity-bar__club">{clubName}</span>
          <span className="identity-bar__season">{seasonInfo}</span>
        </div>
      </div>
      <div className="identity-bar__stats">
        <div className="identity-bar__stat">
          <span className="identity-bar__stat-label">预算</span>
          <span className="identity-bar__stat-value gold">{budget}万</span>
        </div>
        <div className="identity-bar__stat">
          <span className="identity-bar__stat-label">薪资</span>
          <span className="identity-bar__stat-value">{wage}万/周</span>
        </div>
        <div className="identity-bar__stat">
          <span className="identity-bar__stat-label">声望</span>
          <div className="identity-bar__stars">
            {'★'.repeat(Math.min(5, Math.ceil(reputation / 4)))}
            {'☆'.repeat(Math.max(0, 5 - Math.ceil(reputation / 4)))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default IdentityBar;
