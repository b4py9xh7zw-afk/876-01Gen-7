import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Examiner,
  Candidate,
  ScoreRecord,
  Avoidance,
  Appeal,
  InterviewGroup,
  FinalScore,
  DimensionScores,
  LoginUser,
} from '@/types';

const GROUPS: InterviewGroup[] = [
  { id: 'g1', name: '第一面试组', order: 1 },
  { id: 'g2', name: '第二面试组', order: 2 },
  { id: 'g3', name: '第三面试组', order: 3 },
];

const EXAMINERS: Examiner[] = [
  { id: 'e1', name: '张明远', password: '123456', groupId: 'g1' },
  { id: 'e2', name: '李慧芳', password: '123456', groupId: 'g1' },
  { id: 'e3', name: '王建国', password: '123456', groupId: 'g1' },
  { id: 'e4', name: '赵文博', password: '123456', groupId: 'g2' },
  { id: 'e5', name: '陈思远', password: '123456', groupId: 'g2' },
  { id: 'e6', name: '刘雅琴', password: '123456', groupId: 'g2' },
  { id: 'e7', name: '孙志强', password: '123456', groupId: 'g3' },
  { id: 'e8', name: '周丽华', password: '123456', groupId: 'g3' },
  { id: 'e9', name: '吴国栋', password: '123456', groupId: 'g3' },
];

const CANDIDATES: Candidate[] = [
  { id: 'c1', name: '考生甲', examNumber: '2026001', idCardSuffix: '1234', groupId: 'g1', isAbsent: false, scorePublished: false },
  { id: 'c2', name: '考生乙', examNumber: '2026002', idCardSuffix: '5678', groupId: 'g1', isAbsent: false, scorePublished: false },
  { id: 'c3', name: '考生丙', examNumber: '2026003', idCardSuffix: '9012', groupId: 'g1', isAbsent: false, scorePublished: false },
  { id: 'c4', name: '考生丁', examNumber: '2026004', idCardSuffix: '3456', groupId: 'g1', isAbsent: false, scorePublished: false },
  { id: 'c5', name: '考生戊', examNumber: '2026005', idCardSuffix: '7890', groupId: 'g1', isAbsent: false, scorePublished: false },
  { id: 'c6', name: '考生己', examNumber: '2026006', idCardSuffix: '2345', groupId: 'g2', isAbsent: false, scorePublished: false },
  { id: 'c7', name: '考生庚', examNumber: '2026007', idCardSuffix: '6789', groupId: 'g2', isAbsent: false, scorePublished: false },
  { id: 'c8', name: '考生辛', examNumber: '2026008', idCardSuffix: '0123', groupId: 'g2', isAbsent: false, scorePublished: false },
  { id: 'c9', name: '考生壬', examNumber: '2026009', idCardSuffix: '4567', groupId: 'g2', isAbsent: false, scorePublished: false },
  { id: 'c10', name: '考生癸', examNumber: '2026010', idCardSuffix: '8901', groupId: 'g2', isAbsent: false, scorePublished: false },
  { id: 'c11', name: '考生子', examNumber: '2026011', idCardSuffix: '2468', groupId: 'g3', isAbsent: false, scorePublished: false },
  { id: 'c12', name: '考生丑', examNumber: '2026012', idCardSuffix: '1357', groupId: 'g3', isAbsent: false, scorePublished: false },
  { id: 'c13', name: '考生寅', examNumber: '2026013', idCardSuffix: '9753', groupId: 'g3', isAbsent: false, scorePublished: false },
  { id: 'c14', name: '考生卯', examNumber: '2026014', idCardSuffix: '8642', groupId: 'g3', isAbsent: false, scorePublished: false },
  { id: 'c15', name: '考生辰', examNumber: '2026015', idCardSuffix: '3210', groupId: 'g3', isAbsent: false, scorePublished: false },
];

const AVOIDANCES: Avoidance[] = [];

const generateId = () => Math.random().toString(36).substring(2, 10);

function computeFinalScore(
  candidateId: string,
  scoreRecords: ScoreRecord[],
  avoidances: Avoidance[],
  examiners: Examiner[],
  isPublished: boolean
): FinalScore | null {
  const avoidedExaminerIds = avoidances
    .filter((a) => a.candidateId === candidateId)
    .map((a) => a.examinerId);

  const candidateRecords = scoreRecords.filter(
    (r) =>
      r.candidateId === candidateId &&
      !avoidedExaminerIds.includes(r.examinerId)
  );

  if (candidateRecords.length < 3) return null;

  const totals = candidateRecords.map((r) => r.total).sort((a, b) => a - b);
  const trimmed = totals.slice(1, -1);
  const finalTotal =
    trimmed.length > 0
      ? Math.round((trimmed.reduce((s, v) => s + v, 0) / trimmed.length) * 100) / 100
      : 0;

  const dimAvg = (dim: keyof DimensionScores) => {
    const vals = candidateRecords.map((r) => r.scores[dim]).sort((a, b) => a - b);
    const trimmedVals = vals.slice(1, -1);
    return trimmedVals.length > 0
      ? Math.round((trimmedVals.reduce((s, v) => s + v, 0) / trimmedVals.length) * 100) / 100
      : 0;
  };

  return {
    candidateId,
    avgStructured: dimAvg('structured'),
    avgDemeanor: dimAvg('demeanor'),
    avgPolicy: dimAvg('policy'),
    avgAdaptability: dimAvg('adaptability'),
    finalTotal,
    rank: 0,
    published: isPublished,
  };
}

interface StoreState {
  groups: InterviewGroup[];
  examiners: Examiner[];
  candidates: Candidate[];
  scoreRecords: ScoreRecord[];
  avoidances: Avoidance[];
  appeals: Appeal[];
  currentUser: LoginUser | null;

  login: (role: string, identifier: string, password: string) => LoginUser | null;
  logout: () => void;

  submitScore: (examinerId: string, candidateId: string, scores: DimensionScores) => void;
  getScoresForCandidate: (candidateId: string) => ScoreRecord[];
  getFinalScores: () => FinalScore[];
  getFinalScore: (candidateId: string) => FinalScore | null;

  markAbsent: (candidateId: string) => void;
  cancelAbsent: (candidateId: string) => void;
  changeGroup: (candidateId: string, targetGroupId: string) => void;
  addAvoidance: (examinerId: string, candidateId: string, reason: string) => void;
  removeAvoidance: (id: string) => void;
  publishScores: (candidateIds: string[]) => void;

  submitAppeal: (candidateId: string, reason: string) => void;
  reviewAppeal: (appealId: string, status: 'reviewed' | 'rejected') => void;

  getExaminersForGroup: (groupId: string) => Examiner[];
  getCandidatesForGroup: (groupId: string) => Candidate[];
  getPendingCandidates: (examinerId: string) => Candidate[];
  getScoredCandidates: (examinerId: string) => { candidateId: string; record: ScoreRecord }[];

  resetData: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      groups: GROUPS,
      examiners: EXAMINERS,
      candidates: CANDIDATES,
      scoreRecords: [],
      avoidances: AVOIDANCES,
      appeals: [],
      currentUser: null,

      login: (role, identifier, password) => {
        const state = get();
        if (role === 'examiner') {
          const examiner = state.examiners.find(
            (e) => e.name === identifier && e.password === password
          );
          if (examiner) {
            const user: LoginUser = { role: 'examiner', id: examiner.id, name: examiner.name };
            set({ currentUser: user });
            return user;
          }
        } else if (role === 'admin') {
          if (identifier === 'admin' && password === 'admin123') {
            const user: LoginUser = { role: 'admin', id: 'admin', name: '考务管理员' };
            set({ currentUser: user });
            return user;
          }
        } else if (role === 'candidate') {
          const candidate = state.candidates.find(
            (c) => c.examNumber === identifier && c.idCardSuffix === password
          );
          if (candidate) {
            const user: LoginUser = { role: 'candidate', id: candidate.id, name: candidate.name };
            set({ currentUser: user });
            return user;
          }
        }
        return null;
      },

      logout: () => set({ currentUser: null }),

      submitScore: (examinerId, candidateId, scores) => {
        const total =
          scores.structured + scores.demeanor + scores.policy + scores.adaptability;
        const record: ScoreRecord = {
          id: generateId(),
          examinerId,
          candidateId,
          scores,
          total,
          submittedAt: new Date().toISOString(),
        };
        set((state) => ({
          scoreRecords: [...state.scoreRecords, record],
        }));
      },

      getScoresForCandidate: (candidateId) => {
        return get().scoreRecords.filter((r) => r.candidateId === candidateId);
      },

      getFinalScores: () => {
        const state = get();
        const nonAbsentCandidates = state.candidates.filter((c) => !c.isAbsent);
        const finalScores = nonAbsentCandidates
          .map((c) =>
            computeFinalScore(
              c.id,
              state.scoreRecords,
              state.avoidances,
              state.examiners,
              c.scorePublished
            )
          )
          .filter((fs): fs is FinalScore => fs !== null);

        finalScores.sort((a, b) => b.finalTotal - a.finalTotal);
        finalScores.forEach((fs, idx) => {
          fs.rank = idx + 1;
        });

        return finalScores;
      },

      getFinalScore: (candidateId) => {
        const state = get();
        const candidate = state.candidates.find((c) => c.id === candidateId);
        if (!candidate || candidate.isAbsent) return null;
        return computeFinalScore(
          candidateId,
          state.scoreRecords,
          state.avoidances,
          state.examiners,
          candidate.scorePublished
        );
      },

      markAbsent: (candidateId) => {
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === candidateId ? { ...c, isAbsent: true } : c
          ),
        }));
      },

      cancelAbsent: (candidateId) => {
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === candidateId ? { ...c, isAbsent: false } : c
          ),
        }));
      },

      changeGroup: (candidateId, targetGroupId) => {
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === candidateId ? { ...c, groupId: targetGroupId } : c
          ),
        }));
      },

      addAvoidance: (examinerId, candidateId, reason) => {
        const exists = get().avoidances.find(
          (a) => a.examinerId === examinerId && a.candidateId === candidateId
        );
        if (exists) return;
        const avoidance: Avoidance = {
          id: generateId(),
          examinerId,
          candidateId,
          reason,
        };
        set((state) => ({
          avoidances: [...state.avoidances, avoidance],
        }));
      },

      removeAvoidance: (id) => {
        set((state) => ({
          avoidances: state.avoidances.filter((a) => a.id !== id),
        }));
      },

      publishScores: (candidateIds) => {
        set((state) => ({
          candidates: state.candidates.map((c) =>
            candidateIds.includes(c.id) ? { ...c, scorePublished: true } : c
          ),
        }));
      },

      submitAppeal: (candidateId, reason) => {
        const appeal: Appeal = {
          id: generateId(),
          candidateId,
          reason,
          submittedAt: new Date().toISOString(),
          status: 'pending',
        };
        set((state) => ({
          appeals: [...state.appeals, appeal],
        }));
      },

      reviewAppeal: (appealId, status) => {
        set((state) => ({
          appeals: state.appeals.map((a) =>
            a.id === appealId ? { ...a, status } : a
          ),
        }));
      },

      getExaminersForGroup: (groupId) => {
        return get().examiners.filter((e) => e.groupId === groupId);
      },

      getCandidatesForGroup: (groupId) => {
        return get().candidates.filter((c) => c.groupId === groupId);
      },

      getPendingCandidates: (examinerId) => {
        const state = get();
        const examiner = state.examiners.find((e) => e.id === examinerId);
        if (!examiner) return [];

        const avoidedCandidateIds = state.avoidances
          .filter((a) => a.examinerId === examinerId)
          .map((a) => a.candidateId);

        const scoredCandidateIds = state.scoreRecords
          .filter((r) => r.examinerId === examinerId)
          .map((r) => r.candidateId);

        return state.candidates.filter(
          (c) =>
            c.groupId === examiner.groupId &&
            !c.isAbsent &&
            !avoidedCandidateIds.includes(c.id) &&
            !scoredCandidateIds.includes(c.id)
        );
      },

      getScoredCandidates: (examinerId) => {
        const state = get();
        return state.scoreRecords
          .filter((r) => r.examinerId === examinerId)
          .map((r) => ({ candidateId: r.candidateId, record: r }));
      },

      resetData: () => {
        set({
          groups: GROUPS,
          examiners: EXAMINERS,
          candidates: CANDIDATES,
          scoreRecords: [],
          avoidances: AVOIDANCES,
          appeals: [],
          currentUser: null,
        });
      },
    }),
    {
      name: 'civil-servant-interview',
    }
  )
);
