// 统计面板组件 - 用于展示球队/球员关键数据

import React from 'react';
import './StatPanel.css';

interface StatItem {
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
}

interface StatPanelProps {
  title?: string;
  stats: StatItem[];
  columns?: 2 | 3 | 4;
  compact?: boolean;
}

const StatPanel: React.FC<StatPanelProps> = ({ title, stats, columns = 3, compact }) => {
  return (
    <div className={`stat-panel ${compact ? 'stat-panel--compact' : ''}`}>
      {title && <div className="stat-panel__title">{title}</div>}
      <div className={`stat-panel__grid stat-panel__grid--${columns}`}>
        {stats.map((stat, i) => (
          <div key={i} className={`stat-panel__item ${stat.highlight ? 'stat-panel__item--highlight' : ''}`}>
            <span className="stat-panel__value">{stat.value}</span>
            <span className="stat-panel__label">{stat.label}</span>
            {stat.sub && <span className="stat-panel__sub">{stat.sub}</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatPanel;
