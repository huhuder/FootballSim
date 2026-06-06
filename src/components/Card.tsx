// 通用卡片组件 - 暗金仪表盘风格

import React from 'react';
import './Card.css';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  highlight?: boolean;
  accent?: 'gold' | 'green' | 'red' | 'blue';
}

const Card: React.FC<CardProps> = ({ title, children, className = '', onClick, highlight, accent = 'gold' }) => {
  return (
    <div
      className={`card ${highlight ? 'card--highlight' : ''} card--${accent} ${className}`}
      onClick={onClick}
    >
      {title && <div className="card__title">{title}</div>}
      <div className="card__body">{children}</div>
    </div>
  );
};

export default Card;
