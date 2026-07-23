import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import {
  Plus,
  Pencil,
  Archive,
  X,
  RotateCcw,
} from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input, { Textarea } from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';

interface Job {
  id: number;
  title: string;
  description: string;
  salaryRange: string;
  status: string;
}

const JobManagement: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentJobId, setCurrentJobId] = useState<number | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Confirmation Modal state
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    jobId: number | null;
    action: 'close' | 'reopen' | null;
    title: string;
    message: string;
  }>({
    isOpen: false,
    jobId: null,
    action: null,
    title: '',
    message: '',
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/v1/employer/jobs');
      setJobs(response.data.data || []);
    } catch (error: any) {
      console.error(error);
      toast.error('Không thể lấy danh sách tin tuyển dụng');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setTitle('');
    setDescription('');
    setSalaryRange('');
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (job: Job) => {
    setModalMode('edit');
    setCurrentJobId(job.id);
    setTitle(job.title);
    setDescription(job.description);
    setSalaryRange(job.salaryRange || '');
    setErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentJobId(null);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Client-side Validation
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Tiêu đề không được để trống';
    if (!description.trim()) newErrors.description = 'Mô tả không được để trống';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning('Vui lòng điền đầy đủ tiêu đề và mô tả công việc');
      return;
    }

    setSubmitLoading(true);
    try {
      const payload = { title, description, salaryRange };

      if (modalMode === 'create') {
        const response = await axiosClient.post('/v1/employer/jobs', payload);
        toast.success('Đăng tin tuyển dụng thành công! Tin của bạn đang chờ phê duyệt.');
        setJobs([response.data.data, ...jobs]);
      } else {
        const response = await axiosClient.put(`/v1/employer/jobs/${currentJobId}`, payload);
        toast.success('Cập nhật tin tuyển dụng thành công');
        setJobs(jobs.map((j) => (j.id === currentJobId ? response.data.data : j)));
      }
      closeModal();
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.message;
      const backendErrors = error.response?.data?.errors;

      if (backendErrors && typeof backendErrors === 'object') {
        setErrors(backendErrors);
      } else if (typeof backendErrors === 'string') {
        const errorStr = backendErrors.toLowerCase();
        const msgStr = message ? message.toLowerCase() : '';
        if (errorStr.includes('title') || msgStr.includes('tiêu đề') || msgStr.includes('title')) {
          setErrors({ title: message || backendErrors });
        } else if (errorStr.includes('description') || msgStr.includes('mô tả') || msgStr.includes('description')) {
          setErrors({ description: message || backendErrors });
        }
      }

      const errorMsg = message || 'Lỗi khi lưu tin tuyển dụng';
      toast.error(errorMsg);
    } finally {
      setSubmitLoading(false);
    }
  };

  // Open confirmation modal for Close action
  const promptCloseJob = (job: Job) => {
    setConfirmModal({
      isOpen: true,
      jobId: job.id,
      action: 'close',
      title: 'Đóng tin tuyển dụng',
      message: `Bạn có chắc chắn muốn đóng tin "${job.title}"? Bài tuyển dụng sẽ ngưng nhận thêm hồ sơ từ ứng viên.`,
    });
  };

  // Open confirmation modal for Reopen action
  const promptReopenJob = (job: Job) => {
    setConfirmModal({
      isOpen: true,
      jobId: job.id,
      action: 'reopen',
      title: 'Mở lại tin tuyển dụng',
      message: `Bạn có chắc chắn muốn mở lại tin "${job.title}"? Bài đăng sẽ được chuyển tới Quản trị viên để phê duyệt lại.`,
    });
  };

  // Execute confirmed action
  const handleConfirmAction = async () => {
    if (!confirmModal.jobId || !confirmModal.action) return;

    setActionLoading(true);
    try {
      if (confirmModal.action === 'close') {
        await axiosClient.delete(`/v1/employer/jobs/${confirmModal.jobId}`);
        toast.success('Đã đóng tin tuyển dụng thành công');
        setJobs(jobs.map((j) => (j.id === confirmModal.jobId ? { ...j, status: 'CLOSED' } : j)));
      } else if (confirmModal.action === 'reopen') {
        const response = await axiosClient.put(`/v1/employer/jobs/${confirmModal.jobId}/reopen`);
        toast.success('Mở lại tin tuyển dụng thành công! Tin đang chờ quản trị viên duyệt lại.');
        const updatedJob = response.data.data;
        setJobs(jobs.map((j) => (j.id === confirmModal.jobId ? updatedJob : j)));
      }
    } catch (error: any) {
      console.error(error);
      toast.error('Có lỗi xảy ra khi thực hiện thao tác');
    } finally {
      setActionLoading(false);
      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Tin Tuyển Dụng</h1>
          <p className="text-xs text-slate-600 font-medium">Tạo, cập nhật, đóng và mở lại các tin đăng tuyển dụng của công ty.</p>
        </div>
        <Button
          onClick={openCreateModal}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Đăng tuyển tin mới
        </Button>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton variant="card" count={4} />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="inbox"
          title="Chưa có tin tuyển dụng nào"
          description="Bạn chưa đăng bất kỳ vị trí tuyển dụng nào. Đăng ngay tin tuyển dụng để tiếp cận hàng ngàn ứng viên tiềm năng."
          actionLabel="Đăng tin đầu tiên"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <Card key={job.id} interactive className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{job.title}</h3>
                  <Badge status={job.status} size="sm" />
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-500">Mức lương tuyển dụng:</span>
                  <span className="text-emerald-700 font-extrabold">{job.salaryRange || 'Thỏa thuận'}</span>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mô tả công việc</h4>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-medium">
                    {job.description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">Job ID: #{job.id}</span>
                <div className="flex space-x-2">
                  {job.status === 'CLOSED' ? (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => promptReopenJob(job)}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Mở lại tin
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => promptCloseJob(job)}
                      leftIcon={<Archive className="w-3.5 h-3.5" />}
                    >
                      Đóng tin tuyển dụng
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(job)}
                    leftIcon={<Pencil className="w-3.5 h-3.5 text-indigo-600" />}
                  >
                    Chỉnh sửa
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="w-full max-w-lg">
            <Card glow="indigo" className="p-2 sm:p-4 shadow-2xl">
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-bold text-slate-900">
                    {modalMode === 'create' ? 'Đăng tin tuyển dụng mới' : 'Chỉnh sửa tin tuyển dụng'}
                  </h2>
                  <button
                    onClick={closeModal}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Tiêu đề công việc"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (errors.title) {
                        setErrors((prev) => {
                          const copy = { ...prev };
                          delete copy.title;
                          return copy;
                        });
                      }
                    }}
                    placeholder="Ví dụ: Senior React Frontend Engineer"
                    error={errors.title}
                  />

                  <Input
                    label="Mức lương / Khoảng lương"
                    type="text"
                    value={salaryRange}
                    onChange={(e) => setSalaryRange(e.target.value)}
                    placeholder="Ví dụ: 15 - 25 Triệu VNĐ, 1000 - 1500 USD, Thỏa thuận"
                  />

                  <Textarea
                    label="Mô tả công việc & Yêu cầu"
                    required
                    rows={6}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description) {
                        setErrors((prev) => {
                          const copy = { ...prev };
                          delete copy.description;
                          return copy;
                        });
                      }
                    }}
                    placeholder="Mô tả công việc, các yêu cầu kỹ năng, quyền lợi và môi trường làm việc..."
                    error={errors.description}
                  />

                  <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                    <Button type="button" variant="secondary" onClick={closeModal}>
                      Hủy
                    </Button>
                    <Button type="submit" isLoading={submitLoading} variant="primary">
                      Lưu tin tuyển dụng
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Modern Enterprise Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.action === 'close' ? 'Đóng tin' : 'Mở lại tin'}
        cancelLabel="Hủy bỏ"
        variant={confirmModal.action === 'close' ? 'danger' : 'primary'}
        iconType={confirmModal.action === 'close' ? 'archive' : 'reopen'}
        isLoading={actionLoading}
      />
    </div>
  );
};

export default JobManagement;
