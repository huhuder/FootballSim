// 俱乐部生成器 - 扩展至 48 俱乐部，覆盖 3 级联赛

import type { Club, ClubTierConfig } from '../types/club';
import { db } from './database';

const TIER_CONFIGS: ClubTierConfig[] = [
  { tier: 1, label: '超级联赛', minReputation: 16, maxReputation: 20, budgetRange: [4000, 9000], wageRange: [100, 300], trainingRange: [17, 20], youthRange: [15, 20] },
  { tier: 2, label: '冠军联赛', minReputation: 10, maxReputation: 16, budgetRange: [800, 4000], wageRange: [30, 120], trainingRange: [10, 17], youthRange: [8, 16] },
  { tier: 3, label: '发展联赛', minReputation: 2, maxReputation: 10, budgetRange: [50, 800], wageRange: [5, 40], trainingRange: [3, 10], youthRange: [2, 8] },
];

export function getTierConfig(tier: number): ClubTierConfig {
  return TIER_CONFIGS.find(t => t.tier === tier) ?? TIER_CONFIGS[2];
}

/** 48 俱乐部定义：12 超联 + 16 冠联 + 20 发联 */
const CLUB_DEFS = [
  // ========== Tier 1: 超级联赛 (12) ==========
  { name: '红狮竞技', nation: '英格兰', league: '超级联赛', tier: 1, stadium: '狮子公园球场', capacity: 76000 },
  { name: '曼城联合', nation: '英格兰', league: '超级联赛', tier: 1, stadium: '联合体育场', capacity: 55000 },
  { name: '蓝军突击', nation: '英格兰', league: '超级联赛', tier: 1, stadium: '蓝桥球场', capacity: 42000 },
  { name: '皇家马德里竞技', nation: '西班牙', league: '超级联赛', tier: 1, stadium: '伯纳乌竞技场', capacity: 81000 },
  { name: '巴塞罗那天空', nation: '西班牙', league: '超级联赛', tier: 1, stadium: '诺坎普', capacity: 99300 },
  { name: '慕尼黑雄狮', nation: '德国', league: '超级联赛', tier: 1, stadium: '安联竞技场', capacity: 75000 },
  { name: '黄色旋风', nation: '德国', league: '超级联赛', tier: 1, stadium: '信号公园', capacity: 81300 },
  { name: '黑剑士', nation: '意大利', league: '超级联赛', tier: 1, stadium: '圣西罗球场', capacity: 80000 },
  { name: '斑马军团', nation: '意大利', league: '超级联赛', tier: 1, stadium: '安联球场', capacity: 41500 },
  { name: '巴黎荣耀', nation: '法国', league: '超级联赛', tier: 1, stadium: '王子公园', capacity: 48700 },
  { name: '橙衣雄狮', nation: '荷兰', league: '超级联赛', tier: 1, stadium: '阿姆斯特丹竞技场', capacity: 55600 },
  { name: '桑巴荣耀', nation: '巴西', league: '超级联赛', tier: 1, stadium: '马拉卡纳', capacity: 78800 },

  // ========== Tier 2: 冠军联赛 (16) ==========
  { name: '枪手荣耀', nation: '英格兰', league: '冠军联赛', tier: 2, stadium: '荣耀球场', capacity: 60700 },
  { name: '白鹿巷热刺', nation: '英格兰', league: '冠军联赛', tier: 2, stadium: '白鹿巷球场', capacity: 62800 },
  { name: '太妃糖', nation: '英格兰', league: '冠军联赛', tier: 2, stadium: '古迪逊公园', capacity: 39500 },
  { name: '海港之星', nation: '西班牙', league: '冠军联赛', tier: 2, stadium: '梅斯塔利亚', capacity: 49400 },
  { name: '塞维利亚之光', nation: '西班牙', league: '冠军联赛', tier: 2, stadium: '皮斯胡安', capacity: 43800 },
  { name: '红牛冲锋', nation: '德国', league: '冠军联赛', tier: 2, stadium: '红牛竞技场', capacity: 42000 },
  { name: '蓝鹰展翅', nation: '意大利', league: '冠军联赛', tier: 2, stadium: '奥林匹克', capacity: 70600 },
  { name: '白色芭蕾', nation: '法国', league: '冠军联赛', tier: 2, stadium: '路易二世球场', capacity: 18500 },
  { name: '河床战士', nation: '阿根廷', league: '冠军联赛', tier: 2, stadium: '纪念碑球场', capacity: 84000 },
  { name: '红色奇迹', nation: '中国', league: '冠军联赛', tier: 2, stadium: '工人体育场', capacity: 68000 },
  { name: '龙之队', nation: '中国', league: '冠军联赛', tier: 2, stadium: '天河体育中心', capacity: 60000 },
  { name: '武士之魂', nation: '日本', league: '冠军联赛', tier: 2, stadium: '埼玉竞技场', capacity: 63700 },
  { name: '太极虎', nation: '韩国', league: '冠军联赛', tier: 2, stadium: '首尔世界杯球场', capacity: 66700 },
  { name: '袋鼠冲锋', nation: '澳大利亚', league: '冠军联赛', tier: 2, stadium: '悉尼竞技场', capacity: 45500 },
  { name: '枫叶荣耀', nation: '加拿大', league: '冠军联赛', tier: 2, stadium: '多伦多球场', capacity: 30000 },
  { name: '鹰击长空', nation: '美国', league: '冠军联赛', tier: 2, stadium: '洛杉矶体育场', capacity: 27000 },

  // ========== Tier 3: 发展联赛 (20) ==========
  { name: '绿色长城', nation: '中国', league: '发展联赛', tier: 3, stadium: '奥体中心', capacity: 45000 },
  { name: '东北虎', nation: '中国', league: '发展联赛', tier: 3, stadium: '长春体育场', capacity: 38000 },
  { name: '珠江浪潮', nation: '中国', league: '发展联赛', tier: 3, stadium: '越秀山体育场', capacity: 32000 },
  { name: '西部牛仔', nation: '美国', league: '发展联赛', tier: 3, stadium: '达拉斯球场', capacity: 22000 },
  { name: '沙漠之狐', nation: '埃及', league: '发展联赛', tier: 3, stadium: '开罗国际体育场', capacity: 74000 },
  { name: '雄鹰战士', nation: '尼日利亚', league: '发展联赛', tier: 3, stadium: '拉各斯球场', capacity: 25000 },
  { name: '波斯铁骑', nation: '伊朗', league: '发展联赛', tier: 3, stadium: '阿扎迪体育场', capacity: 78000 },
  { name: '星月军团', nation: '土耳其', league: '发展联赛', tier: 3, stadium: '伊斯坦布尔球场', capacity: 52000 },
  { name: '喀尔巴阡山鹰', nation: '罗马尼亚', league: '发展联赛', tier: 3, stadium: '布加勒斯特球场', capacity: 55000 },
  { name: '巴尔干雄鹰', nation: '塞尔维亚', league: '发展联赛', tier: 3, stadium: '红星体育场', capacity: 53000 },
  { name: '百慕大三角', nation: '墨西哥', league: '发展联赛', tier: 3, stadium: '阿兹特克球场', capacity: 87000 },
  { name: '安第斯之鹰', nation: '哥伦比亚', league: '发展联赛', tier: 3, stadium: '波哥大球场', capacity: 36000 },
  { name: '印加战士', nation: '秘鲁', league: '发展联赛', tier: 3, stadium: '利马国家体育场', capacity: 50000 },
  { name: '海湾之星', nation: '沙特阿拉伯', league: '发展联赛', tier: 3, stadium: '利雅得球场', capacity: 25000 },
  { name: '高加索之盾', nation: '俄罗斯', league: '发展联赛', tier: 3, stadium: '莫斯科竞技场', capacity: 45000 },
  { name: '北欧海盗', nation: '瑞典', league: '发展联赛', tier: 3, stadium: '斯德哥尔摩球场', capacity: 30000 },
  { name: '凯尔特勇士', nation: '苏格兰', league: '发展联赛', tier: 3, stadium: '凯尔特公园', capacity: 60400 },
  { name: '郁金香风暴', nation: '荷兰', league: '发展联赛', tier: 3, stadium: '鹿特丹球场', capacity: 51000 },
  { name: '比利时红魔', nation: '比利时', league: '发展联赛', tier: 3, stadium: '布鲁塞尔球场', capacity: 28000 },
  { name: '瑞士军刀', nation: '瑞士', league: '发展联赛', tier: 3, stadium: '苏黎世球场', capacity: 26000 },
];

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateId(): string {
  return `club_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function generateClubs(): Club[] {
  return CLUB_DEFS.map((def) => {
    const config = getTierConfig(def.tier);
    return {
      id: generateId(),
      name: def.name,
      nation: def.nation,
      league: def.league,
      tier: def.tier,
      reputation: randomInRange(config.minReputation, config.maxReputation),
      budget: randomInRange(config.budgetRange[0], config.budgetRange[1]),
      wageBudget: randomInRange(config.wageRange[0], config.wageRange[1]),
      stadium: def.stadium,
      capacity: def.capacity,
      trainingLevel: randomInRange(config.trainingRange[0], config.trainingRange[1]),
      youthLevel: randomInRange(config.youthRange[0], config.youthRange[1]),
      players: [],
      wage: 0,
      avgOvr: 0,
      color: '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0'),
    };
  });
}

export async function seedClubs(): Promise<Club[]> {
  const clubs = generateClubs();
  await db.clubs.clear();
  await db.clubs.bulkPut(clubs);
  return clubs;
}
