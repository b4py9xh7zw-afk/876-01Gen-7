import { useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import {
  ClipboardList,
  CheckCircle,
  User,
  ChevronRight,
  Award,
} from 'lucide-react';
import type { DimensionScores } from '@/types';

const DIMENSIONS: { key: keyof DimensionScores; label: string; desc: string }[] = [
  { key: 'structured', label: '结构化题目', desc: '逻辑思维、分析判断、言语表达' },
  { key: 'demeanor', label: '仪态表达', desc: '举止仪表、语言流畅、沟通能力' },
  { key: 'policy', label: '政策理解', desc: '政策把握、理论水平、大局意识' },
  { key: 'adaptability', label: '应变能力', desc: '临场反应、压力应对、灵活处置' },
];

function ScoreSlider({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const getScoreColor = (v: number) => {
    if (v >= 85) return 'text-green-600';
    if (v >= 70) return 'text-blue-600';
    if (v >= 60) return 'text-yellow-600';
    return 'text-red-500';
  };

  const getBarColor = (v: number) => {
    if (v >= 85) return 'bg-green-500';
    if (v >= 70) return 'bg-blue-500';
    if (v >= 60) return 'bg-yellow-500';
    return 'bg-red-400';
  };

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-1.5">
        <div>
          <span className="text-sm font-medium text-navy-700">{label}</span>
          <span className="text-xs text-gray-400 ml-2">{desc}</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={100}
            value={value}
            onChange={(e) => {
              const v = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
              onChange(v);
            }}
            className={`w-16 text-right text-lg font-bold border border-gray-200 rounded px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-navy-300 ${getScoreColor(value)}`}
          />
          <span className="text-xs text-gray-400">/100</span>
        </div>
      </div>
      <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-300 ${getBarColor(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full mt-1 accent-navy-500"
      />
    </div>
  );
}

export default function ExaminerScoring() {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [scores, setScores] = useState<DimensionScores>({
    structured: 75,
    demeanor: 75,
    policy: 75,
    adaptability: 75,
  });
  const [submitted, setSubmitted] = useState(false);

  const {
    currentUser,
    getPendingCandidates,
    getScoredCandidates,
    candidates,
    submitScore,
    groups,
  } = useStore();

  const examinerId = currentUser?.id || '';
  const pending = getPendingCandidates(examinerId);
  const scored = getScoredCandidates(examinerId);
  const currentGroup = groups.find((g) => g.id === currentUser?.id && 'groupId' in currentUser ? (currentUser as any).groupId : '');

  const total = scores.structured + scores.demeanor + scores.policy + scores.adaptability;

  const examinerGroupId = useStore((s) => {
    const ex = s.examiners.find((e) => e.id === examinerId);
    return ex?.groupId;
  });

  const groupCandidates = useMemo(
    () => candidates.filter((c) => c.groupId === examinerGroupId),
    [candidates, examinerGroupId]
  );

  const progressPercent =
    groupCandidates.length > 0
      ? Math.round((scored.length / groupCandidates.filter((c) => !c.isAbsent).length) * 100)
      : 0;

  const handleSubmit = () => {
    if (!selectedCandidateId) return;
    submitScore(examinerId, selectedCandidateId, scores);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSelectedCandidateId(null);
      setScores({ structured: 75, demeanor: 75, policy: 75, adaptability: 75 });
    }, 1500);
  };

  if (selectedCandidateId) {
    const candidate = candidates.find((c) => c.id === selectedCandidateId);
    if (!candidate) return null;

    return (
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => {
            setSelectedCandidateId(null);
            setSubmitted(false);
          }}
          className="flex items-center gap-1 text-sm text-navy-500 hover:text-navy-700 mb-4 transition-colors"
        >
          ← 返回列表
        </button>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="w-12 h-12 bg-navy-50 rounded-full flex items-center justify-center">
              <User size={24} className="text-navy-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-navy-700">{candidate.name}</h3>
              <p className="text-xs text-gray-400">
                准考证号 {candidate.examNumber}
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="text-center py-12">
              <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-navy-700">评分已提交</h3>
              <p className="text-sm text-gray-500 mt-1">正在返回列表...</p>
            </div>
          ) : (
            <>
              <div className="space-y-2 divide-y divide-gray-50">
                {DIMENSIONS.map((dim) => (
                  <ScoreSlider
                    key={dim.key}
                    label={dim.label}
                    desc={dim.desc}
                    value={scores[dim.key]}
                    onChange={(v) => setScores((prev) => ({ ...prev, [dim.key]: v }))}
                  />
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">四维总分</span>
                  <span className="text-2xl font-bold text-navy-600">{total}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setSelectedCandidateId(null)}
                  className="btn-outline flex-1"
                >
                  取消
                </button>
                <button onClick={handleSubmit} className="btn-primary flex-1">
                  提交评分
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-gold-500" />
            <span className="text-sm font-medium text-navy-700">评分进度</span>
          </div>
          <span className="text-sm text-gray-500">
            {scored.length} / {groupCandidates.filter((c) => !c.isAbsent).length}
          </span>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-navy-400 to-gold-400 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5">完成 {progressPercent}%</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <ClipboardList size={18} className="text-navy-400" />
            <h3 className="text-sm font-semibold text-navy-700">待评考生</h3>
            <span className="ml-auto text-xs bg-navy-50 text-navy-600 px-2 py-0.5 rounded-full">
              {pending.length} 人
            </span>
          </div>
          <div className="p-3">
            {pending.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-400">
                暂无待评考生
              </div>
            ) : (
              <div className="space-y-2">
                {pending.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCandidateId(c.id)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-navy-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-navy-100 rounded-full flex items-center justify-center text-xs font-medium text-navy-500">
                        {c.examNumber.slice(-3)}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-navy-700">{c.name}</p>
                        <p className="text-xs text-gray-400">{c.examNumber}</p>
                      </div>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-gray-300 group-hover:text-navy-400 transition-colors"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <CheckCircle size={18} className="text-green-500" />
            <h3 className="text-sm font-semibold text-navy-700">已评记录</h3>
            <span className="ml-auto text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
              {scored.length} 人
            </span>
          </div>
          <div className="p-3">
            {scored.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-400">
                暂无已评记录
              </div>
            ) : (
              <div className="space-y-2">
                {scored.map(({ candidateId, record }) => {
                  const c = candidates.find((ca) => ca.id === candidateId);
                  return (
                    <div
                      key={record.id}
                      className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium text-gray-500">
                          {c?.examNumber.slice(-3)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-navy-700">{c?.name}</p>
                          <p className="text-xs text-gray-400">
                            结构化{record.scores.structured} 仪态{record.scores.demeanor} 政策{record.scores.policy} 应变{record.scores.adaptability}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-navy-600">{record.total}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
