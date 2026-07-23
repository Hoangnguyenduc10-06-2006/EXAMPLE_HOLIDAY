import React, { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowRight,
  Eye,
} from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";

interface Job {
  id: number;
  title: string;
  description: string;
  salaryRange: string;
  status: string;
}

interface Application {
  id: number;
  jobId: number;
  jobTitle: string;
  candidateUsername: string;
  coverLetter: string;
  cvUrl: string;
  status: string;
  appliedAt: string;
}

const EmployerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<Application[]>([]);

  const [stats, setStats] = useState({
    totalJobs: 0,
    approvedJobs: 0,
    pendingJobs: 0,
    totalApps: 0,
    pendingApps: 0,
    reviewingApps: 0,
    acceptedApps: 0,
    rejectedApps: 0,
  });

  const [activeSegment, setActiveSegment] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    let jobsList: Job[] = [];
    let appsList: Application[] = [];

    // Fetch employer jobs safely
    try {
      const jobsRes = await axiosClient.get('/v1/employer/jobs');
      const rawJobs = jobsRes.data?.data;
      if (Array.isArray(rawJobs)) {
        jobsList = rawJobs;
      } else if (Array.isArray(jobsRes.data)) {
        jobsList = jobsRes.data;
      }
    } catch (err) {
      console.warn('Could not fetch employer jobs:', err);
    }

    // Fetch employer applications safely
    try {
      const appsRes = await axiosClient.get('/v1/employer/applications');
      const rawApps = appsRes.data?.data;
      if (Array.isArray(rawApps)) {
        appsList = rawApps;
      } else if (Array.isArray(appsRes.data)) {
        appsList = appsRes.data;
      }
      setApplications(appsList);
    } catch (err) {
      console.warn('Could not fetch employer applications:', err);
    }

    // Compute statistics
    const totalJobs = jobsList.length;
    const approvedJobs = jobsList.filter((j: Job) => j.status === 'APPROVED').length;
    const pendingJobs = jobsList.filter((j: Job) => j.status === 'PENDING_APPROVAL').length;

    const totalApps = appsList.length;
    const pendingApps = appsList.filter((a: Application) => a.status === 'PENDING').length;
    const reviewingApps = appsList.filter((a: Application) => a.status === 'REVIEWING').length;
    const acceptedApps = appsList.filter((a: Application) => a.status === 'ACCEPTED').length;
    const rejectedApps = appsList.filter((a: Application) => a.status === 'REJECTED').length;

    setStats({
      totalJobs,
      approvedJobs,
      pendingJobs,
      totalApps,
      pendingApps,
      reviewingApps,
      acceptedApps,
      rejectedApps,
    });
    setLoading(false);
  };

  useEffect(() => {
    const loadDashboard = async () => {
      await fetchDashboardData();
    };

    loadDashboard();
  }, []);

  const appStatusData = [
    {
      label: "Chờ duyệt",
      value: stats.pendingApps || 0,
      color: "#f59e0b",
      status: "PENDING",
    },
    {
      label: "Đang xem xét",
      value: stats.reviewingApps || 0,
      color: "#6366f1",
      status: "REVIEWING",
    },
    {
      label: "Đồng ý nhận",
      value: stats.acceptedApps || 0,
      color: "#10b981",
      status: "ACCEPTED",
    },
    {
      label: "Từ chối",
      value: stats.rejectedApps || 0,
      color: "#ef4444",
      status: "REJECTED",
    },
  ];

  const totalAppDoughnut = appStatusData.reduce(
    (sum, item) => sum + item.value,
    0,
  );
  let accumulatedPercent = 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Bảng Điều Khiển Nhà Tuyển Dụng
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            Theo dõi tin đăng tuyển và tiến trình xử lý hồ sơ ứng tuyển của
            doanh nghiệp.
          </p>
        </div>
        <Button
          onClick={fetchDashboardData}
          disabled={loading}
          variant="secondary"
          size="sm"
          leftIcon={
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          }
        >
          Tải lại dữ liệu
        </Button>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <Skeleton variant="card" count={4} />
          </div>
        </div>
      ) : (
        <>
          {/* KPI Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Total Jobs */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Tin tuyển dụng
                  </p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
                    {stats.totalJobs}
                  </h3>
                </div>
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-600">
                  {stats.approvedJobs} Hoạt động
                </span>
                <span className="text-amber-600">
                  {stats.pendingJobs} Chờ duyệt
                </span>
              </div>
            </Card>

            {/* Total Applications */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Hồ sơ ứng tuyển
                  </p>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
                    {stats.totalApps}
                  </h3>
                </div>
                <div className="p-3 bg-violet-50 text-violet-600 rounded-2xl border border-violet-100">
                  <Users className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-bold">
                <span className="text-amber-600">
                  {stats.pendingApps} Mới nhất
                </span>
                <span className="text-indigo-600">
                  {stats.reviewingApps} Đang xem xét
                </span>
              </div>
            </Card>

            {/* Accepted Applications */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Hồ sơ trúng tuyển
                  </p>
                  <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">
                    {stats.acceptedApps}
                  </h3>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500 font-medium">
                Đạt yêu cầu phỏng vấn / nhận việc
              </p>
            </Card>

            {/* Rejected Applications */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Hồ sơ từ chối
                  </p>
                  <h3 className="text-3xl font-extrabold text-rose-600 mt-1">
                    {stats.rejectedApps}
                  </h3>
                </div>
                <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100">
                  <XCircle className="w-6 h-6" />
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500 font-medium">
                Hồ sơ chưa đạt yêu cầu
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* SVG Doughnut */}
            <Card className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Phân bổ trạng thái ứng tuyển
                </h3>
                <p className="text-xs text-slate-500 mt-1 mb-4 font-medium">
                  Tỉ lệ phần trăm kết quả xử lý hồ sơ.
                </p>
              </div>

              <div className="relative flex justify-center items-center h-40">
                <svg width="130" height="130" viewBox="0 0 100 100">
                  {totalAppDoughnut === 0 ? (
                    <circle
                      cx="50"
                      cy="50"
                      r="35"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="10"
                    />
                  ) : (
                    appStatusData.map((item, idx) => {
                      const percentage = (item.value / totalAppDoughnut) * 100;
                      const strokeLength = (percentage / 100) * 220;
                      const strokeOffset =
                        220 - strokeLength + accumulatedPercent;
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
                          strokeWidth={isHovered ? 14 : 10}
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
                  <span className="text-2xl font-black text-slate-900">
                    {stats.totalApps}
                  </span>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Tổng HS
                  </p>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                {appStatusData.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl transition-colors ${
                      activeSegment === item.status ? "bg-slate-100" : ""
                    }`}
                  >
                    <span className="flex items-center text-slate-600 font-semibold">
                      <span
                        className="w-2.5 h-2.5 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      ></span>
                      {item.label}
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.value} (
                      {totalAppDoughnut > 0
                        ? Math.round((item.value / totalAppDoughnut) * 100)
                        : 0}
                      %)
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* List of recent applications */}
            <Card className="p-6 lg:col-span-2 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  Hồ sơ ứng tuyển gần đây
                </h3>
                <p className="text-xs text-slate-500 mb-4 font-medium">
                  Danh sách ứng viên vừa nộp đơn tuyển dụng gần nhất.
                </p>
              </div>

              <div className="overflow-x-auto grow">
                <table className="enterprise-table">
                  <thead>
                    <tr>
                      <th>Ứng viên</th>
                      <th>Vị trí ứng tuyển</th>
                      <th className="text-center">Trạng thái</th>
                      <th className="text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.slice(0, 5).map((app, i) => (
                      <tr key={i}>
                        <td className="font-bold text-slate-900">
                          {app.candidateUsername}
                        </td>
                        <td className="text-slate-600 font-medium truncate max-w-37.5">
                          {app.jobTitle}
                        </td>
                        <td className="text-center">
                          <Badge status={app.status} size="sm" />
                        </td>
                        <td className="text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => navigate("/employer/applications")}
                            leftIcon={<Eye className="w-3.5 h-3.5" />}
                          >
                            Chi tiết
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {applications.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-12 text-center text-slate-400 italic text-xs"
                        >
                          Chưa nhận được hồ sơ nào.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-4 text-right">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate("/employer/applications")}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Xem tất cả hồ sơ ({stats.totalApps})
                </Button>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default EmployerDashboard;
