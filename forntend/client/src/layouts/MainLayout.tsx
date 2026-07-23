import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ShieldCheck, HeartHandshake, FileText } from 'lucide-react';

const MainLayout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500/20 selection:text-indigo-900">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      {/* Premium Enterprise Light Footer */}
      <footer className="w-full bg-white border-t border-slate-200/80 py-6 px-6 text-xs text-slate-500 mt-auto shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-slate-600 font-medium">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <p>© {new Date().getFullYear()} Enterprise JobPortal. Nền tảng tuyển dụng doanh nghiệp hàng đầu.</p>
          </div>
          <div className="flex items-center space-x-6 font-semibold">
            <span className="hover:text-indigo-600 cursor-pointer transition-colors flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Điều khoản dịch vụ
            </span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5" /> Chính sách bảo mật
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
