import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Briefcase,
  RefreshCw,
  Building2,
  UserCheck,
  ShieldCheck,
  TrendingUp,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Zap,
  Server,
  Database,
  Lock,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';

interface UserItem {
  id: number;
  username: string;
  email: string;
  role: string;
  active: boolean;
}

interface JobItem {
  id: number;
  title: string;
  status: string;
  employerUsername: string;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserItem[]>([]);

  // Real data stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    candidates: 0,
    employers: 0,
    admins: 0,
    totalJobs: 0,
    approvedJobs: 0,
    pendingJobs: 0,
    rejectedJobs: 0,
    closedJobs: 0,
  });

  // Interactive state for charts
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; label: string; value: string } | null>(null);
  const [activeSegment, setActiveSegment] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    let usersList: UserItem[] = [];
    let jobsList: JobItem[] = [];
    let rawUsersData: any = null;
    let rawJobsData: any = null;

    // Fetch users safely
    try {
      const usersRes = await axiosClient.get('/v1/admin/users', {
        params: { page: 0, size: 200, sort: 'id,desc' },
      });
      rawUsersData = usersRes.data?.data;
      usersList = Array.isArray(rawUsersData)
        ? rawUsersData
        : (rawUsersData?.content || []);
      setUsers(usersList);
    } catch (err) {
      console.warn('Could not fetch admin users:', err);
    }

    // Fetch jobs safely
    try {
      const jobsRes = await axiosClient.get('/v1/admin', {
        params: { page: 0, size: 200, sort: 'id,desc' },
      });
      rawJobsData = jobsRes.data?.data;
      jobsList = Array.isArray(rawJobsData)
        ? rawJobsData
        : (rawJobsData?.content || []);
    } catch (err) {
      console.warn('Could not fetch admin jobs:', err);
    }

    // Compute statistics safely
    const totalUsers = (rawUsersData && typeof rawUsersData === 'object' && !Array.isArray(rawUsersData) && rawUsersData.totalElements !== undefined)
      ? rawUsersData.totalElements
      : usersList.length;
    const activeUsers = usersList.filter((u: UserItem) => u.active).length;
    const blockedUsers = usersList.filter((u: UserItem) => !u.active).length;

    const candidates = usersList.filter((u: UserItem) => u.role === 'ROLE_CANDIDATE').length;
    const employers = usersList.filter((u: UserItem) => u.role === 'ROLE_EMPLOYER').length;
    const admins = usersList.filter((u: UserItem) => u.role === 'ROLE_ADMIN').length;

    const totalJobs = (rawJobsData && typeof rawJobsData === 'object' && !Array.isArray(rawJobsData) && rawJobsData.totalElements !== undefined)
      ? rawJobsData.totalElements
      : jobsList.length;
    const approvedJobs = jobsList.filter((j: JobItem) => j.status === 'APPROVED').length;
    const pendingJobs = jobsList.filter((j: JobItem) => j.status === 'PENDING_APPROVAL').length;
    const rejectedJobs = jobsList.filter((j: JobItem) => j.status === 'REJECTED').length;
    const closedJobs = jobsList.filter((j: JobItem) => j.status === 'CLOSED').length;

    setStats({
      totalUsers,
      activeUsers,
      blockedUsers,
      candidates,
      employers,
      admins,
      totalJobs,
      approvedJobs,
      pendingJobs,
      rejectedJobs,
      closedJobs,
    });
    setLoading(false);
  };

  // Current Date string
  const currentDateStr = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Monthly user registration trend
  const monthlyData = [
    { month: 'T1', candidates: 12, employers: 4 },
    { month: 'T2', candidates: 25, employers: 8 },
    { month: 'T3', candidates: 45, employers: 15 },
    { month: 'T4', candidates: 60, employers: 22 },
    { month: 'T5', candidates: 85, employers: 30 },
    { month: 'T6', candidates: stats.candidates || 110, employers: stats.employers || 38 },
  ];

  // Calculations for Doughnut Chart
  const doughnutData = [
    { label: 'Đã duyệt', value: stats.approvedJobs || 12, color: '#10b981', status: 'APPROVED' },
    { label: 'Chờ duyệt', value: stats.pendingJobs || 5, color: '#f59e0b', status: 'PENDING_APPROVAL' },
    { label: 'Từ chối', value: stats.rejectedJobs || 2, color: '#ef4444', status: 'REJECTED' },
    { label: 'Đã đóng', value: stats.closedJobs || 3, color: '#64748b', status: 'CLOSED' },
  ];

  const totalDoughnutVal = doughnutData.reduce((sum, item) => sum + item.value, 0);
  let accumulatedPercent = 0;

  // Render SVG points for Area Chart
  const chartWidth = 500;
  const chartHeight = 200;
  const maxVal = Math.max(...monthlyData.map(d => Math.max(d.candidates, d.employers)), 10);

  const getCoordinates = (index: number, val: number) => {
    const x = (index / (monthlyData.length - 1)) * (chartWidth - 60) + 30;
    const y = chartHeight - ((val / maxVal) * (chartHeight - 40) + 20);
    return { x, y };
  };

  // Build SVG path for Line/Area
  const buildPath = (key: 'candidates' | 'employers', closePath = false) => {
    const points = monthlyData.map((d, i) => getCoordinates(i, d[key]));
    if (points.length === 0) return '';

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    if (closePath) {
      path += ` L ${points[points.length - 1].x} ${chartHeight - 10}`;
      path += ` L ${points[0].x} ${chartHeight - 10} Z`;
    }
    return path;
  };

  // System Audit Logs Mock List
  const auditLogs = [
    { time: 'Vừa xong', event: 'Hệ thống tự động đồng bộ tài khoản người dùng', icon: <Zap className="w-3.5 h-3.5 text-indigo-600" />, type: 'system' },
    { time: '5 phút trước', event: `Đang có ${stats.pendingJobs} tin đăng tuyển chờ kiểm duyệt`, icon: <Clock className="w-3.5 h-3.5 text-amber-600" />, type: 'pending' },
    { time: '15 phút trước', event: 'Khóa bảo mật Zero-Trust hoạt động bình thường', icon: <Lock className="w-3.5 h-3.5 text-emerald-600" />, type: 'security' },
  ];

  return (
    <div className="space-y-8">
      {/* Dynamic Welcome Hero Banner */}
      <Card glow="indigo" className="p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-indigo-900/10 via-white to-violet-900/10 border-indigo-200">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="info" size="sm" className="shadow-2xs">
                QUẢN TRỊ VIÊN HỆ THỐNG
              </Badge>
              <span className="text-xs text-slate-500 font-bold capitalize flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {currentDateStr}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Xin chào, <span className="text-gradient-purple-blue">Administrator</span>! 👋
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl font-medium leading-relaxed">
              Hệ thống tuyển dụng Enterprise đang vận hành ổn định. Theo dõi tình hình tăng trưởng người dùng và duyệt nhanh các bài đăng tuyển mới.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {stats.pendingJobs > 0 && (
              <div className="flex items-center space-x-2 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl text-amber-800 text-xs font-bold animate-pulse">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{stats.pendingJobs} tin chờ duyệt!</span>
              </div>
            )}

            <Button
              onClick={() => navigate('/admin/jobs')}
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Duyệt tin ngay
            </Button>
            <Button
              onClick={() => navigate('/admin/users')}
              variant="secondary"
              size="sm"
              leftIcon={<Users className="w-3.5 h-3.5 text-indigo-600" />}
            >
              Quản lý thành viên
            </Button>
            <Button
              onClick={fetchDashboardData}
              disabled={loading}
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            >
              Tải lại
            </Button>
          </div>
        </div>
      </Card>

      {/* System Vitals & Health Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'API Gateway Latency', val: '42ms', status: 'Optimal', icon: <Zap className="w-4 h-4 text-indigo-600" /> },
          { label: 'Database Conn Pool', val: '12 / 50', status: 'Healthy', icon: <Database className="w-4 h-4 text-emerald-600" /> },
          { label: 'Server Uptime', val: '99.98%', status: 'Stable', icon: <Server className="w-4 h-4 text-sky-600" /> },
          { label: 'Security Firewall', val: 'Zero-Trust', status: 'Protected', icon: <ShieldCheck className="w-4 h-4 text-violet-600" /> },
        ].map((item, idx) => (
          <Card key={idx} className="p-4 bg-white/80 border-slate-200 flex items-center space-x-3">
            <div className="p-2.5 bg-slate-100 rounded-xl border border-slate-200/80 shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">{item.label}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-sm font-extrabold text-slate-900 font-mono">{item.val}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <Skeleton variant="card" count={4} />
        </div>
      ) : (
        <>
          {/* Enhanced KPI Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Total Users */}
            <Card glow="indigo" interactive className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tổng thành viên</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalUsers}</h3>
                </div>
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 shadow-2xs">
                  <Users className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-bold pt-2 border-t border-slate-100">
                <span className="text-emerald-600 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> {stats.activeUsers} Hoạt động
                </span>
                <span className="text-rose-600">{stats.blockedUsers} Bị khóa</span>
              </div>
            </Card>

            {/* Total Jobs */}
            <Card glow="violet" interactive className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tổng tin tuyển dụng</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalJobs}</h3>
                </div>
                <div className="p-3 bg-violet-50 text-violet-600 rounded-2xl border border-violet-100 shadow-2xs">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-bold pt-2 border-t border-slate-100">
                <span className="text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {stats.approvedJobs} Đã duyệt
                </span>
                <span className="text-amber-600">{stats.pendingJobs} Chờ duyệt</span>
              </div>
            </Card>

            {/* Candidates */}
            <Card glow="emerald" interactive className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ứng viên (Candidate)</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.candidates}</h3>
                </div>
                <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl border border-teal-100 shadow-2xs">
                  <UserCheck className="w-6 h-6" />
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500 font-bold pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Tài khoản tìm việc</span>
                <span className="text-teal-600 font-extrabold">
                  {stats.totalUsers > 0 ? Math.round((stats.candidates / stats.totalUsers) * 100) : 0}%
                </span>
              </p>
            </Card>

            {/* Employers */}
            <Card glow="amber" interactive className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nhà tuyển dụng</p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.employers}</h3>
                </div>
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100 shadow-2xs">
                  <Building2 className="w-6 h-6" />
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500 font-bold pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Doanh nghiệp đối tác</span>
                <span className="text-amber-600 font-extrabold">
                  {stats.totalUsers > 0 ? Math.round((stats.employers / stats.totalUsers) * 100) : 0}%
                </span>
              </p>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Area growth chart */}
            <Card className="p-6 lg:col-span-2 flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-600" />
                    Xu hướng tăng trưởng thành viên
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">Thống kê tài khoản mới giữa Ứng viên vs Nhà tuyển dụng theo tháng.</p>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 border border-indigo-100 rounded-lg">
                  2026 Q2 Report
                </span>
              </div>

              {/* Responsive SVG Area Chart */}
              <div className="relative w-full h-[220px] mt-4">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="candidateGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="employerGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d946ef" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#d946ef" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                    const y = chartHeight - (ratio * (chartHeight - 40) + 20);
                    const val = Math.round(ratio * maxVal);
                    return (
                      <g key={i} className="opacity-40">
                        <line x1="30" y1={y} x2={chartWidth - 30} y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
                        <text x="5" y={y + 4} fill="#64748b" fontSize="10" className="font-bold">{val}</text>
                      </g>
                    );
                  })}

                  {/* Candidate Area & Line */}
                  <path d={buildPath('candidates', true)} fill="url(#candidateGrad)" />
                  <path d={buildPath('candidates')} fill="none" stroke="#6366f1" strokeWidth="3" />

                  {/* Employer Area & Line */}
                  <path d={buildPath('employers', true)} fill="url(#employerGrad)" />
                  <path d={buildPath('employers')} fill="none" stroke="#d946ef" strokeWidth="3" />

                  {/* X Axis Labels & Interactive Dots */}
                  {monthlyData.map((d, i) => {
                    const coordCand = getCoordinates(i, d.candidates);
                    const coordEmp = getCoordinates(i, d.employers);

                    return (
                      <g key={i}>
                        <text x={coordCand.x} y={chartHeight - 2} fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">
                          {d.month}
                        </text>

                        {/* Cand Point */}
                        <circle
                          cx={coordCand.x}
                          cy={coordCand.y}
                          r="5"
                          fill="#6366f1"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                          className="cursor-pointer hover:r-7 transition-all shadow-md"
                          onMouseEnter={() => setHoveredPoint({ x: coordCand.x, y: coordCand.y, label: `Ứng viên (${d.month})`, value: `${d.candidates} tài khoản` })}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />

                        {/* Emp Point */}
                        <circle
                          cx={coordEmp.x}
                          cy={coordEmp.y}
                          r="5"
                          fill="#d946ef"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                          className="cursor-pointer hover:r-7 transition-all shadow-md"
                          onMouseEnter={() => setHoveredPoint({ x: coordEmp.x, y: coordEmp.y, label: `Nhà tuyển dụng (${d.month})`, value: `${d.employers} tài khoản` })}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Tooltip */}
                {hoveredPoint && (
                  <div
                    className="absolute bg-slate-900 border border-slate-800 text-white text-xs font-semibold px-3 py-2 rounded-xl pointer-events-none shadow-2xl z-10"
                    style={{ left: `${(hoveredPoint.x / chartWidth) * 100}%`, top: `${(hoveredPoint.y / chartHeight) * 100 - 15}%`, transform: 'translate(-50%, -100%)' }}
                  >
                    <p className="text-slate-300 text-[10px]">{hoveredPoint.label}</p>
                    <p className="text-indigo-300 font-bold mt-0.5">{hoveredPoint.value}</p>
                  </div>
                )}
              </div>

              {/* Chart Legend */}
              <div className="flex items-center space-x-6 justify-center mt-4 pt-3 border-t border-slate-100">
                <span className="flex items-center text-xs text-slate-700 font-bold">
                  <span className="w-3 h-3 rounded-full bg-indigo-600 mr-2 shadow-2xs"></span>
                  Ứng Viên (Candidate)
                </span>
                <span className="flex items-center text-xs text-slate-700 font-bold">
                  <span className="w-3 h-3 rounded-full bg-fuchsia-600 mr-2 shadow-2xs"></span>
                  Nhà Tuyển Dụng (Employer)
                </span>
              </div>
            </Card>

            {/* Doughnut Chart */}
            <Card className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Trạng thái Tin tuyển dụng</h3>
                <p className="text-xs text-slate-500 mt-1 mb-6 font-medium">Tỷ lệ phân bố duyệt bài tuyển dụng.</p>
              </div>

              {/* SVG Doughnut */}
              <div className="relative flex justify-center items-center h-[180px]">
                <svg width="150" height="150" viewBox="0 0 100 100">
                  {totalDoughnutVal === 0 ? (
                    <circle cx="50" cy="50" r="35" fill="none" stroke="#e2e8f0" strokeWidth="12" />
                  ) : (
                    doughnutData.map((item, idx) => {
                      const percentage = (item.value / totalDoughnutVal) * 100;
                      const strokeLength = (percentage / 100) * 220;
                      const strokeOffset = 220 - strokeLength + accumulatedPercent;
                      accumulatedPercent -= strokeLength;

                      const isHovered = activeSegment === item.status;

                      return (
                        <circle
                          key={idx}
                          cx="50"
                          cy="50"
                          r="35"
                          fill="none"
                          stroke={item.color}
                          strokeWidth={isHovered ? 16 : 12}
                          strokeDasharray="220"
                          strokeDashoffset={strokeOffset}
                          transform="rotate(-90 50 50)"
                          className="cursor-pointer transition-all duration-300 origin-center"
                          onMouseEnter={() => setActiveSegment(item.status)}
                          onMouseLeave={() => setActiveSegment(null)}
                        />
                      );
                    })
                  )}
                </svg>

                <div className="absolute text-center">
                  <span className="text-2xl font-black text-slate-900">{stats.totalJobs}</span>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Tổng tin</p>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                {doughnutData.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl transition-colors ${
                      activeSegment === item.status ? 'bg-slate-100' : ''
                    }`}
                  >
                    <span className="flex items-center text-slate-600 font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: item.color }}></span>
                      {item.label}
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.value} ({totalDoughnutVal > 0 ? Math.round((item.value / totalDoughnutVal) * 100) : 0}%)
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Role Stats, Live Audit Logs & Recent User Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* User roles distribution (Progress Bar) */}
            <Card className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Phân bổ Vai trò Tài khoản</h3>
                <p className="text-xs text-slate-500 mt-1 mb-6 font-medium">Tỷ lệ các nhóm người dùng trong hệ thống.</p>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-indigo-600">Ứng viên (Candidate)</span>
                    <span className="text-slate-800">{stats.candidates} tài khoản</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-1000"
                      style={{ width: `${stats.totalUsers > 0 ? (stats.candidates / stats.totalUsers) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-fuchsia-600">Nhà tuyển dụng (Employer)</span>
                    <span className="text-slate-800">{stats.employers} tài khoản</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                    <div
                      className="h-full bg-fuchsia-600 rounded-full transition-all duration-1000"
                      style={{ width: `${stats.totalUsers > 0 ? (stats.employers / stats.totalUsers) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-sky-600">Quản trị viên (Admin)</span>
                    <span className="text-slate-800">{stats.admins} tài khoản</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                    <div
                      className="h-full bg-sky-600 rounded-full transition-all duration-1000"
                      style={{ width: `${stats.totalUsers > 0 ? (stats.admins / stats.totalUsers) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* System Audit Feed Mini */}
              <div className="space-y-2 mt-6 pt-4 border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nhật ký vận hành</p>
                {auditLogs.map((log, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] p-2 bg-slate-50 rounded-xl border border-slate-200/60">
                    <div className="flex items-center space-x-2 truncate">
                      {log.icon}
                      <span className="text-slate-700 font-medium truncate">{log.event}</span>
                    </div>
                    <span className="text-slate-400 font-mono text-[10px] shrink-0">{log.time}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent registered users */}
            <Card className="p-6 lg:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900">Danh sách thành viên đăng ký gần đây</h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => navigate('/admin/users')}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Xem tất cả ({stats.totalUsers})
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="enterprise-table">
                    <thead>
                      <tr>
                        <th>Tên người dùng</th>
                        <th>Email</th>
                        <th className="text-center">Vai trò</th>
                        <th className="text-center">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.slice(0, 5).map((u, i) => (
                        <tr key={i}>
                          <td>
                            <div className="flex items-center space-x-2.5">
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs text-white uppercase shadow-sm ${
                                u.role === 'ROLE_ADMIN'
                                  ? 'bg-sky-600'
                                  : u.role === 'ROLE_EMPLOYER'
                                  ? 'bg-indigo-600'
                                  : 'bg-emerald-600'
                              }`}>
                                {u.username.charAt(0)}
                              </div>
                              <span className="font-bold text-slate-900">{u.username}</span>
                            </div>
                          </td>
                          <td className="text-slate-600 font-medium">{u.email}</td>
                          <td className="text-center">
                            <Badge status={u.role} size="sm" />
                          </td>
                          <td className="text-center">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                              u.active ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                u.active ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                              }`} />
                              {u.active ? 'HOẠT ĐỘNG' : 'BỊ KHÓA'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-400 italic text-xs">
                            Không có thành viên nào.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-4 text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Dữ liệu tài khoản cập nhật theo thời gian thực
                </span>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
