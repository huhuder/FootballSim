// 球员核心类型定义

export type Position = 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'LW' | 'RW' | 'ST';

export const POSITIONS: Position[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST'];

export const POSITION_NAMES: Record<Position, string> = {
  GK: '门将', CB: '中后卫', LB: '左后卫', RB: '右后卫',
  CDM: '后腰', CM: '中前卫', CAM: '前腰',
  LM: '左中场', RM: '右中场', LW: '左边锋', RW: '右边锋', ST: '前锋',
};

// 属性分类
export interface PhysicalAttr {
  stamina: number;    // 体能
  strength: number;   // 力量
  speed: number;      // 速度
  agility: number;    // 敏捷
}

export interface TechnicalAttr {
  shooting: number;   // 射门
  passing: number;    // 传球
  dribbling: number;  // 盘带
  tackling: number;   // 抢断
  heading: number;    // 头球
  firstTouch: number; // 停球
  crossing: number;   // 传中
  finishing: number;  // 终结
}

export interface MentalAttr {
  composure: number;  // 冷静
  vision: number;     // 视野
  positioning: number;// 站位
  leadership: number; // 领导力
}

export interface PositionAttr {
  gk: number;         // 门线技术
  distribution: number;// 门将出球
  sweeper: number;    // 清道夫
  cb: number;         // 中卫
  fb: number;         // 边卫
  dm: number;         // 后腰
  cm: number;         // 中前卫
  am: number;         // 前腰
  wing: number;       // 边锋
  cf: number;         // 中锋
}

export interface HiddenAttr {
  injuryProneness: number;  // 伤病倾向 (越高越易伤)
  contractAmbition: number; // 合同野心 (越高越难谈)
  bigGame: number;           // 大赛发挥 (越高越能抗压)
  morale: number;            // 士气 (动态)
}

export interface DynamicAttr {
  form: number;       // 近期状态 1-20
  fitness: number;    // 体能储备 1-20
  morale: number;     // 当前士气 1-20
}

export interface Player {
  id: string;
  name: string;
  age: number;
  nationality: string;
  position: Position;
  physical: PhysicalAttr;
  technical: TechnicalAttr;
  mental: MentalAttr;
  positionAttr: PositionAttr;
  hidden: HiddenAttr;
  dynamic: DynamicAttr;
  ovr: number;
  potential: number;   // 潜力值 1-20
  value: number;        // 身价（万欧元）
  wage: number;         // 周薪（万欧元）
  clubId: string | null;
  contractUntil: number;// 合同到期赛季
  isRealPlayer: boolean;
  generatedAt: number;  // 生成时间戳
  xp?: number;           // 当前经验值
  level?: number;        // 成长等级
}
