import { useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import {
  Award,
  Upload,
  AlertCircle,
  CheckCircle,
  Eye,
  X,
  Download,
  MessageSquare,
} from 'lucide-react';

export default function Scores() {
  const {
    candidates,
    groups,
    examiners,
    scoreRecords,
    avoidances,
    appeals,
    publishScores,
    reviewAppeal,
    getFinalScores,
  } = useStore();

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showAppeals, setShowAppeals] = useState(false);

  const finalScores = useMemo(() => getFinalScores(), [getFinalScores, scoreRecords, candidates, avoidances]);

  const getGroupName = (groupId: string) =>
    groups.find((g) => g.id === groupId)?.name || '';

  const getCandidateInfo = (candidateId: string) =>
    candidates.find((c) => c.id === candidateId);

  const getScoreDetail = (candidateId: string) => {
    const avoidedExaminerIds = avoidances
      .filter((a) => a.candidateId === candidateId)
      .map((a) => a.examinerId);
    return scoreRecords.filter(
      (r) => r.candidateId === candidateId && !avoidedExaminerIds.includes(r.examinerId)
    );
  };

  const publishableCandidates = candidates.filter(
    (c) => !c.isAbsent && !c.scorePublished && finalScores.some((fs) => fs.candidateId === c.id)
  );

  const allPublished = candidates.every(
    (c) => c.isAbsent || c.scorePublished || !finalScores.some((fs) => fs.candidateId === c.id)
  );

  const pendingAppeals = appeals.filter((a) => a.status === 'pending');

  const [selectedDetail, setSelectedDetail] = useState<string | null>(null);

  const handleExport = () => {
    const rows = finalScores.map((fs) => {
      const c = getCandidateInfo(fs.candidateId);
      return [
        c?.examNumber || '',
        c?.name || '',
        getGroupName(c?.groupId || ''),
        fs.avgStructured,
        fs.avgDemeanor,
        fs.avgPolicy,
        fs.avgAdaptability,
        fs.finalTotal,
        fs.rank,
      ].join(',');
    });

    const csv =
      '准考证号,姓名,面试组,结构化题目均分,仪态表达均分,政策理解均分,应变能力均分,最终得分,排名\n' +
      rows.join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '面试成绩汇总.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Award size={18} className="text-gold-500" />
            <span>成绩汇总</span>
            <span className="text-xs bg-navy-50 text-navy-600 px-2 py-0.5 rounded-full">
              {finalScores.length} 人
            </span>
          </div>
          {pendingAppeals.length > 0 && (
            <button
              onClick={() => setShowAppeals(!showAppeals)}
              className="flex items-center gap-1.5 text-xs bg-amber-50 text-amber-700 px-3 py-1.5 rounded hover:bg-amber-100 transition-colors"
            >
              <MessageSquare size={14} />
              {pendingAppeals.length} 条待处理申诉
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="btn-outline flex items-center gap-1.5">
            <Download size={14} /> 导出CSV
          </button>
          {!allPublished && (
            <button
              onClick={() => setShowPublishModal(true)}
              className="btn-gold flex items-center gap-1.5"
            >
              <Upload size={14} /> 发布成绩
            </button>
          )}
          {allPublished && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 px-3 py-2 rounded">
              <CheckCircle size={16} /> 已全部发布
            </span>
          )}
        </div>
      </div>

      {showAppeals && pendingAppeals.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={18} className="text-amber-500" />
            <h3 className="text-sm font-semibold text-navy-700">申诉处理</h3>
          </div>
          <div className="space-y-3">
            {pendingAppeals.map((appeal) => {
              const c = getCandidateInfo(appeal.candidateId);
              return (
                <div key={appeal.id} className="bg-amber-50/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-sm font-medium text-navy-700">{c?.name}</span>
                      <span className="text-xs text-gray-400 ml-2">{c?.examNumber}</span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(appeal.submittedAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{appeal.reason}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => reviewAppeal(appeal.id, 'reviewed')}
                      className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200 transition-colors"
                    >
                      已审阅
                    </button>
                    <button
                      onClick={() => reviewAppeal(appeal.id, 'rejected')}
                      className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition-colors"
                    >
                      驳回
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 font-medium text-gray-600">排名</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">准考证号</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">姓名</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">面试组</th>
                <th className="text-center px-5 py-3 font-medium text-gray-600">结构化</th>
                <th className="text-center px-5 py-3 font-medium text-gray-600">仪态表达</th>
                <th className="text-center px-5 py-3 font-medium text-gray-600">政策理解</th>
                <th className="text-center px-5 py-3 font-medium text-gray-600">应变能力</th>
                <th className="text-center px-5 py-3 font-medium text-gray-600">最终得分</th>
                <th className="text-center px-5 py-3 font-medium text-gray-600">状态</th>
                <th className="text-right px-5 py-3 font-medium text-gray-600">详情</th>
              </tr>
            </thead>
            <tbody>
              {finalScores.map((fs) => {
                const c = getCandidateInfo(fs.candidateId);
                return (
                  <tr
                    key={fs.candidateId}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-5 py-3">
                      {fs.rank <= 3 ? (
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white ${
                            fs.rank === 1
                              ? 'bg-gold-500'
                              : fs.rank === 2
                              ? 'bg-gray-400'
                              : 'bg-amber-600'
                          }`}
                        >
                          {fs.rank}
                        </span>
                      ) : (
                        <span className="text-gray-500">{fs.rank}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-navy-600">{c?.examNumber}</td>
                    <td className="px-5 py-3 font-medium text-navy-800">{c?.name}</td>
                    <td className="px-5 py-3">
                      <span className="text-xs bg-navy-50 text-navy-600 px-2 py-0.5 rounded">
                        {getGroupName(c?.groupId || '')}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-center text-gray-600">{fs.avgStructured}</td>
                    <td className="px-5 py-3 text-center text-gray-600">{fs.avgDemeanor}</td>
                    <td className="px-5 py-3 text-center text-gray-600">{fs.avgPolicy}</td>
                    <td className="px-5 py-3 text-center text-gray-600">{fs.avgAdaptability}</td>
                    <td className="px-5 py-3 text-center">
                      <span className="text-base font-bold text-navy-700">{fs.finalTotal}</span>
                    </td>
                    <td className="px-5 py-3 text-center">
                      {fs.published ? (
                        <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded">
                          已发布
                        </span>
                      ) : (
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                          未发布
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setSelectedDetail(fs.candidateId)}
                        className="text-xs text-navy-500 hover:text-navy-600 flex items-center gap-1 ml-auto"
                      >
                        <Eye size={12} /> 查看
                      </button>
                    </td>
                  </tr>
                );
              })}
              {finalScores.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-gray-400 text-sm">
                    暂无成绩数据（需至少3位考官完成评分后生成）
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card p-6 w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-navy-700">评分详情</h3>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            {(() => {
              const c = getCandidateInfo(selectedDetail);
              const records = getScoreDetail(selectedDetail);
              const fs = finalScores.find((f) => f.candidateId === selectedDetail);

              return (
                <div>
                  <div className="mb-4 pb-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-navy-700">{c?.name}</p>
                    <p className="text-xs text-gray-400">{c?.examNumber}</p>
                    {fs && (
                      <p className="text-lg font-bold text-navy-600 mt-1">
                        最终得分：{fs.finalTotal}
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 mb-3">
                    各考官原始评分（已排除回避考官，去最高最低后取均）：
                  </p>

                  <div className="space-y-3">
                    {records.map((r) => {
                      const examiner = examiners.find((e) => e.id === r.examinerId);
                      return (
                        <div key={r.id} className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-navy-600">
                              {examiner?.name}
                            </span>
                            <span className="text-sm font-bold text-navy-700">{r.total}</span>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-xs text-gray-500">
                            <div>结构化 {r.scores.structured}</div>
                            <div>仪态 {r.scores.demeanor}</div>
                            <div>政策 {r.scores.policy}</div>
                            <div>应变 {r.scores.adaptability}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card p-6 w-full max-w-md mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle size={20} className="text-gold-500" />
              <h3 className="text-base font-semibold text-navy-700">确认发布成绩</h3>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              即将发布 <strong>{publishableCandidates.length}</strong> 名考生的面试成绩，发布后考生端将可查看。
            </p>
            <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded mb-5">
              此操作不可撤回，请确认所有评分已完成并审核无误。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPublishModal(false)}
                className="btn-outline flex-1"
              >
                取消
              </button>
              <button
                onClick={() => {
                  publishScores(publishableCandidates.map((c) => c.id));
                  setShowPublishModal(false);
                }}
                className="btn-gold flex-1"
                disabled={publishableCandidates.length === 0}
              >
                确认发布
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
