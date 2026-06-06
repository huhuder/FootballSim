// 更多页面骨架

import React from 'react';
import Card from '../components/Card';

const MorePage: React.FC = () => {
  return (
    <div className="page-content">
      <section className="page-section">
        <Card title="存档管理">
          <div className="placeholder-text">存档/读档、自动保存将在后续批次实现</div>
        </Card>
      </section>
      <section className="page-section">
        <Card title="设置">
          <div className="placeholder-text">游戏速度、声音、显示设置将在后续批次实现</div>
        </Card>
      </section>
      <section className="page-section">
        <Card title="关于">
          <div className="help-text">
            Football Director Simulator v0.1.0
          </div>
          <div className="help-text">
            深度足球模拟器 · 暗金仪表盘主题
          </div>
        </Card>
      </section>
    </div>
  );
};

export default MorePage;
