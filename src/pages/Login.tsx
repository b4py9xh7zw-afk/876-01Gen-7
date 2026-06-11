import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Shield, ClipboardList, GraduationCap, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [role, setRole] = useState<'examiner' | 'admin' | 'candidate'>('examiner');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const login = useStore((s) => s.login);
  const navigate = useNavigate();

  const handleLogin = () => {
    setError('');
    const user = login(role, identifier, password);
    if (user) {
      if (user.role === 'examiner') navigate('/examiner/scoring');
      else if (user.role === 'admin') navigate('/admin/candidates');
      else navigate('/candidate/result');
    } else {
      setError('登录信息有误，请检查后重试');
    }
  };

  const roleCards = [
    {
      key: 'examiner' as const,
      label: '考官登录',
      desc: '面试评分、查看已评记录',
      icon: ClipboardList,
      idPlaceholder: '考官姓名',
      pwPlaceholder: '登录密码',
    },
    {
      key: 'admin' as const,
      label: '考务登录',
      desc: '考生管理、成绩发布',
      icon: Shield,
      idPlaceholder: '管理员账号',
      pwPlaceholder: '管理员密码',
    },
    {
      key: 'candidate' as const,
      label: '考生登录',
      desc: '查询成绩、提交申诉',
      icon: GraduationCap,
      idPlaceholder: '准考证号',
      pwPlaceholder: '身份证后四位',
    },
  ];

  const current = roleCards.find((r) => r.key === role)!;

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-500 via-navy-600 to-navy-700 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-navy-300/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-500/20 rounded-2xl mb-4">
            <Shield size={32} className="text-gold-400" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-white tracking-wide">公务员面试打分系统</h1>
          <p className="text-navy-200 mt-2 text-sm">Civil Service Interview Scoring System</p>
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="grid grid-cols-3 border-b border-gray-100">
            {roleCards.map((r) => (
              <button
                key={r.key}
                onClick={() => {
                  setRole(r.key);
                  setIdentifier('');
                  setPassword('');
                  setError('');
                }}
                className={`flex flex-col items-center py-4 px-2 transition-colors duration-200 ${
                  role === r.key
                    ? 'bg-navy-50 text-navy-600 border-b-2 border-navy-500'
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
              >
                <r.icon size={20} className={role === r.key ? 'text-navy-500' : ''} />
                <span className="text-xs font-medium mt-1.5">{r.label}</span>
              </button>
            ))}
          </div>

          <div className="p-6">
            <p className="text-xs text-gray-500 mb-5 text-center">{current.desc}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  {current.idPlaceholder}
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={current.idPlaceholder}
                  className="input-field"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  {current.pwPlaceholder}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={current.pwPlaceholder}
                    className="input-field pr-10"
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-2 rounded">
                  {error}
                </div>
              )}

              <button onClick={handleLogin} className="btn-primary w-full py-3 text-base mt-2">
                登 录
              </button>
            </div>

            {role === 'examiner' && (
              <div className="mt-5 p-3 bg-gray-50 rounded text-xs text-gray-500">
                <p className="font-medium text-gray-600 mb-1">演示账号</p>
                <p>姓名：张明远 / 李慧芳 / 王建国 等</p>
                <p>密码：123456</p>
              </div>
            )}
            {role === 'admin' && (
              <div className="mt-5 p-3 bg-gray-50 rounded text-xs text-gray-500">
                <p className="font-medium text-gray-600 mb-1">演示账号</p>
                <p>账号：admin / 密码：admin123</p>
              </div>
            )}
            {role === 'candidate' && (
              <div className="mt-5 p-3 bg-gray-50 rounded text-xs text-gray-500">
                <p className="font-medium text-gray-600 mb-1">演示账号</p>
                <p>准考证号：2026001 / 身份证后四位：1234</p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-navy-300 text-xs mt-6">
          公务员招录面试打分管理平台
        </p>
      </div>
    </div>
  );
}
