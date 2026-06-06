// 阵容页面 - 显示球队球员列表

import React, { useEffect, useState } from 'react';
import type { Identity } from '../stores/game-store';
import type { Player } from '../types/player';
import { useGameStore } from '../stores/game-store';
import { db } from '../db/database';
import Card from '../components/Card';
import StatPanel from '../components/StatPanel';
import PlayerCard from '../components/PlayerCard';

interface Props {
  identity: Identity;
}

const SquadPage: React.FC<Props> = ({ identity }) => {
  const userClubId = useGameStore(s => s.userClubId);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!userClubId) {
        setLoading(false);
        return;
      }
      try {
        const all = await db.players
          .where('clubId')
          .equals(userClubId)
          .sortBy('ovr');
        setPlayers(all.reverse()); // 高 OVR 在前
      } catch (err) {
        console.error('加载球员失败:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [userClubId]);

  if (loading) {
    return <div className="page-content"><div className="no-data">加载中...</div></div>;
  }

  // 统计
  const avgOvr = players.length > 0
    ? Math.round(players.reduce((s, p) => s + p.ovr, 0) / players.length)
    : 0;
  const avgAge = players.length > 0
    ? Math.round(players.reduce((s, p) => s + p.age, 0) / players.length)
    : 0;
  const totalWage = players.reduce((s, p) => s + p.wage, 0);
  const gkCount = players.filter(p => p.position === 'GK').length;

  if (identity === 'club') {
    if (players.length === 0) {
      return (
        <div className="page-content">
          <div className="no-data">
            <p>暂无球员数据</p>
            <p className="no-data__hint">请先开始新游戏</p>
          </div>
        </div>
      );
    }

    return (
      <div className="page-content">
        <section className="page-section">
          <StatPanel
            title="阵容概览"
            stats={[
              { label: '球员数', value: String(players.length) },
              { label: '平均年龄', value: `${avgAge}岁` },
              { label: '平均OVR', value: String(avgOvr) },
              { label: '总周薪', value: `${totalWage}万` },
              { label: '门将', value: `${gkCount}人` },
              { label: '阵容评分', value: String(avgOvr) },
            ]}
          />
        </section>

        <section className="page-section">
          <Card title={`球员列表 (${players.length})`}>
            <div className="player-list">
              {players.map(p => (
                <PlayerCard key={p.id} player={p} />
              ))}
            </div>
          </Card>
        </section>
      </div>
    );
  }

  // 经纪人模式 - 旗下球员
  return (
    <div className="page-content">
      <section className="page-section">
        <Card title="旗下球员">
          <div className="placeholder-text">经纪人旗下球员将在后续批次实现</div>
        </Card>
      </section>
      <section className="page-section">
        <Card title="球探网络">
          <StatPanel
            title="覆盖区域"
            stats={[
              { label: '欧洲', value: '--' },
              { label: '南美', value: '--' },
              { label: '亚洲', value: '--' },
            ]}
          />
        </Card>
      </section>
    </div>
  );
};

export default SquadPage;
