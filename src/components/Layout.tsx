import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import {
  LayoutDashboard,
  Users,
  Shield,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Award,
} from 'lucide-react';

const examinerNav = [
  { label: '评分面板', path: '/examiner/scoring', icon: ClipboardList },
];

const adminNav = [
  { label: '考生管理', path: '/admin/candidates', icon: Users },
  { label: '回避关系', path: '/admin/avoidance', icon: Shield },
  { label: '成绩管理', path: '/admin/scores', icon: Award },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  if (!currentUser) {
    navigate('/');
    return null;
  }

  const navItems = currentUser.role === 'examiner' ? examinerNav : adminNav;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabel =
    currentUser.role === 'examiner'
      ? '面试考官'
      : currentUser.role === 'admin'
      ? '考务管理员'
      : '考生';

  return (
    <div className="flex h-screen overflow-hidden">
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-navy-500 text-white transform transition-transform duration-300 lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-6 py-5 border-b border-navy-400">
          <LayoutDashboard size={24} className="text-gold-400" />
          <div>
            <h1 className="font-serif text-lg font-semibold leading-tight">面试打分系统</h1>
            <p className="text-xs text-navy-200 mt-0.5">公务员招录面试</p>
          </div>
        </div>

        <div className="px-6 py-4 border-b border-navy-400">
          <p className="text-sm text-navy-200">{roleLabel}</p>
          <p className="text-base font-medium text-gold-300 mt-0.5">{currentUser.name}</p>
        </div>

        <nav className="mt-4 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-sm transition-colors duration-200 ${
                  isActive
                    ? 'bg-navy-400 text-white font-medium'
                    : 'text-navy-100 hover:bg-navy-400/50'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded text-sm text-navy-200 hover:bg-navy-400/50 transition-colors duration-200"
          >
            <LogOut size={18} />
            退出登录
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 lg:px-6 shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 rounded hover:bg-gray-100 transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="ml-2 lg:ml-0">
            <h2 className="text-sm font-medium text-navy-700">
              {navItems.find((n) => n.path === location.pathname)?.label || '面试打分系统'}
            </h2>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
