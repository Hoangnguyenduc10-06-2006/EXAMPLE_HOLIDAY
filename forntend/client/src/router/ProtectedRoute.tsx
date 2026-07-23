import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500/20 rounded-full"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-4 text-indigo-400 font-medium animate-pulse">Đang tải thông tin...</p>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Account is deactivated/blocked by Admin
  if (user.active === false) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full glass-panel p-8 rounded-2xl border border-red-500/30 text-center shadow-2xl shadow-red-950/20">
          <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20 animate-bounce">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6V9m0-6H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V9M9 9h6" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-red-400 mb-2">Tài khoản bị khóa</h2>
          <p className="text-slate-400 mb-6">
            Tài khoản của bạn đã bị Quản trị viên vô hiệu hóa. Vui lòng liên hệ hỗ trợ để biết thêm chi tiết.
          </p>
          <button
            onClick={() => logout()}
            className="w-full py-3 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl font-medium shadow-lg shadow-red-900/30 transition-all hover:scale-[1.02] cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    );
  }

  // Logged in but not authorized for this specific route
  if (allowedRoles && (!user.role || !allowedRoles.includes(user.role))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
