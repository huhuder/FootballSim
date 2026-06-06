// 球员生成器 - 程序化生成 + 模板系统

import type { Player, Position, PhysicalAttr, TechnicalAttr, MentalAttr, PositionAttr, HiddenAttr, DynamicAttr } from '../types/player';
import { POSITIONS, POSITION_NAMES } from '../types/player';

// 正态分布采样（Box-Muller）
function normalRandom(mean: number, std: number): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + z * std;
}

function clamp(v: number, min = 1, max = 20): number {
  return Math.round(Math.min(max, Math.max(min, v)));
}

function clampValue(v: number): number {
  return Math.round(Math.min(20000, Math.max(1, v)));
}

// 国籍池（按足球强国比例）
const NATIONALITIES: { name: string; weight: number }[] = [
  { name: '中国', weight: 15 },
  { name: '巴西', weight: 12 },
  { name: '阿根廷', weight: 10 },
  { name: '英格兰', weight: 9 },
  { name: '西班牙', weight: 8 },
  { name: '德国', weight: 8 },
  { name: '法国', weight: 8 },
  { name: '意大利', weight: 7 },
  { name: '荷兰', weight: 6 },
  { name: '葡萄牙', weight: 5 },
  { name: '比利时', weight: 3 },
  { name: '克罗地亚', weight: 2 },
  { name: '乌拉圭', weight: 2 },
  { name: '日本', weight: 2 },
  { name: '韩国', weight: 2 },
  { name: '塞内加尔', weight: 1 },
];

function pickNationality(): string {
  const total = NATIONALITIES.reduce((s, n) => s + n.weight, 0);
  let r = Math.random() * total;
  for (const n of NATIONALITIES) {
    r -= n.weight;
    if (r <= 0) return n.name;
  }
  return '中国';
}

// 名字库
const FIRST_NAMES_CN = ['伟', '强', '磊', '鹏', '军', '勇', '杰', '涛', '明', '华', '浩', '宇', '轩', '阳', '博', '睿', '翔', '峰', '凯', '龙'];
const LAST_NAMES_CN = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '郑'];

const FIRST_NAMES_EU = ['Marco', 'Luca', 'Alex', 'David', 'Carlos', 'Pablo', 'Diego', 'Fernando', 'Juan', 'Pedro', 'Leo', 'Nico', 'Eduardo', 'Rafael', 'Bruno'];
const LAST_NAMES_EU = ['Silva', 'Santos', 'Oliveira', 'Rodriguez', 'Garcia', 'Martinez', 'Lopez', 'Hernandez', 'Gonzalez', 'Perez', 'Sanchez', 'Ramirez', 'Torres', 'Flores', 'Rivera'];

function genChineseName(): string {
  const last = LAST_NAMES_CN[Math.floor(Math.random() * LAST_NAMES_CN.length)];
  const first = FIRST_NAMES_CN[Math.floor(Math.random() * FIRST_NAMES_CN.length)];
  if (Math.random() < 0.3) {
    const first2 = FIRST_NAMES_CN[Math.floor(Math.random() * FIRST_NAMES_CN.length)];
    return last + first2 + first;
  }
  return last + first;
}

function genEuropeanName(): string {
  const first = FIRST_NAMES_EU[Math.floor(Math.random() * FIRST_NAMES_EU.length)];
  const last = LAST_NAMES_EU[Math.floor(Math.random() * LAST_NAMES_EU.length)];
  return first + ' ' + last;
}

function genAsianName(): string {
  if (Math.random() < 0.5) return genChineseName();
  // 日韩名字简化
  const jp = ['田中', '铃木', '佐藤', '渡边', '高桥', '伊藤', '山本', '中村', '小林', '加藤'];
  const jp2 = ['健太', '翔太', '拓海', '大辅', '勇人', '裕太', '翔', '莲', '优', '苍'];
  return jp[Math.floor(Math.random() * jp.length)] + jp2[Math.floor(Math.random() * jp2.length)];
}

function genName(nationality: string): string {
  if (nationality === '中国') return genChineseName();
  if (nationality === '日本' || nationality === '韩国') return genAsianName();
  return genEuropeanName();
}

// 年龄影响系数：巅峰期系数最高
function ageFactor(age: number): number {
  if (age <= 21) return 0.65 + (age - 17) * 0.07;   // 17→21: 0.65→0.93
  if (age <= 27) return 0.93 + (age - 22) * 0.014;   // 22→27: 0.93→1.0
  if (age <= 32) return 1.0 - (age - 28) * 0.03;     // 28→32: 1.0→0.85
  return Math.max(0.55, 0.85 - (age - 33) * 0.04);    // 33+: 0.85→...
}

// 计算 OVR（参考设计文档公式）
function calcOVR(physical: PhysicalAttr, technical: TechnicalAttr, mental: MentalAttr, pos: PositionAttr, position: Position, dynamic: DynamicAttr): number {
  const bodyMean = (physical.stamina + physical.strength + physical.speed + physical.agility) / 4;
  const techMean = (technical.shooting + technical.passing + technical.dribbling + technical.tackling + technical.heading + technical.firstTouch + technical.crossing + technical.finishing) / 8;
  const mentalMean = (mental.composure + mental.vision + mental.positioning + mental.leadership) / 4;
  const posWeight = getPositionWeight(pos, position);
  const dyn = (dynamic.form + dynamic.fitness + dynamic.morale) / 3;
  return Math.round(bodyMean * 0.2 + techMean * 0.3 + mentalMean * 0.15 + posWeight * 0.25 + dyn * 0.1);
}

function getPositionWeight(pa: PositionAttr, position: Position): number {
  switch (position) {
    case 'GK': return (pa.gk * 3 + pa.distribution + pa.sweeper) / 5;
    case 'CB': return (pa.cb * 4 + 10) / 5;
    case 'LB': case 'RB': return (pa.fb * 3 + pa.cb * 0.5 + 10) / 4.5;
    case 'CDM': return (pa.dm * 3 + pa.cm + 10) / 5;
    case 'CM': return (pa.cm * 3 + pa.am + pa.dm * 0.5 + 10) / 5.5;
    case 'CAM': return (pa.am * 3 + pa.cm + 10) / 5;
    case 'LM': case 'RM': return (pa.wing * 2 + pa.cm + pa.fb * 0.5 + 10) / 4.5;
    case 'LW': case 'RW': return (pa.wing * 3 + pa.cf * 0.5 + 10) / 4.5;
    case 'ST': return (pa.cf * 3 + pa.wing * 0.5 + 10) / 4.5;
    default: return 10;
  }
}

// 模板定义
interface PlayerTemplate {
  positions: Position[];
  label: string;
  physicalBase: PhysicalAttr;
  technicalBase: TechnicalAttr;
  mentalBase: MentalAttr;
  positionBase: PositionAttr;
}

const TEMPLATES: PlayerTemplate[] = [
  // 门将
  { positions: ['GK'], label: '清道夫门将',
    physicalBase: { stamina:10, strength:11, speed:10, agility:14 },
    technicalBase: { shooting:2, passing:9, dribbling:4, tackling:3, heading:6, firstTouch:8, crossing:1, finishing:1 },
    mentalBase: { composure:14, vision:10, positioning:14, leadership:10 },
    positionBase: { gk:15, distribution:14, sweeper:16, cb:1, fb:1, dm:1, cm:1, am:1, wing:1, cf:1 },
  },
  { positions: ['GK'], label: '传统门将',
    physicalBase: { stamina:10, strength:14, speed:8, agility:10 },
    technicalBase: { shooting:2, passing:5, dribbling:3, tackling:3, heading:8, firstTouch:6, crossing:1, finishing:1 },
    mentalBase: { composure:14, vision:6, positioning:16, leadership:12 },
    positionBase: { gk:17, distribution:8, sweeper:10, cb:1, fb:1, dm:1, cm:1, am:1, wing:1, cf:1 },
  },
  // 后卫
  { positions: ['CB'], label: '出球中卫',
    physicalBase: { stamina:12, strength:14, speed:10, agility:9 },
    technicalBase: { shooting:4, passing:14, dribbling:7, tackling:14, heading:13, firstTouch:12, crossing:3, finishing:4 },
    mentalBase: { composure:14, vision:14, positioning:15, leadership:12 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:16, fb:5, dm:8, cm:6, am:3, wing:1, cf:3 },
  },
  { positions: ['CB'], label: '清道夫中卫',
    physicalBase: { stamina:10, strength:12, speed:13, agility:11 },
    technicalBase: { shooting:3, passing:10, dribbling:8, tackling:15, heading:10, firstTouch:10, crossing:2, finishing:3 },
    mentalBase: { composure:12, vision:10, positioning:16, leadership:8 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:16, fb:4, dm:6, cm:4, am:2, wing:1, cf:2 },
  },
  { positions: ['CB'], label: '重型中卫',
    physicalBase: { stamina:11, strength:18, speed:7, agility:6 },
    technicalBase: { shooting:3, passing:7, dribbling:4, tackling:16, heading:16, firstTouch:8, crossing:2, finishing:3 },
    mentalBase: { composure:12, vision:7, positioning:14, leadership:14 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:17, fb:2, dm:3, cm:2, am:1, wing:1, cf:3 },
  },
  { positions: ['LB', 'RB'], label: '进攻型边卫',
    physicalBase: { stamina:16, strength:10, speed:15, agility:13 },
    technicalBase: { shooting:6, passing:13, dribbling:13, tackling:11, heading:7, firstTouch:12, crossing:15, finishing:5 },
    mentalBase: { composure:10, vision:13, positioning:12, leadership:7 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:4, fb:16, dm:6, cm:7, am:5, wing:9, cf:2 },
  },
  { positions: ['LB', 'RB'], label: '防守型边卫',
    physicalBase: { stamina:14, strength:13, speed:12, agility:10 },
    technicalBase: { shooting:4, passing:9, dribbling:8, tackling:16, heading:10, firstTouch:9, crossing:9, finishing:3 },
    mentalBase: { composure:11, vision:8, positioning:15, leadership:8 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:8, fb:17, dm:7, cm:4, am:2, wing:5, cf:1 },
  },
  // 中场
  { positions: ['CDM'], label: '防守型后腰',
    physicalBase: { stamina:15, strength:15, speed:9, agility:8 },
    technicalBase: { shooting:5, passing:11, dribbling:7, tackling:17, heading:10, firstTouch:9, crossing:4, finishing:4 },
    mentalBase: { composure:11, vision:9, positioning:16, leadership:10 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:7, fb:2, dm:18, cm:6, am:2, wing:1, cf:1 },
  },
  { positions: ['CDM', 'CM'], label: '拖后组织核心',
    physicalBase: { stamina:13, strength:11, speed:9, agility:10 },
    technicalBase: { shooting:7, passing:17, dribbling:9, tackling:9, heading:6, firstTouch:14, crossing:8, finishing:5 },
    mentalBase: { composure:15, vision:18, positioning:13, leadership:12 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:3, fb:1, dm:14, cm:15, am:8, wing:2, cf:2 },
  },
  { positions: ['CM'], label: '全能中场',
    physicalBase: { stamina:17, strength:12, speed:12, agility:11 },
    technicalBase: { shooting:10, passing:13, dribbling:10, tackling:11, heading:8, firstTouch:11, crossing:8, finishing:9 },
    mentalBase: { composure:11, vision:12, positioning:12, leadership:10 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:4, fb:3, dm:8, cm:18, am:8, wing:4, cf:4 },
  },
  { positions: ['CM', 'CAM'], label: '进攻型中场',
    physicalBase: { stamina:13, strength:9, speed:11, agility:13 },
    technicalBase: { shooting:14, passing:15, dribbling:13, tackling:6, heading:7, firstTouch:14, crossing:9, finishing:13 },
    mentalBase: { composure:12, vision:16, positioning:12, leadership:8 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:3, cm:14, am:17, wing:5, cf:6 },
  },
  { positions: ['CAM'], label: '经典前腰',
    physicalBase: { stamina:10, strength:7, speed:10, agility:14 },
    technicalBase: { shooting:12, passing:17, dribbling:16, tackling:3, heading:5, firstTouch:17, crossing:9, finishing:11 },
    mentalBase: { composure:14, vision:18, positioning:14, leadership:9 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:1, cm:8, am:18, wing:6, cf:4 },
  },
  // 边锋
  { positions: ['LW', 'RW'], label: '速度型边锋',
    physicalBase: { stamina:13, strength:7, speed:19, agility:16 },
    technicalBase: { shooting:9, passing:10, dribbling:17, tackling:3, heading:4, firstTouch:13, crossing:13, finishing:10 },
    mentalBase: { composure:9, vision:10, positioning:9, leadership:4 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:2, dm:1, cm:3, am:6, wing:18, cf:5 },
  },
  { positions: ['LW', 'RW', 'LM', 'RM'], label: '内切边锋',
    physicalBase: { stamina:12, strength:8, speed:15, agility:15 },
    technicalBase: { shooting:14, passing:12, dribbling:17, tackling:3, heading:5, firstTouch:15, crossing:10, finishing:15 },
    mentalBase: { composure:12, vision:12, positioning:10, leadership:5 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:1, cm:5, am:7, wing:18, cf:8 },
  },
  { positions: ['LM', 'RM'], label: '传统边前卫',
    physicalBase: { stamina:15, strength:10, speed:13, agility:11 },
    technicalBase: { shooting:7, passing:13, dribbling:12, tackling:8, heading:6, firstTouch:11, crossing:17, finishing:6 },
    mentalBase: { composure:9, vision:11, positioning:12, leadership:7 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:2, fb:5, dm:4, cm:8, am:5, wing:17, cf:3 },
  },
  // 前锋
  { positions: ['ST'], label: '站桩中锋',
    physicalBase: { stamina:10, strength:19, speed:7, agility:7 },
    technicalBase: { shooting:15, passing:7, dribbling:6, tackling:2, heading:18, firstTouch:12, crossing:3, finishing:16 },
    mentalBase: { composure:13, vision:7, positioning:16, leadership:8 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:1, cm:1, am:1, wing:1, cf:18 },
  },
  { positions: ['ST'], label: '速度型前锋',
    physicalBase: { stamina:12, strength:10, speed:19, agility:15 },
    technicalBase: { shooting:15, passing:8, dribbling:14, tackling:2, heading:8, firstTouch:13, crossing:6, finishing:17 },
    mentalBase: { composure:12, vision:8, positioning:15, leadership:5 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:1, cm:1, am:2, wing:7, cf:18 },
  },
  { positions: ['ST', 'CAM'], label: '影子前锋/九号半',
    physicalBase: { stamina:10, strength:7, speed:13, agility:16 },
    technicalBase: { shooting:16, passing:14, dribbling:16, tackling:2, heading:5, firstTouch:16, crossing:7, finishing:17 },
    mentalBase: { composure:15, vision:16, positioning:14, leadership:6 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:1, cm:4, am:9, wing:8, cf:18 },
  },
  { positions: ['ST'], label: '全能前锋',
    physicalBase: { stamina:13, strength:14, speed:13, agility:11 },
    technicalBase: { shooting:15, passing:12, dribbling:13, tackling:3, heading:13, firstTouch:14, crossing:8, finishing:16 },
    mentalBase: { composure:14, vision:12, positioning:15, leadership:10 },
    positionBase: { gk:1, distribution:1, sweeper:1, cb:1, fb:1, dm:1, cm:4, am:6, wing:5, cf:18 },
  },
];

// 根据位置筛选可用模板
function getTemplatesForPosition(position: Position): PlayerTemplate[] {
  return TEMPLATES.filter(t => t.positions.includes(position));
}

// 生成随机年龄（加权分布：更多年轻球员）
function randomAge(): number {
  const r = Math.random();
  if (r < 0.35) return Math.floor(Math.random() * 5) + 17;   // 17-21
  if (r < 0.70) return Math.floor(Math.random() * 6) + 22;   // 22-27
  if (r < 0.90) return Math.floor(Math.random() * 5) + 28;   // 28-32
  return Math.floor(Math.random() * 6) + 33;                  // 33-38
}

// 生成单个球员
export function generatePlayer(templateIndex?: number): Player {
  const position = POSITIONS[Math.floor(Math.random() * POSITIONS.length)];
  const templates = getTemplatesForPosition(position);
  const template = templateIndex !== undefined ? templates[templateIndex % templates.length] : templates[Math.floor(Math.random() * templates.length)];
  const age = randomAge();
  const factor = ageFactor(age);

  const std = 1.8; // 标准差 ~15% of 12

  const physical: PhysicalAttr = {
    stamina: clamp(normalRandom(template.physicalBase.stamina, std)),
    strength: clamp(normalRandom(template.physicalBase.strength, std)),
    speed: clamp(normalRandom(template.physicalBase.speed, std)),
    agility: clamp(normalRandom(template.physicalBase.agility, std)),
  };

  const technical: TechnicalAttr = {
    shooting: clamp(normalRandom(template.technicalBase.shooting, std)),
    passing: clamp(normalRandom(template.technicalBase.passing, std)),
    dribbling: clamp(normalRandom(template.technicalBase.dribbling, std)),
    tackling: clamp(normalRandom(template.technicalBase.tackling, std)),
    heading: clamp(normalRandom(template.technicalBase.heading, std)),
    firstTouch: clamp(normalRandom(template.technicalBase.firstTouch, std)),
    crossing: clamp(normalRandom(template.technicalBase.crossing, std)),
    finishing: clamp(normalRandom(template.technicalBase.finishing, std)),
  };

  const mental: MentalAttr = {
    composure: clamp(normalRandom(template.mentalBase.composure, std)),
    vision: clamp(normalRandom(template.mentalBase.vision, std)),
    positioning: clamp(normalRandom(template.mentalBase.positioning, std)),
    leadership: clamp(normalRandom(template.mentalBase.leadership, std)),
  };

  const positionAttr: PositionAttr = {
    gk: clamp(normalRandom(template.positionBase.gk, std)),
    distribution: clamp(normalRandom(template.positionBase.distribution, std)),
    sweeper: clamp(normalRandom(template.positionBase.sweeper, std)),
    cb: clamp(normalRandom(template.positionBase.cb, std)),
    fb: clamp(normalRandom(template.positionBase.fb, std)),
    dm: clamp(normalRandom(template.positionBase.dm, std)),
    cm: clamp(normalRandom(template.positionBase.cm, std)),
    am: clamp(normalRandom(template.positionBase.am, std)),
    wing: clamp(normalRandom(template.positionBase.wing, std)),
    cf: clamp(normalRandom(template.positionBase.cf, std)),
  };

  // 年龄因子缩放属性（老将衰退）
  const applyAge = (v: number) => clamp(Math.round(v * factor));

  const hidden: HiddenAttr = {
    injuryProneness: clamp(normalRandom(10, 3)),
    contractAmbition: clamp(normalRandom(10, 3)),
    bigGame: clamp(normalRandom(10, 3)),
    morale: 10,
  };

  const dynamic: DynamicAttr = {
    form: clamp(normalRandom(10, 2)),
    fitness: clamp(normalRandom(14, 2)),
    morale: clamp(normalRandom(10, 2)),
  };

  const agePhysical = { ...physical };
  if (age > 32) {
    agePhysical.speed = clamp(Math.round(physical.speed * factor * 0.9));
    agePhysical.agility = clamp(Math.round(physical.agility * factor * 0.9));
    agePhysical.stamina = clamp(Math.round(physical.stamina * factor * 0.85));
  } else {
    Object.keys(agePhysical).forEach(k => {
      (agePhysical as any)[k] = applyAge((physical as any)[k]);
    });
  }

  const ageTechnical = { ...technical };
  Object.keys(ageTechnical).forEach(k => {
    (ageTechnical as any)[k] = applyAge((technical as any)[k]);
  });

  const ageMental = { ...mental };
  Object.keys(ageMental).forEach(k => {
    (ageMental as any)[k] = clamp(Math.round((mental as any)[k] * (age > 27 ? factor * 0.95 : factor * 1.05)));
  });

  const ovr = calcOVR(agePhysical, ageTechnical, ageMental, positionAttr, position, dynamic);
  const potential = clamp(Math.max(ovr + Math.floor(normalRandom(3, 3)), 5), 1, 20);
  const nationality = pickNationality();

  // 身价估算（基于 OVR 和年龄）
  const baseValue = ovr * ovr * ovr * 0.02; // 万欧元
  const ageMod = age <= 21 ? 1.3 : age <= 27 ? 1.5 : age <= 32 ? 0.8 : 0.3;
  const value = clampValue(baseValue * ageMod);

  return {
    id: `p${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: genName(nationality),
    age,
    nationality,
    position,
    physical: agePhysical,
    technical: ageTechnical,
    mental: ageMental,
    positionAttr,
    hidden,
    dynamic,
    ovr,
    potential,
    value,
    wage: clampValue(value * 0.0005), // 周薪约为身价的 0.05%
    clubId: null,
    contractUntil: 0,
    isRealPlayer: false,
    generatedAt: Date.now(),
  };
}

// 批量生成球员
export function generatePlayers(count: number): Player[] {
  const players: Player[] = [];
  for (let i = 0; i < count; i++) {
    players.push(generatePlayer());
  }
  return players;
}
