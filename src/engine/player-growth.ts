// 球员成长引擎 - 比赛经验 + 属性成长

import type { Player } from '../types/player';
import type { PlayerMatchXP } from '../types/season';

/** XP 成长配置 */
const GROWTH_CONFIG = {
  /** 基础出场 XP */
  baseParticipationXP: 10,
  /** 每分钟额外 XP */
  perMinuteXP: 0.5,
  /** 进球 XP */
  goalBonus: 8,
  /** 助攻 XP */
  assistBonus: 5,
  /** 比赛评分乘数 */
  ratingMultiplier: 0.5,
  /** 训练设施乘数 (facility/20) */
  facilityMultiplier: 0.05,
  /** 年龄因子：17-21 增长最快 */
  ageGrowthBonus: (age: number) => {
    if (age <= 20) return 1.5;
    if (age <= 24) return 1.2;
    if (age <= 27) return 1.0;
    if (age <= 30) return 0.7;
    return 0.3;
  },
  /** 升级所需 XP */
  xpToLevel: (currentLevel: number) => Math.round(100 + currentLevel * 15),
};

/**
 * 生成单场比赛的球员经验
 */
export function generateMatchXP(
  homePlayers: Player[],
  awayPlayers: Player[],
  events: { type: string; playerId: string; minute: number }[],
  homeClubId: string,
  awayClubId: string,
): PlayerMatchXP[] {
  const xpList: PlayerMatchXP[] = [];

  // 统计每个球员的数据
  const stats: Record<string, { goals: number; assists: number; minutes: number }> = {};

  // 所有参赛球员初始上场时间 (估算)
  const allPlayers = [...homePlayers.slice(0, 11), ...awayPlayers.slice(0, 11)];
  for (const p of allPlayers) {
    stats[p.id] = { goals: 0, assists: 0, minutes: 85 + Math.floor(Math.random() * 10) };
  }

  // 替补球员 (12-18 号)
  const subPlayers = [...homePlayers.slice(11, 18), ...awayPlayers.slice(11, 18)];
  for (const p of subPlayers) {
    if (Math.random() < 0.6) {
      stats[p.id] = { goals: 0, assists: 0, minutes: 10 + Math.floor(Math.random() * 25) };
    }
  }

  for (const e of events) {
    if (!stats[e.playerId]) continue;
    if (e.type === 'goal') stats[e.playerId].goals++;
    if (e.type === 'assist') stats[e.playerId].assists++;
  }

  for (const [playerId, s] of Object.entries(stats)) {
    const player = allPlayers.find(p => p.id === playerId) ?? subPlayers.find(p => p.id === playerId);
    if (!player) continue;

    const baseXP = GROWTH_CONFIG.baseParticipationXP
      + s.minutes * GROWTH_CONFIG.perMinuteXP
      + s.goals * GROWTH_CONFIG.goalBonus
      + s.assists * GROWTH_CONFIG.assistBonus;

    const ageBonus = GROWTH_CONFIG.ageGrowthBonus(player.age);

    // 比赛评分 (1-10)
    const rating = Math.min(10, Math.max(1,
      5 + (s.goals * 1.5) + (s.assists * 0.8) + (s.minutes / 90 * 2) + (Math.random() - 0.4) * 1.5
    ));

    const xpGained = Math.round(baseXP * ageBonus * (1 + (rating - 5) * 0.1));

    xpList.push({
      playerId,
      xpGained,
      minutesPlayed: s.minutes,
      goals: s.goals,
      assists: s.assists,
      rating: Math.round(rating * 10) / 10,
    });
  }

  return xpList;
}

/**
 * 应用 XP 到球员属性
 * 返回更新后的球员和是否有属性升级
 */
export function applyXPToPlayer(player: Player, xpGained: number): { player: Player; levelUp: boolean } {
  const updated = { ...player };
  updated.xp = (updated.xp ?? 0) + xpGained;

  let levelUp = false;
  const needed = GROWTH_CONFIG.xpToLevel(updated.level ?? 1);

  while (updated.xp >= needed) {
    updated.xp -= needed;
    updated.level = (updated.level ?? 1) + 1;
    levelUp = true;

    // 属性提升
    updated.ovr = Math.min(20, updated.ovr + 1);
    updated.physical = { ...updated.physical };
    adjustedGrowth(updated);
  }

  return { player: updated, levelUp };
}

/** 根据位置和潜力微调成长属性 */
function adjustedGrowth(player: Player): void {
  const growthTargets = getGrowthTargets(player.position);
  const totalSlots = growthTargets.length;

  // 每次升级随机提升 1-2 个相关属性 1 点
  const boosts = 1 + (Math.random() < 0.3 ? 1 : 0);
  for (let i = 0; i < boosts; i++) {
    const target = growthTargets[Math.floor(Math.random() * totalSlots)];
    const [category, attr] = target;

    const cat = player[category as keyof Pick<Player, 'physical' | 'technical' | 'mental'>];
    if (cat && typeof cat === 'object') {
      const data = cat as unknown as Record<string, unknown>;
      const attrValue = data[attr];
      if (typeof attrValue === 'number' && attrValue < 20) {
        data[attr] = Math.min(20, attrValue + 1);
      }
    }
  }
}

/** 获取各位置的核心成长属性 */
function getGrowthTargets(position: string): [string, string][] {
  const targets: Record<string, [string, string][]> = {
    GK: [['physical', 'agility'], ['physical', 'strength'], ['technical', 'passing'], ['mental', 'composure']],
    CB: [['physical', 'strength'], ['physical', 'stamina'], ['technical', 'tackling'], ['mental', 'composure']],
    LB: [['physical', 'speed'], ['physical', 'stamina'], ['technical', 'tackling'], ['technical', 'passing']],
    RB: [['physical', 'speed'], ['physical', 'stamina'], ['technical', 'tackling'], ['technical', 'passing']],
    CDM: [['physical', 'strength'], ['technical', 'tackling'], ['technical', 'passing'], ['mental', 'composure']],
    CM: [['physical', 'stamina'], ['technical', 'passing'], ['technical', 'dribbling'], ['mental', 'composure']],
    CAM: [['technical', 'dribbling'], ['technical', 'passing'], ['technical', 'shooting'], ['mental', 'composure']],
    LM: [['physical', 'speed'], ['technical', 'dribbling'], ['technical', 'passing'], ['physical', 'stamina']],
    RM: [['physical', 'speed'], ['technical', 'dribbling'], ['technical', 'passing'], ['physical', 'stamina']],
    LW: [['physical', 'speed'], ['technical', 'dribbling'], ['technical', 'shooting'], ['physical', 'agility']],
    RW: [['physical', 'speed'], ['technical', 'dribbling'], ['technical', 'shooting'], ['physical', 'agility']],
    ST: [['technical', 'shooting'], ['physical', 'speed'], ['physical', 'strength'], ['mental', 'composure']],
  };
  return targets[position] ?? [['physical', 'stamina'], ['technical', 'passing']];
}
