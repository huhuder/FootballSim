// 经营页面骨架

import React from 'react';
import type { Identity } from '../stores/game-store';
import Card from '../components/Card';
import StatPanel from '../components/StatPanel';

interface Props {
  identity: Identity;
}

const ManagePage: React.FC<Props> = ({ identity }) => {
  if (identity === 'club') {
    return (
      <div className="page-content">
        <section className="page-section">
          <StatPanel
            title="财务概览"
            stats={[
              { label: '预算', value: '--', highlight: true },
              { label: '薪资总额', value: '--' },
              { label: '收入(月)', value: '--' },
              { label: '支出(月)', value: '--' },
              { label: '门票收入', value: '--' },
              { label: '赞助收入', value: '--' },
            ]}
          />
        </section>
        <section className="page-section">
          <Card title="设施管理">
            <div className="placeholder-text">训练设施、青训营、医疗团队管理将在后续批次实现</div>
          </Card>
        </section>
        <section className="page-section">
          <Card title="董事会目标">
            <div className="placeholder-text">赛季目标、预算审批将在后续批次实现</div>
          </Card>
        </section>
      </div>
    );
  }

  // 经纪公司模式
  return (
    <div className="page-content">
      <section className="page-section">
        <StatPanel
          title="经纪业务"
          stats={[
            { label: '佣金收入', value: '--', highlight: true },
            { label: '旗下球员', value: '--' },
            { label: '正在谈判', value: '--' },
            { label: '月收入', value: '--' },
          ]}
        />
      </section>
      <section className="page-section">
        <Card title="合同谈判">
          <div className="placeholder-text">合同管理、转会分成将在后续批次实现</div>
        </Card>
      </section>
    </div>
  );
};

export default ManagePage;
