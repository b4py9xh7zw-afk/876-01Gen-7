import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Shield, Plus, Trash2, AlertCircle } from 'lucide-react';

const AVOIDANCE_REASONS = ['同乡关系', '师生关系', '亲属关系', '同事关系', '其他关系'];

export default function Avoidance() {
  const {
    avoidances,
    examiners,
    candidates,
    groups,
    addAvoidance,
    removeAvoidance,
  } = useStore();

  const [selectedExaminer, setSelectedExaminer] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const getGroupName = (groupId: string) =>
    groups.find((g) => g.id === groupId)?.name || '';

  const getExaminerName = (examinerId: string) =>
    examiners.find((e) => e.id === examinerId)?.name || '';

  const getCandidateName = (candidateId: string) =>
    candidates.find((c) => c.id === candidateId)?.name || '';

  const handleAdd = () => {
    setError('');
    if (!selectedExaminer || !selectedCandidate || !reason) {
      setError('请完整填写考官、考生和回避原因');
      return;
    }
    addAvoidance(selectedExaminer, selectedCandidate, reason);
    setSelectedExaminer('');
    setSelectedCandidate('');
    setReason('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-5">
          <Plus size={18} className="text-navy-400" />
          <h3 className="text-sm font-semibold text-navy-700">添加回避关系</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">考官</label>
            <select
              value={selectedExaminer}
              onChange={(e) => setSelectedExaminer(e.target.value)}
              className="select-field"
            >
              <option value="">选择考官</option>
              {examiners.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}（{getGroupName(e.groupId)}）
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">考生</label>
            <select
              value={selectedCandidate}
              onChange={(e) => setSelectedCandidate(e.target.value)}
              className="select-field"
            >
              <option value="">选择考生</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}（{c.examNumber}）
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">回避原因</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="select-field"
            >
              <option value="">选择原因</option>
              {AVOIDANCE_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 mt-3 text-xs text-red-600 bg-red-50 px-3 py-2 rounded">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button onClick={handleAdd} className="btn-primary">
            添加回避关系
          </button>
        </div>
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <Shield size={18} className="text-navy-400" />
          <h3 className="text-sm font-semibold text-navy-700">回避关系列表</h3>
          <span className="ml-auto text-xs bg-navy-50 text-navy-600 px-2 py-0.5 rounded-full">
            {avoidances.length} 条
          </span>
        </div>

        {avoidances.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-400">
            暂无回避关系记录
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 font-medium text-gray-600">考官</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-600">所属组</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-600">考生</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-600">回避原因</th>
                  <th className="text-right px-5 py-3 font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {avoidances.map((a) => {
                  const examiner = examiners.find((e) => e.id === a.examinerId);
                  return (
                    <tr
                      key={a.id}
                      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-3 font-medium text-navy-800">
                        {getExaminerName(a.examinerId)}
                      </td>
                      <td className="px-5 py-3 text-gray-500">
                        {examiner ? getGroupName(examiner.groupId) : '-'}
                      </td>
                      <td className="px-5 py-3 text-navy-600">
                        {getCandidateName(a.candidateId)}
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded">
                          {a.reason}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => removeAvoidance(a.id)}
                          className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1 ml-auto"
                        >
                          <Trash2 size={12} /> 删除
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
