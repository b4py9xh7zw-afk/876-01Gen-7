import { useState } from 'react';
import { useStore } from '@/store/useStore';
import {
  Award,
  MessageSquare,
  X,
  Send,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';

export default function CandidateResult() {
  const { currentUser, getFinalScore, candidates, submitAppeal, appeals } = useStore();
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [appealReason, setAppealReason] = useState('');

  const candidateId = currentUser?.id || '';
  const candidate = candidates.find((c) => c.id === candidateId);
  const finalScore = getFinalScore(candidateId);
  const candidateAppeals = appeals.filter((a) => a.candidateId === candidateId);
  const isPublished = candidate?.scorePublished;

  const radarData = finalScore
    ? [
        { dimension: '结构化题目', score: finalScore.avgStructured, fullMark: 100 },
        { dimension: '仪态表达', score: finalScore.avgDemeanor, fullMark: 100 },
        { dimension: '政策理解', score: finalScore.avgPolicy, fullMark: 100 },
        { dimension: '应变能力', score: finalScore.avgAdaptability, fullMark: 100 },
      ]
    : [];

  const handleSubmitAppeal = () => {
    if (!appealReason.trim()) return;
    submitAppeal(candidateId, appealReason.trim());
    setAppealReason('');
    setShowAppealModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-500 via-navy-600 to-navy-700 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-gold-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-navy-300/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gold-500/20 rounded-xl mb-3">
            <Award size={28} className="text-gold-400" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-white">面试成绩查询</h1>
          {candidate && (
            <p className="text-navy-200 mt-1 text-sm">
              {candidate.name} · {candidate.examNumber}
            </p>
          )}
        </div>

        <div className="card p-6">
          {!isPublished ? (
            <div className="text-center py-8">
              <Clock size={40} className="text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-600">暂未公布</h3>
              <p className="text-sm text-gray-400 mt-1">成绩尚未发布，请耐心等待</p>
            </div>
          ) : finalScore ? (
            <>
              <div className="text-center mb-6">
                <p className="text-xs text-gray-500 mb-1">最终得分</p>
                <p className="text-5xl font-bold text-navy-600">{finalScore.finalTotal}</p>
                <p className="text-xs text-gray-400 mt-2">
                  排名第 <span className="text-navy-500 font-medium">{finalScore.rank}</span> 名
                </p>
              </div>

              <div className="mb-6">
                <h4 className="text-xs font-medium text-gray-600 mb-3 text-center">各维度得分</h4>
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{ fontSize: 11, fill: '#6b7280' }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ fontSize: 9, fill: '#9ca3af' }}
                    />
                    <Radar
                      name="得分"
                      dataKey="score"
                      stroke="#1B3A5C"
                      fill="#1B3A5C"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: '结构化题目', value: finalScore.avgStructured },
                  { label: '仪态表达', value: finalScore.avgDemeanor },
                  { label: '政策理解', value: finalScore.avgPolicy },
                  { label: '应变能力', value: finalScore.avgAdaptability },
                ].map((dim) => (
                  <div key={dim.label} className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">{dim.label}</p>
                    <p className="text-lg font-bold text-navy-600 mt-0.5">{dim.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 text-center mb-3">
                  评分规则：去掉一个最高分和一个最低分后取平均值
                </p>
                <button
                  onClick={() => setShowAppealModal(true)}
                  className="w-full flex items-center justify-center gap-2 text-sm text-navy-500 hover:text-navy-600 border border-navy-200 rounded py-2.5 transition-colors hover:bg-navy-50"
                >
                  <MessageSquare size={16} />
                  对成绩有异议？提交申诉
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <Clock size={40} className="text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-600">暂无成绩</h3>
              <p className="text-sm text-gray-400 mt-1">评分尚未完成</p>
            </div>
          )}
        </div>

        {candidateAppeals.length > 0 && (
          <div className="card p-4 mt-4">
            <h4 className="text-xs font-medium text-gray-600 mb-3">申诉记录</h4>
            <div className="space-y-2">
              {candidateAppeals.map((appeal) => (
                <div key={appeal.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 truncate max-w-[200px]">{appeal.reason}</span>
                  <div className="flex items-center gap-1">
                    {appeal.status === 'pending' && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">
                        待处理
                      </span>
                    )}
                    {appeal.status === 'reviewed' && (
                      <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded flex items-center gap-1">
                        <CheckCircle size={10} /> 已审阅
                      </span>
                    )}
                    {appeal.status === 'rejected' && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded flex items-center gap-1">
                        <XCircle size={10} /> 已驳回
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-navy-300 text-xs mt-6">
          公务员招录面试打分管理平台
        </p>
      </div>

      {showAppealModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-navy-700">提交申诉</h3>
              <button
                onClick={() => setShowAppealModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-3">
              请详细说明您对成绩的异议原因：
            </p>
            <textarea
              value={appealReason}
              onChange={(e) => setAppealReason(e.target.value)}
              rows={4}
              placeholder="请输入申诉理由..."
              className="input-field resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowAppealModal(false)}
                className="btn-outline flex-1"
              >
                取消
              </button>
              <button
                onClick={handleSubmitAppeal}
                className="btn-primary flex-1 flex items-center justify-center gap-1.5"
                disabled={!appealReason.trim()}
              >
                <Send size={14} /> 提交申诉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
