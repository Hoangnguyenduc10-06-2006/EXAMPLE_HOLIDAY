import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import {
  CheckCircle2,
  XCircle,
  Search,
  Building2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';

interface JobItem {
  id: number;
  title: string;
  description: string;
  salaryRange: string;
  status: string; // 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CLOSED'
  employerUsername: string;
}

const JobApproval: React.FC = () => {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    fetchJobs();
  }, [page, keyword]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/v1/admin', {
        params: {
          keyword: keyword.trim() || undefined,
          page,
          size: pageSize,
          sort: 'id,desc',
        },
      });
      const data = response.data?.data;
      if (Array.isArray(data)) {
        setJobs(data);
        setTotalPages(1);
      } else if (data && typeof data === 'object') {
        setJobs(data.content || []);
        setTotalPages(data.totalPages || 1);
      } else {
        setJobs([]);
        setTotalPages(1);
      }
    } catch (error: any) {
      console.error(error);
      toast.error('Không thể lấy danh sách tin tuyển dụng');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await axiosClient.put(`/v1/admin/jobs/${id}/approve`);
      toast.success('Duyệt tin tuyển dụng thành công');
      setJobs(jobs.map((j) => (j.id === id ? { ...j, status: 'APPROVED' } : j)));
    } catch (error: any) {
      console.error(error);
      toast.error('Duyệt tin tuyển dụng thất bại');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await axiosClient.put(`/v1/admin/jobs/${id}/reject`);
      toast.success('Từ chối duyệt tin tuyển dụng thành công');
      setJobs(jobs.map((j) => (j.id === id ? { ...j, status: 'REJECTED' } : j)));
    } catch (error: any) {
      console.error(error);
      toast.error('Từ chối duyệt tin tuyển dụng thất bại');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
    setPage(0);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Duyệt Tin Tuyển Dụng</h1>
        <p className="text-xs text-slate-600 font-medium">Kiểm duyệt các bài tuyển dụng từ Nhà tuyển dụng trước khi đăng công khai lên Trang chủ.</p>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <Input
          type="text"
          value={keyword}
          onChange={handleSearchChange}
          leftIcon={<Search className="w-4 h-4" />}
          placeholder="Tìm kiếm tin tuyển dụng theo tiêu đề hoặc tên công ty..."
        />
      </Card>

      {/* Jobs List Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton variant="card" count={4} />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="search"
          title="Không tìm thấy tin tuyển dụng nào"
          description="Hiện tại không có bài đăng tuyển nào phù hợp với từ khóa tìm kiếm."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <Card key={job.id} interactive className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">{job.title}</h3>
                    <p className="text-xs text-indigo-600 font-bold flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Đăng bởi: {job.employerUsername}</span>
                    </p>
                  </div>
                  <Badge status={job.status} size="sm" />
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-500">Mức lương:</span>
                  <span className="text-emerald-700 font-extrabold">{job.salaryRange || 'Thỏa thuận'}</span>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mô tả công việc</h4>
                  <p className="text-xs text-slate-600 line-clamp-4 leading-relaxed font-medium">
                    {job.description}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">Job ID: #{job.id}</span>

                {job.status === 'PENDING_APPROVAL' && (
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleReject(job.id)}
                      leftIcon={<XCircle className="w-3.5 h-3.5" />}
                    >
                      Từ chối
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleApprove(job.id)}
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    >
                      Phê duyệt
                    </Button>
                  </div>
                )}

                {job.status !== 'PENDING_APPROVAL' && (
                  <span className="text-xs text-slate-400 italic font-medium">Tin đã được xử lý</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <p className="text-xs text-slate-600 font-bold">
            Trang {page + 1} / {totalPages}
          </p>
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page === 0}
              onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Trang trước
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={page === totalPages - 1}
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Trang sau
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobApproval;
