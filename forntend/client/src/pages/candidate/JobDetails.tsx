import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  Building2,
  FileText,
  UploadCloud,
  AlertCircle,
  FileCheck,
  Send,
  ExternalLink,
  Eye,
} from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Textarea } from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import { formatCvUrl } from '../../utils/cvUtils';

interface Job {
  id: number;
  title: string;
  description: string;
  salaryRange: string;
  status: string;
  employerUsername: string;
}

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [coverLetter, setCoverLetter] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Progress states
  const [uploadingCV, setUploadingCV] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get(`/v1/candidate/jobs/${id}`);
      setJob(response.data.data);
    } catch (error: any) {
      console.error(error);
      toast.error('Không thể lấy chi tiết việc làm');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  // Upload CV PDF or PNG/JPG image to backend
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type (PDF, PNG, JPG, JPEG)
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    const allowedExts = ['.pdf', '.png', '.jpg', '.jpeg'];
    const fileExt = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

    if (!allowedTypes.includes(selectedFile.type) && !allowedExts.includes(fileExt)) {
      toast.error('Chỉ chấp nhận file định dạng PDF hoặc Ảnh (PNG, JPG)');
      return;
    }

    // Validate size (max 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error('Dung lượng file tối đa là 5MB');
      return;
    }

    setUploadingCV(true);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axiosClient.post('/v1/candidate/upload-cv', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      const data = response.data.data;
      const formatted = formatCvUrl(data.cvUrl);
      setCvUrl(formatted);
      setUploadedFileName(data.fileName || selectedFile.name);
      toast.success('Tải lên CV thành công!');
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Tải lên CV thất bại');
      setCvUrl('');
      setUploadedFileName('');
    } finally {
      setUploadingCV(false);
    }
  };

  // Submit Application
  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cvUrl) {
      toast.warning('Vui lòng tải lên hồ sơ CV (PDF hoặc Ảnh) trước khi ứng tuyển');
      return;
    }

    setSubmittingApp(true);
    try {
      await axiosClient.post('/v1/candidate/jobs', {
        jobId: Number(id),
        coverLetter,
        cvUrl,
      });
      toast.success('Ứng tuyển thành công! Nhà tuyển dụng sẽ xem xét hồ sơ của bạn.');
      navigate('/');
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi nộp đơn ứng tuyển');
    } finally {
      setSubmittingApp(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton variant="card" />
        <Skeleton variant="text" count={6} />
      </div>
    );
  }

  if (!job) {
    return (
      <Card className="text-center py-16">
        <CardContent className="space-y-4">
          <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
          <p className="text-slate-600 font-medium">Không tìm thấy công việc này.</p>
          <Link to="/">
            <Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Quay lại danh sách việc làm
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8 text-left py-2">
      {/* Job Details Content (Left/Center) */}
      <div className="lg:col-span-2 space-y-6">
        {/* Header card */}
        <Card glow="indigo" className="p-6 sm:p-8">
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại danh sách việc làm</span>
            </Link>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {job.title}
            </h1>

            <div className="flex flex-wrap gap-3 items-center text-xs font-bold text-slate-700 pt-2">
              <span className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-slate-800">
                <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{job.employerUsername}</span>
              </span>

              <Badge variant="success" size="md">
                {job.salaryRange || 'Thỏa thuận'}
              </Badge>

              <span className="bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-slate-600 font-mono">
                Job ID: #{job.id}
              </span>
            </div>
          </div>
        </Card>

        {/* Description card */}
        <Card className="p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            Chi tiết mô tả công việc & Yêu cầu
          </h2>
          <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium pt-2">
            {job.description}
          </div>
        </Card>
      </div>

      {/* Application Form Sidebar (Right) */}
      <div className="lg:col-span-1">
        <Card className="p-6 space-y-6 sticky top-24">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Nộp đơn ứng tuyển</h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">Đính kèm hồ sơ CV (PDF hoặc Ảnh PNG/JPG) và gửi thư giới thiệu</p>
          </div>

          <form onSubmit={handleApply} className="space-y-5">
            {/* CV Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Hồ sơ CV (PDF hoặc Ảnh PNG/JPG)
              </label>

              <div className="relative">
                <input
                  type="file"
                  id="cv-upload-input"
                  accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {cvUrl ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 truncate pr-2">
                        <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="text-xs text-emerald-800 font-bold truncate">{uploadedFileName || 'Hồ sơ CV của bạn'}</span>
                      </div>
                      <label
                        htmlFor="cv-upload-input"
                        className="text-[10px] text-indigo-600 hover:text-indigo-700 font-bold uppercase cursor-pointer shrink-0"
                      >
                        Thay đổi
                      </label>
                    </div>

                    <a
                      href={formatCvUrl(cvUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-white px-3 py-1.5 rounded-xl border border-indigo-200 shadow-2xs transition-all w-full justify-center"
                    >
                      <Eye className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Xem thử CV đã tải lên</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ) : (
                  <label
                    htmlFor="cv-upload-input"
                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-2xl cursor-pointer transition-all bg-slate-50 hover:bg-indigo-50/40 group"
                  >
                    <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-indigo-600 mb-2 transition-colors" />
                    <span className="text-xs text-slate-800 font-bold">Tải lên file CV (PDF / PNG / JPG)</span>
                    <span className="text-[10px] text-slate-500 mt-1">Dung lượng tối đa 5MB</span>
                  </label>
                )}
              </div>

              {uploadingCV && (
                <div className="flex items-center space-x-2 justify-center py-2 text-xs text-indigo-600 font-bold">
                  <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="animate-pulse">Đang tải CV lên hệ thống...</span>
                </div>
              )}
            </div>

            {/* Cover Letter */}
            <Textarea
              label="Thư giới thiệu (Cover Letter)"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={5}
              placeholder="Giới thiệu ngắn gọn bản thân và lý do bạn là ứng viên phù hợp với công việc này..."
            />

            <Button
              id="apply-job-submit-button"
              type="submit"
              isLoading={submittingApp || uploadingCV}
              disabled={submittingApp || uploadingCV}
              variant="primary"
              size="lg"
              className="w-full mt-2"
              rightIcon={<Send className="w-4 h-4" />}
            >
              Nộp hồ sơ ứng tuyển
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default JobDetails;
