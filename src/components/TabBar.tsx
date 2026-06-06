// 底部导航栏

import React from 'react';
import './TabBar.css';

export type TabId = 'squad' | 'transfer' | 'match' | 'manage' | 'more';

interface Tab {
  id: TabId;
  label: string;
  icon: string; // SVG path d 属性
}

const TABS: Tab[] = [
  { id: 'squad', label: '阵容', icon: 'M12 4a4 4 0 110 8 4 4 0 010-8zm0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4zM10 20h4v1h-4v-1zM6 9a3 3 0 110 6 3 3 0 010-6zm12 0a3 3 0 110 6 3 3 0 010-6z' },
  { id: 'transfer', label: '转会', icon: 'M16 17l-5-5 5-5m-9 10l-5-5 5-5M8 12h16' },
  { id: 'match', label: '赛事', icon: 'M14.5 2L12 6l-2.5 4H4l5 4-2 6 5-3.5L17 20l-2-6 5-4h-5.5z' },
  { id: 'manage', label: '经营', icon: 'M4 6h16M4 12h16M4 18h16M8 2v4M8 18v4M16 2v4M16 18v4' },
  { id: 'more', label: '更多', icon: 'M6 12a2 2 0 11-4 0 2 2 0 014 0zM14 12a2 2 0 11-4 0 2 2 0 014 0zM22 12a2 2 0 11-4 0 2 2 0 014 0z' },
];

interface TabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  identity: 'club' | 'agent';
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange, identity }) => {
  // 根据身份调整标签文案
  const getLabel = (tab: Tab): string => {
    if (identity === 'agent') {
      const agentLabels: Partial<Record<TabId, string>> = {
        squad: '球探',
        manage: '经纪',
      };
      return agentLabels[tab.id] ?? tab.label;
    }
    return tab.label;
  };

  return (
    <nav className="tab-bar">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`tab-bar__item ${activeTab === tab.id ? 'tab-bar__item--active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          <svg className="tab-bar__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d={tab.icon} />
          </svg>
          <span className="tab-bar__label">{getLabel(tab)}</span>
        </button>
      ))}
    </nav>
  );
};

export default TabBar;
