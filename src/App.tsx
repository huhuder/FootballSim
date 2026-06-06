// 应用主组件 - 游戏初始化 + 页面路由 + 身份切换 + 底部导航

import React, { useCallback, useEffect, useState } from 'react';
import { useGameStore } from './stores/game-store';
import { db } from './db/database';
import { initGameWorld } from './db/game-init';
import type { Club } from './types/club';
import IdentityBar from './components/IdentityBar';
import TabBar from './components/TabBar';
import type { TabId } from './components/TabBar';
import SquadPage from './pages/SquadPage';
import TransferPage from './pages/TransferPage';
import MatchPage from './pages/MatchPage';
import ManagePage from './pages/ManagePage';
import MorePage from './pages/MorePage';
import './pages/pages.css';

const App: React.FC = () => {
  const {
    identity,
    clubId,
    seasonInfo,
    budget,
    wage,
    reputation,
    activeTab,
    gamePhase,
    allClubs,
    toggleIdentity,
    setActiveTab,
    setGamePhase,
    startGame,
    initFromDB,
  } = useGameStore();

  const [isLoading, setIsLoading] = useState(true);
  const [clubOptions, setClubOptions] = useState<Club[]>([]);

  // 启动时检查数据库
  useEffect(() => {
    (async () => {
      try {
        const playerCount = await db.players.count();
        if (playerCount > 0) {
          // 已有存档，恢复状态
          const clubs = await db.clubs.toArray();
          const userClub = clubs[0]; // 第一个俱乐部作为默认
          if (userClub) {
            initFromDB(userClub, clubs, playerCount);
            setClubOptions(clubs);
          } else {
            setGamePhase('init');
            setClubOptions(clubs);
          }
        } else {
          // 无数据：先生成世界用于选择俱乐部
          const world = await initGameWorld({ playerCount: 1000 });
          setClubOptions(world.clubs);
          setGamePhase('init');
        }
      } catch (err) {
        console.error('初始化失败:', err);
        setGamePhase('init');
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const handleSelectClub = useCallback((club: Club) => {
    startGame(club, 1000);
  }, [startGame]);

  const handleTabChange = useCallback((tab: TabId) => {
    setActiveTab(tab);
  }, [setActiveTab]);

  const clubName = clubId ? `俱乐部 #${clubId.slice(0, 6)}` : '未选择俱乐部';

  // 加载中
  if (isLoading) {
    return (
      <div className="app">
        <div className="init-screen">
          <div className="init-card">
            <h1 className="init-title">深度模拟器</h1>
            <p className="init-sub">正在生成足球世界...</p>
            <div className="init-loader" />
          </div>
        </div>
      </div>
    );
  }

  // 初始化 - 选择俱乐部
  if (gamePhase === 'init') {
    return (
      <div className="app">
        <div className="init-screen">
          <div className="init-card">
            <h1 className="init-title">深度模拟器</h1>
            <p className="init-sub">选择你的俱乐部</p>
            <div className="club-grid">
              {clubOptions.filter(c => c.tier <= 2).map(club => (
                <button
                  key={club.id}
                  className="club-option"
                  onClick={() => handleSelectClub(club)}
                >
                  <div className="club-option__name">{club.name}</div>
                  <div className="club-option__meta">
                    <span>{club.league}</span>
                    <span>{club.nation}</span>
                  </div>
                  <div className="club-option__stats">
                    <span>OVR {club.avgOvr}</span>
                    <span>预算 {club.budget}万</span>
                    <span>T{club.tier}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 正常游戏界面
  const renderPage = () => {
    switch (activeTab) {
      case 'squad':
        return <SquadPage identity={identity} />;
      case 'transfer':
        return <TransferPage identity={identity} />;
      case 'match':
        return <MatchPage />;
      case 'manage':
        return <ManagePage identity={identity} />;
      case 'more':
        return <MorePage />;
      default:
        return <SquadPage identity={identity} />;
    }
  };

  return (
    <div className="app">
      <IdentityBar
        identity={identity}
        onToggle={toggleIdentity}
        clubName={clubName}
        seasonInfo={seasonInfo}
        budget={budget}
        wage={wage}
        reputation={reputation}
      />
      <main className="app__body">
        {renderPage()}
      </main>
      <TabBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        identity={identity}
      />
    </div>
  );
};

export default App;
