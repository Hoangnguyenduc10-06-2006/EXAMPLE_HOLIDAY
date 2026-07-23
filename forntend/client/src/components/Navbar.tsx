import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, LogOut, LogIn, UserPlus, ShieldCheck, Building2 } from 'lucide-react';
import Badge from './ui/Badge';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getRoleBadgeVariant = (role?: string) => {
    if (role === 'ROLE_ADMIN') return 'info';
    if (role === 'ROLE_EMPLOYER') return 'purple';
    return 'success';
  };

  const getRoleLabel = (role?: string) => {
    if (role === 'ROLE_ADMIN') return 'Admin';
    if (role === 'ROLE_EMPLOYER') return 'Employer';
    return 'Candidate';
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/80 px-6 py-3.5 transition-all shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-2.5 text-xl font-bold tracking-tight text-slate-900 hover:opacity-90 transition-all group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform border border-indigo-500/30">
            <Briefcase className="w-5 h-5" />
          </div>
          <span className="flex items-center text-xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">Job</span>
            <span className="text-slate-900">Portal</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-6 text-sm font-bold">
          <Link to="/" className="text-slate-700 hover:text-indigo-600 transition-colors">
            Trang Chủ
          </Link>
          
          {user?.role === 'ROLE_ADMIN' && (
            <Link to="/admin/users" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 transition-colors font-bold">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Bảng điều khiển Admin</span>
            </Link>
          )}

          {user?.role === 'ROLE_EMPLOYER' && (
            <Link to="/employer/jobs" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 transition-colors font-bold">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <span>Bảng điều khiển Nhà tuyển dụng</span>
            </Link>
          )}
        </div>

        {/* User Actions */}
        <div className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2.5 bg-slate-100/90 px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-xs font-bold text-white uppercase shadow-sm">
                  {(user.username || 'U').charAt(0)}
                </div>
                <span className="text-sm font-bold text-slate-800 hidden sm:inline">
                  {user.username || 'User'}
                </span>
                <Badge variant={getRoleBadgeVariant(user.role)} size="sm">
                  {getRoleLabel(user.role)}
                </Badge>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 rounded-xl border border-rose-200 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-xl hover:bg-slate-100 transition-all border border-slate-200"
              >
                <LogIn className="w-3.5 h-3.5 text-slate-500" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 rounded-xl shadow-md shadow-indigo-500/25 transition-all hover:scale-[1.02] border border-indigo-500/30"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Đăng ký</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
