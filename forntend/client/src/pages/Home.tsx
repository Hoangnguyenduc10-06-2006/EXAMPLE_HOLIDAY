import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import { toast } from "react-toastify";
import {
  Search,
  Briefcase,
  Building2,
  Users,
  CheckCircle2,
  TrendingUp,
  Flame,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Filter,
  FileSpreadsheet,
  Calendar,
  ExternalLink,
  FileText,
  Clock,
  Eye,
  Plus,
} from "lucide-react";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input, { Select } from "../components/ui/Input";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { formatCvUrl, getCvFileType } from "../utils/cvUtils";

interface Job {
  id: number;
  title: string;
  description: string;
  salaryRange: string;
  status: string;
  employerUsername: string;
}

interface ApplicationItem {
  id: number;
  jobId: number;
  jobTitle: string;
  candidateUsername: string;
  coverLetter: string;
  cvUrl: string;
  status: string;
  appliedAt: string;
}

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  // Candidate My Applications state
  const [myApplications, setMyApplications] = useState<ApplicationItem[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [candidateActiveTab, setCandidateActiveTab] = useState<"jobs" | "applications">("jobs");

  // Employer Home Dashboard state
  const [employerJobs, setEmployerJobs] = useState<Job[]>([]);
  const [employerApplications, setEmployerApplications] = useState<ApplicationItem[]>([]);
  const [employerActiveTab, setEmployerActiveTab] = useState<"applications" | "jobs">("applications");

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [salaryFilter, setSalaryFilter] = useState("");

  // Quick Tags
  const quickTags = [
    "Tất cả",
    "IT",
    "Design",
    "Marketing",
    "Sales",
    "Intern",
    "Manager",
  ];

  useEffect(() => {
    if (user) {
      if (user.role === "ROLE_CANDIDATE") {
        fetchJobs();
        fetchMyApplications();
      } else if (user.role === "ROLE_EMPLOYER") {
        fetchEmployerDashboardData();
      } else if (user.role === "ROLE_ADMIN") {
        axiosClient
          .get("/v1/admin", { params: { size: 100 } })
          .then((res) => {
            const raw = res.data?.data;
            const list = Array.isArray(raw) ? raw : raw?.content || [];
            const pending = list.filter(
              (j: any) => j.status === "PENDING_APPROVAL",
            ).length;
            setPendingCount(pending);
          })
          .catch((err) => console.error(err));
      }
    }
  }, [user]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get("/v1/candidate/jobs");
      const jobsList = response.data.data || [];
      const approvedJobs = jobsList.filter(
        (job: Job) => job.status === "APPROVED",
      );
      setJobs(approvedJobs);
      setFilteredJobs(approvedJobs);
    } catch (error: any) {
      console.error(error);
      toast.error("Không thể tải danh sách việc làm");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    setLoadingApplications(true);
    try {
      const response = await axiosClient.get(
        "/v1/candidate/jobs/applications",
      );
      const apps = response.data.data || [];
      setMyApplications(apps);
    } catch (error: any) {
      console.warn("Fallback fetching candidate applications:", error);
      setMyApplications([]);
    } finally {
      setLoadingApplications(false);
    }
  };

  const fetchEmployerDashboardData = async () => {
    setLoading(true);
    try {
      const jobsRes = await axiosClient.get("/v1/employer/jobs");
      const jobsList = jobsRes.data.data || [];
      setEmployerJobs(jobsList);

      const appsRes = await axiosClient.get("/v1/employer/applications");
      const appsList = appsRes.data.data || [];
      setEmployerApplications(appsList);

      const pending = appsList.filter(
        (a: any) => a.status === "PENDING",
      ).length;
      setPendingCount(pending);
    } catch (error: any) {
      console.error(error);
      toast.error("Không thể tải dữ liệu nhà tuyển dụng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = jobs;

    if (searchTerm.trim() !== "") {
      const query = searchTerm.toLowerCase();
      result = result.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.description.toLowerCase().includes(query) ||
          job.employerUsername.toLowerCase().includes(query),
      );
    }

    if (salaryFilter !== "") {
      result = result.filter((job) => {
        if (!job.salaryRange) return false;
        return job.salaryRange
          .toLowerCase()
          .includes(salaryFilter.toLowerCase());
      });
    }

    setFilteredJobs(result);
  }, [searchTerm, salaryFilter, jobs]);

  const handleTagClick = (tag: string) => {
    if (tag === "Tất cả") {
      setSearchTerm("");
    } else {
      setSearchTerm(tag);
    }
  };

  // 1. Render for Guest (Not logged in)
  if (!user) {
    return (
      <div className="space-y-20 py-4">
        {/* Hero Section */}
        <div className="relative text-center max-w-5xl mx-auto space-y-6 pt-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            Nền tảng tuyển dụng doanh nghiệp thế hệ mới
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Kết nối nhân tài & doanh nghiệp hàng đầu <br />
            <span className="text-gradient-purple-blue">
              thông qua trải nghiệm tuyển dụng hiện đại
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
            Nền tảng quản trị và kết nối việc làm chuẩn Enterprise SaaS. Đăng tin tuyển dụng, sàng lọc ứng viên và quản lý quy trình nộp đơn an toàn, chuyên nghiệp.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Tham gia ngay với vai trò Ứng viên
              </Button>
            </Link>
            <Link to="/register">
              <Button
                size="lg"
                variant="secondary"
                leftIcon={<Building2 className="w-4 h-4 text-indigo-600" />}
              >
                Đăng tuyển làm Nhà tuyển dụng
              </Button>
            </Link>
          </div>
        </div>

        {/* Enterprise Key Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {[
            {
              value: "5,000+",
              label: "Công việc hàng đầu",
              icon: <Briefcase className="w-5 h-5 text-indigo-600" />,
            },
            {
              value: "1,200+",
              label: "Doanh nghiệp tin dùng",
              icon: <Building2 className="w-5 h-5 text-violet-600" />,
            },
            {
              value: "25,000+",
              label: "Hồ sơ đã nộp",
              icon: <Users className="w-5 h-5 text-emerald-600" />,
            },
            {
              value: "98%",
              label: "Tỉ lệ phản hồi nhanh",
              icon: <TrendingUp className="w-5 h-5 text-amber-600" />,
            },
          ].map((stat, i) => (
            <Card key={i} className="text-center p-6">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-3">
                {stat.icon}
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {stat.value}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-bold">
                {stat.label}
              </p>
            </Card>
          ))}
        </div>

        {/* 3-Step Bento Process */}
        <div className="space-y-10 max-w-5xl mx-auto">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Quy trình tuyển dụng & ứng tuyển tối ưu
            </h2>
            <p className="text-sm text-slate-600 font-medium">
              Dễ dàng bắt đầu trong 3 bước ngắn gọn
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Tạo tài khoản hồ sơ",
                desc: "Đăng ký tài khoản ứng viên trong 1 phút, chuẩn bị thông tin kỹ năng và sẵn sàng ứng tuyển.",
                icon: <Users className="w-6 h-6 text-indigo-600" />,
              },
              {
                step: "02",
                title: "Tìm kiếm công việc",
                desc: "Tìm kiếm vị trí tuyển dụng theo mức lương, kỹ năng, ngành nghề và tên công ty.",
                icon: <Search className="w-6 h-6 text-violet-600" />,
              },
              {
                step: "03",
                title: "Nộp CV & Theo dõi",
                desc: "Nộp file CV (PDF / PNG / JPG) trực tiếp cùng thư giới thiệu ngắn gọn và nhận phản hồi tức thì.",
                icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
              },
            ].map((item, i) => (
              <Card key={i} className="p-6 relative space-y-4">
                <span className="absolute top-6 right-6 text-4xl font-black text-slate-200 font-mono">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {item.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Render for Admin (Admin Welcome Portal Banner)
  if (user.role === "ROLE_ADMIN") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-8">
        <Card
          glow="indigo"
          className="max-w-2xl w-full text-center p-8 sm:p-10"
        >
          <div className="space-y-6">
            <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 text-white rounded-3xl flex items-center justify-center mx-auto border border-indigo-400/30 shadow-xl shadow-indigo-500/25">
              <ShieldCheck className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <Badge variant="info" size="md">
                Quản trị hệ thống
              </Badge>

              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Xin chào,{" "}
                <span className="text-gradient-purple-blue">
                  {user.username}
                </span>
                !
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed font-medium">
                Hệ thống quản lý bài đăng và người dùng đã sẵn sàng. Bạn có thể theo dõi thống kê hoặc phê duyệt các bài đăng tuyển dụng mới.
              </p>
            </div>

            {pendingCount !== null && pendingCount > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center gap-3 text-xs sm:text-sm text-amber-800 font-bold animate-pulse max-w-md mx-auto">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  Có {pendingCount} tin tuyển dụng mới đang chờ phê duyệt!
                </span>
              </div>
            )}

            <div className="pt-2">
              <Button
                size="lg"
                onClick={() => navigate("/admin/dashboard")}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Chuyển đến Bảng điều khiển Quản trị
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // 3. Render for Employer Logged In
  if (user.role === "ROLE_EMPLOYER") {
    const totalPostedJobs = employerJobs.length;
    const totalAppsReceived = employerApplications.length;
    const pendingAppsCount = employerApplications.filter(
      (a) => a.status === "PENDING",
    ).length;
    const acceptedAppsCount = employerApplications.filter(
      (a) => a.status === "ACCEPTED",
    ).length;

    return (
      <div className="space-y-8">
        {/* Welcome Header */}
        <Card glow="violet" className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <Badge variant="purple">Cổng thông tin Nhà Tuyển Dụng</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Xin chào,{" "}
                <span className="text-gradient-purple-blue">
                  {user.username}
                </span>
                !
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm font-medium">
                Quản lý các tin tuyển dụng đã đăng và theo dõi danh sách ứng viên nộp đơn ứng tuyển theo thời gian thực.
              </p>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <Button
                onClick={() => navigate("/employer/jobs")}
                variant="primary"
                size="md"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Đăng tin tuyển dụng mới
              </Button>
            </div>
          </div>
        </Card>

        {/* Employer KPI Metrics Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="p-5 flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Tin đã đăng
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {totalPostedJobs}
              </p>
            </div>
          </Card>

          <Card className="p-5 flex items-center space-x-4">
            <div className="p-3 bg-violet-50 text-violet-600 rounded-2xl border border-violet-100">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Hồ sơ đã nhận
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {totalAppsReceived}
              </p>
            </div>
          </Card>

          <Card className="p-5 flex items-center space-x-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Cần xử lý ngay
              </p>
              <p className="text-2xl font-extrabold text-amber-600 mt-0.5">
                {pendingAppsCount}
              </p>
            </div>
          </Card>

          <Card className="p-5 flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Hồ sơ trúng tuyển
              </p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">
                {acceptedAppsCount}
              </p>
            </div>
          </Card>
        </div>

        {/* Employer Tab Switcher */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="flex space-x-3">
            <button
              onClick={() => setEmployerActiveTab("applications")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                employerActiveTab === "applications"
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                  : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Hồ sơ ứng tuyển nhận được ({totalAppsReceived})</span>
              {pendingAppsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
            </button>

            <button
              onClick={() => setEmployerActiveTab("jobs")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                employerActiveTab === "jobs"
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                  : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Tin tuyển dụng của công ty ({totalPostedJobs})</span>
            </button>
          </div>

          <Button
            size="sm"
            variant="secondary"
            onClick={fetchEmployerDashboardData}
            leftIcon={<Clock className="w-3.5 h-3.5 text-indigo-600" />}
          >
            Tải lại dữ liệu
          </Button>
        </div>

        {/* EMPLOYER TAB 1: APPLICATIONS RECEIVED */}
        {employerActiveTab === "applications" && (
          <Card className="p-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Danh sách ứng viên đã nộp hồ sơ
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Xem danh sách chi tiết ứng viên, thư xin việc, file CV và cập nhật trạng thái tuyển dụng.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate("/employer/applications")}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Trang quản lý hồ sơ nâng cao
              </Button>
            </div>

            {loading ? (
              <Skeleton variant="card" count={3} />
            ) : employerApplications.length === 0 ? (
              <EmptyState
                icon="inbox"
                title="Chưa có ứng viên nào nộp hồ sơ"
                description="Tin đăng tuyển của bạn sẽ sớm nhận được hồ sơ từ các ứng viên tiềm năng."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="enterprise-table">
                  <thead>
                    <tr>
                      <th>Tên ứng viên</th>
                      <th>Vị trí ứng tuyển</th>
                      <th>Ngày nộp</th>
                      <th className="text-center">Trạng thái hồ sơ</th>
                      <th className="text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employerApplications.map((app) => (
                      <tr key={app.id}>
                        <td className="font-bold text-slate-900">
                          {app.candidateUsername}
                        </td>
                        <td className="text-slate-600 font-medium">
                          {app.jobTitle}
                        </td>
                        <td className="text-xs text-slate-500 font-medium">
                          {new Date(app.appliedAt).toLocaleDateString("vi-VN")}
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
                            Xem & Xử lý
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* EMPLOYER TAB 2: COMPANY POSTED JOBS */}
        {employerActiveTab === "jobs" && (
          <Card className="p-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Danh sách vị trí đăng tuyển dụng
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Theo dõi trạng thái phê duyệt tin tuyển dụng từ Quản trị viên hệ thống.
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => navigate("/employer/jobs")}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Đăng tin mới
              </Button>
            </div>

            {loading ? (
              <Skeleton variant="card" count={3} />
            ) : employerJobs.length === 0 ? (
              <EmptyState
                icon="inbox"
                title="Công ty chưa có tin tuyển dụng nào"
                description="Tạo bài tuyển dụng mới ngay bây giờ để thu hút ứng viên chất lượng."
                actionLabel="Đăng tin tuyển dụng"
                onAction={() => navigate("/employer/jobs")}
              />
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {employerJobs.map((job) => {
                  const jobAppsCount = employerApplications.filter(
                    (a) => a.jobId === job.id,
                  ).length;

                  return (
                    <Card
                      key={job.id}
                      interactive
                      className="p-6 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-slate-900 text-base">
                            {job.title}
                          </h4>
                          <Badge status={job.status} size="sm" />
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {job.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-700">
                          {job.salaryRange || "Thỏa thuận"}
                        </span>
                        <span className="font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                          {jobAppsCount} Hồ sơ nộp
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </Card>
        )}
      </div>
    );
  }

  // 4. Render for Candidate Logged In
  const totalActiveJobs = jobs.length;
  const totalAppliedCount = myApplications.length;
  const acceptedApplicationsCount = myApplications.filter(
    (a) => a.status === "ACCEPTED",
  ).length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <Card glow="indigo" className="p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="purple">Cổng thông tin tuyển dụng Ứng viên</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Xin chào,{" "}
              <span className="text-gradient-purple-blue">{user.username}</span>
              !
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm font-medium">
              Khám phá các vị trí tuyển dụng hàng đầu và theo dõi trực tiếp trạng thái hồ sơ bạn đã ứng tuyển.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center min-w-[120px] shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Việc làm đang tuyển
              </span>
              <span className="text-2xl font-extrabold text-indigo-600 mt-0.5 block">
                {totalActiveJobs}
              </span>
            </div>

            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 text-center min-w-[120px] shadow-2xs">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                Hồ sơ đã ứng tuyển
              </span>
              <span className="text-2xl font-extrabold text-indigo-700 mt-0.5 block">
                {totalAppliedCount}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Candidate Main Navigation Tab Switcher */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex space-x-3">
          <button
            onClick={() => setCandidateActiveTab("jobs")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              candidateActiveTab === "jobs"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Việc làm tuyển dụng ({totalActiveJobs})</span>
          </button>

          <button
            onClick={() => setCandidateActiveTab("applications")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              candidateActiveTab === "applications"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Hồ sơ đã ứng tuyển của tôi ({totalAppliedCount})</span>
            {acceptedApplicationsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            )}
          </button>
        </div>

        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            fetchJobs();
            fetchMyApplications();
          }}
          leftIcon={<Clock className="w-3.5 h-3.5 text-indigo-600" />}
        >
          Cập nhật dữ liệu
        </Button>
      </div>

      {/* TAB 1: AVAILABLE JOBS */}
      {candidateActiveTab === "jobs" && (
        <div className="space-y-6">
          {/* Enterprise Search & Filter Bar */}
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-grow">
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                  placeholder="Tìm kiếm vị trí tuyển dụng, mô tả hoặc tên công ty..."
                />
              </div>

              <div className="w-full md:w-60 shrink-0">
                <Select
                  value={salaryFilter}
                  onChange={(e) => setSalaryFilter(e.target.value)}
                >
                  <option value="">Tất cả mức lương</option>
                  <option value="Thỏa thuận">Thỏa thuận</option>
                  <option value="Triệu">Mức lương Triệu VNĐ</option>
                  <option value="USD">Mức lương USD</option>
                </Select>
              </div>
            </div>

            {/* Quick Tag Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mr-2 flex items-center gap-1">
                <Filter className="w-3 h-3 text-slate-400" /> Từ khóa hot:
              </span>
              {quickTags.map((tag) => {
                const isActive =
                  (tag === "Tất cả" && searchTerm === "") ||
                  searchTerm.toLowerCase() === tag.toLowerCase();

                return (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-500/20"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Jobs Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              <Skeleton variant="card" count={4} />
            </div>
          ) : filteredJobs.length === 0 ? (
            <EmptyState
              icon="search"
              title="Không tìm thấy công việc nào"
              description="Hãy thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc mức lương."
              actionLabel="Xóa bộ lọc tìm kiếm"
              onAction={() => {
                setSearchTerm("");
                setSalaryFilter("");
              }}
            />
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  interactive
                  className="p-6 flex flex-col justify-between group space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                          {job.title}
                        </h3>
                        <p className="text-xs text-indigo-600 font-bold flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>{job.employerUsername}</span>
                        </p>
                      </div>
                      <Badge variant="success" size="sm">
                        {job.salaryRange || "Thỏa thuận"}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-medium">
                      {job.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    {job.id % 2 === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 border border-rose-200 rounded-full">
                        <Flame className="w-3 h-3 text-rose-500" /> HOT
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 border border-teal-200 rounded-full">
                        <Sparkles className="w-3 h-3 text-teal-500" /> MỚI
                      </span>
                    )}

                    <Button
                      size="sm"
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Xem chi tiết & Ứng tuyển
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY APPLIED JOBS & STATUS TRACKER */}
      {candidateActiveTab === "applications" && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Hồ sơ công việc bạn đã ứng tuyển
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Theo dõi kết quả xử lý và phản hồi trực tiếp từ Nhà tuyển dụng đối với các vị trí bạn nộp đơn.
                </p>
              </div>
              <Badge variant="purple" size="md">
                TỔNG CỘNG: {myApplications.length} HỒ SƠ
              </Badge>
            </div>

            {loadingApplications ? (
              <div className="p-4">
                <Skeleton variant="card" count={2} />
              </div>
            ) : myApplications.length === 0 ? (
              <EmptyState
                icon="inbox"
                title="Bạn chưa ứng tuyển công việc nào"
                description="Khám phá ngay danh sách việc làm hấp dẫn đang mở tuyển để nộp CV của bạn."
                actionLabel="Khám phá việc làm ngay"
                onAction={() => setCandidateActiveTab("jobs")}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="enterprise-table">
                  <thead>
                    <tr>
                      <th>Vị trí ứng tuyển</th>
                      <th>Mã hồ sơ</th>
                      <th>Ngày nộp</th>
                      <th className="text-center">Trạng thái xử lý</th>
                      <th className="text-right">Tài liệu CV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myApplications.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <div className="space-y-0.5">
                            <p
                              className="font-bold text-slate-900 text-sm hover:text-indigo-600 cursor-pointer"
                              onClick={() => navigate(`/jobs/${app.jobId}`)}
                            >
                              {app.jobTitle}
                            </p>
                            <p className="text-xs text-slate-500 font-mono">
                              Job ID: #{app.jobId}
                            </p>
                          </div>
                        </td>
                        <td className="font-mono text-xs font-bold text-slate-400">
                          #{app.id}
                        </td>
                        <td>
                          <span className="text-xs text-slate-600 font-semibold flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(app.appliedAt).toLocaleDateString(
                              "vi-VN",
                            )}
                          </span>
                        </td>
                        <td className="text-center">
                          <Badge status={app.status} size="md" />
                        </td>
                        <td className="text-right">
                          {app.cvUrl ? (
                            <a
                              href={formatCvUrl(app.cvUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200 transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5 text-indigo-600" />
                              <span>
                                Xem CV ({getCvFileType(app.cvUrl)})
                              </span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              Không có file CV
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default Home;
