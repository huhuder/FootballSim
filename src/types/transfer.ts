// 转会市场类型

export type TransferStatus = 'none' | 'listed' | 'negotiating' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export type NegotiationRound = {
  round: number;
  fromClubId: string;
  toClubId: string;
  offer: number;
  counterOffer?: number;
  status: 'pending' | 'accepted' | 'rejected' | 'counter';
  note?: string;
};

export interface TransferListing {
  id: string;
  playerId: string;
  fromClubId: string;
  askingPrice: number;
  status: TransferStatus;
  listedAt: number;
  interestedClubs: string[];
  negotiations: NegotiationRound[];
  finalPrice?: number;
  toClubId?: string;
  completedAt?: number;
}

export interface ScoutReport {
  id: string;
  playerId: string;
  scoutLevel: number;     // 球探等级影响准确度
  timestamp: number;
  // 可见属性（受球探等级影响，隐藏属性以范围呈现）
  ovrEstimate: number;
  potentialEstimate: number;
  physicalSummary: string;
  technicalSummary: string;
  mentalSummary: string;
  hiddenHints: string[];  // 隐藏属性的模糊提示
  estimatedValue: number;
  recommendation: 'highly_recommend' | 'recommend' | 'neutral' | 'not_recommended';
}
