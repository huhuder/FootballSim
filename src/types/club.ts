// 俱乐部类型定义

export interface Club {
  id: string;
  name: string;
  nation: string;
  league: string;
  tier: number;         // 1=顶级 2=次级 3=低级
  reputation: number;   // 声望 1-20
  budget: number;        // 转会预算（万欧元）
  wageBudget: number;    // 薪资预算（万欧元/周）
  wage: number;          // 当前总周薪（万欧元）
  avgOvr: number;        // 球队平均 OVR
  stadium: string;
  capacity: number;
  trainingLevel: number; // 训练设施 1-20
  youthLevel: number;    // 青训 1-20
  players: string[];     // 球员 ID 列表
  color: string;         // 主色
}

export interface ClubTierConfig {
  tier: number;
  label: string;
  minReputation: number;
  maxReputation: number;
  budgetRange: [number, number];
  wageRange: [number, number];
  trainingRange: [number, number];
  youthRange: [number, number];
}
