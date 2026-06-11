import { useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import {
  Search,
  UserX,
  ArrowRightLeft,
  Filter,
  X,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';

export default function Candidates() {
  const {
    candidates,
    groups,
    markAbsent,
    cancelAbsent,
    changeGroup,
    scoreRecords,
  } = useStore();

  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState('');
  const [showAbsentModal, setShowAbsentModal] = useState<string | null>(null);
  const [showGroupModal, setShowGroupModal] = useState<string | null>(null);
  const [targetGroup, setTargetGroup] = useState('');

  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      const matchSearch =
        !search ||
        c.name.includes(search) ||
        c.examNumber.includes(search);
      const matchGroup = !filterGroup || c.groupId === filterGroup;
      return matchSearch && matchGroup;
    });
  }, [candidates, search, filterGroup]);

  const getGroupName = (groupId: string) =>
    groups.find((g) => g.id === groupId)?.name || '';

  const getScoreCount = (candidateId: string) =>
    scoreRecords.filter((r) => r.candidateId === candidateId).length;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索考生姓名或准考证号"
              className="input-field pl-9"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="select-field pl-9 pr-8 min-w-[160px]"
            >
              <option value="">全部组别</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 font-medium text-gray-600">准考证号</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">姓名</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">面试组</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">状态</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">评分进度</th>
                <th className="text-right px-5 py-3 font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const scoreCount = getScoreCount(c.id);
                const groupExaminers = groups.find((g) => g.id === c.groupId);
                const totalExaminers = groupExaminers ? 3 : 3;

                return (
                  <tr
                    key={c.id}
                    className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${
                      c.isAbsent ? 'bg-red-50/30' : ''
                    }`}
                  >
                    <td className="px-5 py-3 font-mono text-navy-600">{c.examNumber}</td>
                    <td className="px-5 py-3 font-medium text-navy-800">{c.name}</td>
                    <td className="px-5 py-3">
                      <span className="text-xs bg-navy-50 text-navy-600 px-2 py-0.5 rounded">
                        {getGroupName(c.groupId)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {c.isAbsent ? (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                          <UserX size={12} /> 缺考
                        </span>
                      ) : (
                        <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                          <UserCheck size={12} /> 正常
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs text-gray-500">
                        {scoreCount} / {totalExaminers} 位考官
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {c.isAbsent ? (
                          <button
                            onClick={() => cancelAbsent(c.id)}
                            className="text-xs text-green-600 hover:text-green-700 font-medium"
                          >
                            取消缺考
                          </button>
                        ) : (
                          <button
                            onClick={() => setShowAbsentModal(c.id)}
                            className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
                          >
                            <UserX size={12} /> 缺考
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setShowGroupModal(c.id);
                            setTargetGroup(c.groupId);
                          }}
                          className="text-xs text-navy-500 hover:text-navy-600 font-medium flex items-center gap-1"
                        >
                          <ArrowRightLeft size={12} /> 换组
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-400 text-sm">
                    暂无匹配考生
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAbsentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card p-6 w-full max-w-sm mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle size={20} className="text-red-500" />
              <h3 className="text-base font-semibold text-navy-700">确认缺考标记</h3>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              确定将考生{' '}
              <strong>{candidates.find((c) => c.id === showAbsentModal)?.name}</strong>{' '}
              标记为缺考吗？缺考考生将不参与评分和排名。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAbsentModal(null)}
                className="btn-outline flex-1"
              >
                取消
              </button>
              <button
                onClick={() => {
                  markAbsent(showAbsentModal);
                  setShowAbsentModal(null);
                }}
                className="btn-danger flex-1"
              >
                确认缺考
              </button>
            </div>
          </div>
        </div>
      )}

      {showGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="card p-6 w-full max-w-sm mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-navy-700">换组操作</h3>
              <button onClick={() => setShowGroupModal(null)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              将考生{' '}
              <strong>{candidates.find((c) => c.id === showGroupModal)?.name}</strong>{' '}
              从 <span className="text-navy-600 font-medium">{getGroupName(candidates.find((c) => c.id === showGroupModal)?.groupId || '')}</span> 换至：
            </p>
            <select
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value)}
              className="select-field mb-5"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <div className="flex gap-3">
              <button
                onClick={() => setShowGroupModal(null)}
                className="btn-outline flex-1"
              >
                取消
              </button>
              <button
                onClick={() => {
                  changeGroup(showGroupModal, targetGroup);
                  setShowGroupModal(null);
                }}
                className="btn-primary flex-1"
                disabled={targetGroup === candidates.find((c) => c.id === showGroupModal)?.groupId}
              >
                确认换组
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
