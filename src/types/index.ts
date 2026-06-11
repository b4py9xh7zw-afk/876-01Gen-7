export interface DimensionScores {
  structured: number;
  demeanor: number;
  policy: number;
  adaptability: number;
}

export interface Examiner {
  id: string;
  name: string;
  password: string;
  groupId: string;
}

export interface Candidate {
  id: string;
  name: string;
  examNumber: string;
  idCardSuffix: string;
  groupId: string;
  isAbsent: boolean;
  scorePublished: boolean;
}

export interface ScoreRecord {
  id: string;
  examinerId: string;
  candidateId: string;
  scores: DimensionScores;
  total: number;
  submittedAt: string;
}

export interface Avoidance {
  id: string;
  examinerId: string;
  candidateId: string;
  reason: string;
}

export interface Appeal {
  id: string;
  candidateId: string;
  reason: string;
  submittedAt: string;
  status: 'pending' | 'reviewed' | 'rejected';
}

export interface InterviewGroup {
  id: string;
  name: string;
  order: number;
}

export interface FinalScore {
  candidateId: string;
  avgStructured: number;
  avgDemeanor: number;
  avgPolicy: number;
  avgAdaptability: number;
  finalTotal: number;
  rank: number;
  published: boolean;
}

export type UserRole = 'examiner' | 'admin' | 'candidate';

export interface LoginUser {
  role: UserRole;
  id: string;
  name: string;
}
