import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Activity } from 'lucide-react';

const DashboardLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main dashboard window */}
      <div className="flex-grow flex flex-col min-h-screen overflow-y-auto">
        <header className="px-8 py-4 border-b border-slate-200/80 bg-white flex justify-between items-center shrink-0 shadow-2xs">
          <div className="flex items-center space-x-3">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Bảng Điều Khiển Quản Trị Enterprise</h2>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-slate-700 font-bold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                Hệ thống hoạt động bình thường
              </span>
            </div>
          </div>
        </header>

        {/* Dashboard page content */}
        <main className="flex-grow p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
