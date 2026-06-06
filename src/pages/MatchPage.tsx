// 赛事页面骨架

import React from 'react';
import Card from '../components/Card';
import StatPanel from '../components/StatPanel';

const MatchPage: React.FC = () => {
  return (
    <div className="page-content">
      <section className="page-section">
        <Card title="联赛积分榜">
          <div className="placeholder-text">积分榜表格将在后续批次实现</div>
        </Card>
      </section>
      <section className="page-section">
        <Card title="赛程">
          <div className="placeholder-text">赛程列表、比赛画面将在后续批次实现</div>
        </Card>
      </section>
      <section className="page-section">
        <StatPanel
          title="赛季数据"
          stats={[
            { label: '排名', value: '--' },
            { label: '积分', value: '--' },
            { label: '胜', value: '--' },
            { label: '平', value: '--' },
            { label: '负', value: '--' },
            { label: '净胜球', value: '--' },
            { label: '进球', value: '--' },
            { label: '失球', value: '--' },
          ]}
        />
      </section>
    </div>
  );
};

export default MatchPage;
