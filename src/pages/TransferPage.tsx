// 转会页面骨架

import React from 'react';
import type { Identity } from '../stores/game-store';
import Card from '../components/Card';
import StatPanel from '../components/StatPanel';

interface Props {
  identity: Identity;
}

const TransferPage: React.FC<Props> = ({ identity }) => {
  return (
    <div className="page-content">
      <section className="page-section">
        <Card title="转会市场">
          <div className="placeholder-text">转会列表、搜索筛选将在后续批次实现</div>
        </Card>
      </section>
      <section className="page-section">
        <StatPanel
          title="转会窗概览"
          stats={[
            { label: '剩余预算', value: '--', highlight: true },
            { label: '已经周数', value: '--' },
            { label: '完成转会', value: '--' },
            { label: '出售球员', value: '--' },
            { label: '净支出', value: '--' },
          ]}
        />
      </section>
      <section className="page-section">
        <Card title="球探报告">
          <div className="placeholder-text">球探报告列表将在后续批次实现</div>
        </Card>
      </section>
    </div>
  );
};

export default TransferPage;
