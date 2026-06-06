// 球员卡片组件 - 紧凑版

import React, { useState } from 'react';
import type { Player } from '../types/player';
import { POSITION_NAMES } from '../types/player';
import './PlayerCard.css';

interface PlayerCardProps {
  player: Player;
  onClick?: (player: Player) => void;
  showDetails?: boolean;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player, onClick, showDetails: initialShow }) => {
  const [expanded, setExpanded] = useState(initialShow ?? false);

  const ovrClass = player.ovr >= 16 ? 'ovr-badge--high' : player.ovr >= 11 ? 'ovr-badge--mid' : 'ovr-badge--low';

  const handleClick = () => {
    setExpanded(!expanded);
    onClick?.(player);
  };

  return (
    <div className={`player-card ${expanded ? 'player-card--expanded' : ''}`} onClick={handleClick}>
      <div className="player-card__header">
        <div className={`ovr-badge ${ovrClass}`}>{player.ovr}</div>
        <div className="player-card__info">
          <div className="player-card__name">{player.name}</div>
          <div className="player-card__meta">
            <span className="player-card__position">{POSITION_NAMES[player.position]}</span>
            <span className="player-card__age">{player.age}岁</span>
            <span className="player-card__nationality">{player.nationality}</span>
          </div>
        </div>
        <div className="player-card__value">{player.value}万</div>
      </div>

      {expanded && (
        <div className="player-card__details">
          <div className="player-card__attr-row">
            <div className="player-card__attr-group">
              <span className="player-card__attr-label">身体</span>
              <div className="player-card__attr-bars">
                <AttrBar label="体能" value={player.physical.stamina} />
                <AttrBar label="力量" value={player.physical.strength} />
                <AttrBar label="速度" value={player.physical.speed} />
                <AttrBar label="敏捷" value={player.physical.agility} />
              </div>
            </div>
            <div className="player-card__attr-group">
              <span className="player-card__attr-label">技术</span>
              <div className="player-card__attr-bars">
                <AttrBar label="射门" value={player.technical.shooting} />
                <AttrBar label="传球" value={player.technical.passing} />
                <AttrBar label="盘带" value={player.technical.dribbling} />
                <AttrBar label="抢断" value={player.technical.tackling} />
              </div>
            </div>
          </div>
          <div className="player-card__footer">
            <span>潜力 {player.potential}</span>
            <span>周薪 {player.wage}万</span>
            <span>合同至 {(player.contractUntil ?? 2024) + 1}赛季</span>
          </div>
        </div>
      )}
    </div>
  );
};

// 属性条子组件
const AttrBar: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="attr-bar">
    <span className="attr-bar__label">{label}</span>
    <div className="attr-bar__track">
      <div
        className={`attr-bar__fill ${value >= 15 ? 'attr-bar__fill--high' : value >= 10 ? 'attr-bar__fill--mid' : 'attr-bar__fill--low'}`}
        style={{ width: `${(value / 20) * 100}%` }}
      />
    </div>
    <span className="attr-bar__num">{value}</span>
  </div>
);

export default PlayerCard;
