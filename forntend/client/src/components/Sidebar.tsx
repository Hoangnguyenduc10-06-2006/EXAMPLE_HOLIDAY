import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  CheckCircle2,
  Briefcase,
  FileSpreadsheet,
  Home,
  LogOut,
  Shield,
  Building,
} from 'lucide-react';
import Badge from './ui/Badge';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const adminLinks = [
    {
      name: 'Tổng quan & Thống kê',
      path: '/admin/dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      name: 'Quản lý Người dùng',
      path: '/admin/users',
      icon: <Users className="w-4 h-4" />,
    },
    {
      name: 'Duyệt tin đăng tuyển',
      path: '/admin/jobs',
      icon: <CheckCircle2 className="w-4 h-4" />,
    },
  ];

  const employerLinks = [
    {
      name: 'Tổng quan & Thống kê',
      path: '/employer/dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      name: 'Quản lý Tin Tuyển dụng',
      path: '/employer/jobs',
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      name: 'Hồ sơ ứng tuyển nhận được',
      path: '/employer/applications',
      icon: <FileSpreadsheet className="w-4 h-4" />,
    },
  ];

  const links = user?.role === 'ROLE_ADMIN' ? adminLinks : employerLinks;

  return (
    <aside className="w-72 bg-white border-r border-slate-200/90 min-h-screen flex flex-col justify-between p-5 shrink-0 shadow-xs">
      <div className="space-y-6">
        {/* Brand & User Header */}
        <div className="space-y-4">
          <NavLink to="/" className="flex items-center justify-between group">
            <span className="text-lg font-extrabold tracking-tight flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-indigo-500/30">
                JP
              </span>
              <span className="text-slate-900">JobPortal</span>
            </span>
            <Badge size="sm" variant={user?.role === 'ROLE_ADMIN' ? 'info' : 'purple'}>
              {user?.role === 'ROLE_ADMIN' ? 'Admin' : 'Employer'}
            </Badge>
          </NavLink>

          {/* User Profile Card */}
          <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-sm font-bold text-white uppercase shadow-md shadow-indigo-500/25 border border-indigo-400/20 shrink-0">
              {(user?.username || 'U').charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">{user?.username || 'User'}</p>
              <p className="text-xs text-indigo-600 font-bold flex items-center gap-1">
                {user?.role === 'ROLE_ADMIN' ? (
                  <Shield className="w-3 h-3 text-indigo-600" />
                ) : (
                  <Building className="w-3 h-3 text-indigo-600" />
                )}
                <span>{user?.role === 'ROLE_ADMIN' ? 'Quản trị viên' : 'Nhà tuyển dụng'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav className="space-y-1.5">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Chức năng hệ thống</p>
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25 border border-indigo-500/30'
                    : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/60 border border-transparent'
                }`
              }
            >
              <span className="shrink-0">{link.icon}</span>
              <span>{link.name}</span>
            </NavLink>
          ))}

          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mt-6 mb-2">Điều hướng khác</p>
          <NavLink
            to="/"
            className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/60 border border-transparent transition-all"
          >
            <Home className="w-4 h-4 shrink-0 text-slate-400" />
            <span>Trang Chủ Công Việc</span>
          </NavLink>
        </nav>
      </div>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="flex items-center space-x-3 px-4 py-2.5 text-xs font-bold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all cursor-pointer mt-6"
      >
        <LogOut className="w-4 h-4 shrink-0" />
        <span>Đăng xuất tài khoản</span>
      </button>
    </aside>
  );
};

export default Sidebar;
