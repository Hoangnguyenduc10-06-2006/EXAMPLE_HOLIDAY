import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { toast } from 'react-toastify';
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
  DollarSign,
  Filter,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input, { Select } from '../components/ui/Input';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';

interface Job {
  id: number;
  title: string;
  description: string;
  salaryRange: string;
  status: string;
  employerUsername: string;
}

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [salaryFilter, setSalaryFilter] = useState('');

  // Quick Tags
  const quickTags = ['Tất cả', 'IT', 'Design', 'Marketing', 'Sales', 'Intern', 'Manager'];

  useEffect(() => {
    if (user) {
      if (user.role === 'ROLE_CANDIDATE') {
        fetchJobs();
      } else if (user.role === 'ROLE_ADMIN') {
        axiosClient.get('/v1/admin', { params: { size: 100 } }).then((res) => {
          const raw = res.data?.data;
          const list = Array.isArray(raw) ? raw : (raw?.content || []);
          const pending = list.filter((j: any) => j.status === 'PENDING_APPROVAL').length;
          setPendingCount(pending);
        }).catch(err => console.error(err));
      } else if (user.role === 'ROLE_EMPLOYER') {
        axiosClient.get('/v1/employer/applications').then((res) => {
          const list = res.data.data || [];
          const pending = list.filter((a: any) => a.status === 'PENDING').length;
          setPendingCount(pending);
        }).catch(err => console.error(err));
      }
    }
  }, [user]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/v1/candidate/jobs');
      const jobsList = response.data.data || [];
      // Only show jobs that are approved
      const approvedJobs = jobsList.filter((job: Job) => job.status === 'APPROVED');
      setJobs(approvedJobs);
      setFilteredJobs(approvedJobs);
    } catch (error: any) {
      console.error(error);
      toast.error('Không thể tải danh sách việc làm');
    } finally {
      setLoading(false);
    }
  };

  // Handle client-side search and filter
  useEffect(() => {
    let result = jobs;

    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase();
      result = result.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.description.toLowerCase().includes(query) ||
          job.employerUsername.toLowerCase().includes(query)
      );
    }

    if (salaryFilter !== '') {
      result = result.filter((job) => {
        if (!job.salaryRange) return false;
        return job.salaryRange.toLowerCase().includes(salaryFilter.toLowerCase());
      });
    }

    setFilteredJobs(result);
  }, [searchTerm, salaryFilter, jobs]);

  // Handle quick tag click
  const handleTagClick = (tag: string) => {
    if (tag === 'Tất cả') {
      setSearchTerm('');
    } else {
      setSearchTerm(tag);
    }
  };

  // 1. Render for Guest (Not logged in)
  if (!user) {
    return (
      <div className="space-y-24 py-6">
        {/* Hero Section */}
        <div className="relative text-center max-w-5xl mx-auto space-y-6 pt-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Nền tảng tuyển dụng doanh nghiệp thế hệ mới
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Kết nối nhân tài & doanh nghiệp hàng đầu <br />
            <span className="text-gradient-purple-blue">
              thông qua trải nghiệm tuyển dụng hiện đại
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
            Nền tảng quản trị và kết nối việc làm chuẩn Enterprise SaaS. Đăng tin tuyển dụng, sàng lọc ứng viên và quản lý quy trình nộp đơn an toàn, chuyên nghiệp.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Tham gia ngay với vai trò Ứng viên
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="secondary" leftIcon={<Building2 className="w-4 h-4 text-indigo-400" />}>
                Đăng tuyển làm Nhà tuyển dụng
              </Button>
            </Link>
          </div>
        </div>

        {/* Enterprise Key Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {[
            { value: '5,000+', label: 'Công việc hàng đầu', icon: <Briefcase className="w-5 h-5 text-indigo-400" /> },
            { value: '1,200+', label: 'Doanh nghiệp tin dùng', icon: <Building2 className="w-5 h-5 text-violet-400" /> },
            { value: '25,000+', label: 'Hồ sơ đã nộp', icon: <Users className="w-5 h-5 text-emerald-400" /> },
            { value: '98%', label: 'Tỉ lệ phản hồi nhanh', icon: <TrendingUp className="w-5 h-5 text-amber-400" /> },
          ].map((stat, i) => (
            <Card key={i} className="text-center p-6">
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-3">
                {stat.icon}
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">{stat.label}</p>
            </Card>
          ))}
        </div>

        {/* 3-Step Bento Process */}
        <div className="space-y-10 max-w-5xl mx-auto">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Quy trình tuyển dụng & ứng tuyển tối ưu</h2>
            <p className="text-sm text-slate-400">Dễ dàng bắt đầu trong 3 bước ngắn gọn</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Tạo tài khoản hồ sơ',
                desc: 'Đăng ký tài khoản ứng viên trong 1 phút, chuẩn bị thông tin kỹ năng và sẵn sàng ứng tuyển.',
                icon: <Users className="w-6 h-6 text-indigo-400" />,
              },
              {
                step: '02',
                title: 'Tìm kiếm công việc',
                desc: 'Tìm kiếm vị trí tuyển dụng theo mức lương, kỹ năng, ngành nghề và tên công ty.',
                icon: <Search className="w-6 h-6 text-violet-400" />,
              },
              {
                step: '03',
                title: 'Nộp CV & Theo dõi',
                desc: 'Nộp file CV (PDF) trực tiếp cùng thư giới thiệu ngắn gọn và nhận phản hồi tức thì.',
                icon: <CheckCircle2 className="w-6 h-6 text-emerald-400" />,
              },
            ].map((item, i) => (
              <Card key={i} className="p-6 relative space-y-4">
                <span className="absolute top-6 right-6 text-4xl font-black text-slate-800/40 font-mono">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-white pt-2">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Render for Employer or Admin (Dashboard Portal Banner)
  if (user.role === 'ROLE_ADMIN' || user.role === 'ROLE_EMPLOYER') {
    const isAdmin = user.role === 'ROLE_ADMIN';
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-8">
        <Card glow="indigo" className="max-w-2xl w-full text-center p-8 sm:p-10">
          <div className="space-y-6">
            <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-3xl flex items-center justify-center mx-auto border border-indigo-400/30 shadow-2xl shadow-indigo-950/60">
              {isAdmin ? <ShieldCheck className="w-10 h-10" /> : <Building2 className="w-10 h-10" />}
            </div>

            <div className="space-y-2">
              <Badge variant={isAdmin ? 'info' : 'purple'} size="md">
                {isAdmin ? 'Quản trị hệ thống' : 'Đối tác Tuyển dụng'}
              </Badge>

              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                Xin chào, <span className="text-gradient-purple-blue">{user.username}</span>!
              </h2>

              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Hệ thống quản lý bài đăng và nhân sự đã sẵn sàng. Bạn có thể theo dõi biểu đồ thống kê hoặc quản lý các công việc và hồ sơ ứng tuyển.
              </p>
            </div>

            {pendingCount !== null && pendingCount > 0 && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex items-center justify-center gap-3 text-xs sm:text-sm text-amber-300 font-semibold animate-pulse max-w-md mx-auto">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>
                  {isAdmin
                    ? `Có ${pendingCount} tin tuyển dụng mới đang chờ phê duyệt!`
                    : `Có ${pendingCount} hồ sơ ứng tuyển mới đang chờ xử lý!`}
                </span>
              </div>
            )}

            <div className="pt-2">
              <Button
                size="lg"
                onClick={() => navigate(isAdmin ? '/admin/dashboard' : '/employer/dashboard')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Chuyển đến Bảng điều khiển quản lý
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // 3. Render for Candidate Logged In
  const totalActiveJobs = jobs.length;
  const uniqueEmployers = new Set(jobs.map((j) => j.employerUsername)).size;
  const negotiableJobs = jobs.filter(
    (j) => j.salaryRange?.toLowerCase().includes('thỏa thuận') || !j.salaryRange
  ).length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <Card glow="indigo" className="p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="purple">Cổng thông tin tuyển dụng Ứng viên</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Xin chào, <span className="text-gradient-purple-blue">{user.username}</span>!
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm font-medium">
              Khám phá và nộp đơn vào các vị trí tuyển dụng chất lượng phù hợp với kỹ năng của bạn.
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 shrink-0 text-center min-w-[140px] shadow-inner">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Việc làm phù hợp</span>
            <span className="text-3xl font-extrabold text-indigo-400 mt-1 block">{filteredJobs.length}</span>
          </div>
        </div>
      </Card>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5 flex items-center space-x-4">
          <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Việc làm tuyển dụng</p>
            <p className="text-base font-bold text-white mt-0.5">{totalActiveJobs} vị trí đang mở</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center space-x-4">
          <div className="p-3 bg-teal-600/10 text-teal-400 rounded-2xl border border-teal-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Doanh nghiệp đăng tuyển</p>
            <p className="text-base font-bold text-white mt-0.5">{uniqueEmployers} công ty hợp tác</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center space-x-4">
          <div className="p-3 bg-amber-600/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mức lương thỏa thuận</p>
            <p className="text-base font-bold text-white mt-0.5">{negotiableJobs} vị trí linh hoạt</p>
          </div>
        </Card>
      </div>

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
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider mr-2 flex items-center gap-1">
            <Filter className="w-3 h-3 text-slate-500" /> Từ khóa hot:
          </span>
          {quickTags.map((tag) => {
            const isActive =
              (tag === 'Tất cả' && searchTerm === '') ||
              searchTerm.toLowerCase() === tag.toLowerCase();

            return (
              <button
                key={tag}
                onClick={() => handleTagClick(tag)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${isActive
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/40'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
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
            setSearchTerm('');
            setSalaryFilter('');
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
                    <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors leading-snug">
                      {job.title}
                    </h3>
                    <p className="text-xs text-indigo-400 font-semibold flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{job.employerUsername}</span>
                    </p>
                  </div>
                  <Badge variant="success" size="sm">
                    {job.salaryRange || 'Thỏa thuận'}
                  </Badge>
                </div>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed font-medium">
                  {job.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-900 flex items-center justify-between">
                {job.id % 2 === 0 ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2.5 py-0.5 border border-rose-500/20 rounded-full">
                    <Flame className="w-3 h-3 text-rose-400" /> HOT
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-400 bg-teal-500/10 px-2.5 py-0.5 border border-teal-500/20 rounded-full">
                    <Sparkles className="w-3 h-3 text-teal-400" /> MỚI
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
  );
};

export default Home;
