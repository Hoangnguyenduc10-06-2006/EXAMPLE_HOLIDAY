import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import {
  FileText,
  ExternalLink,
  Calendar,
  Inbox,
  Eye,
  X,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import { formatCvUrl, isImageCv, getCvFileType } from '../../utils/cvUtils';

interface Application {
  id: number;
  jobId: number;
  jobTitle: string;
  candidateUsername: string;
  coverLetter: string;
  cvUrl: string;
  status: string; // 'PENDING' | 'REVIEWING' | 'INTERVIEWING' | 'ACCEPTED' | 'REJECTED'
  appliedAt: string;
}

const ApplicationManagement: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApps, setFilteredApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);

  // Filtering & Detail States
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Modal CV Preview state
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/v1/employer/applications');
      const apps = response.data.data || [];
      setApplications(apps);
      setFilteredApps(apps);
    } catch (error: any) {
      console.error(error);
      toast.error('Không thể tải danh sách hồ sơ ứng tuyển');
    } finally {
      setLoading(false);
    }
  };

  // Filter local applications
  useEffect(() => {
    if (statusFilter === 'ALL') {
      setFilteredApps(applications);
    } else {
      setFilteredApps(applications.filter((app) => app.status === statusFilter));
    }
  }, [statusFilter, applications]);

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    setStatusUpdating(true);
    try {
      const response = await axiosClient.put(`/v1/employer/applications/${id}/status`, {
        status: newStatus,
      });
      const updatedApp = response.data.data;

      toast.success('Cập nhật trạng thái hồ sơ thành công');
      const updatedList = applications.map((app) => (app.id === id ? updatedApp : app));
      setApplications(updatedList);
      if (selectedApp?.id === id) {
        setSelectedApp(updatedApp);
      }
    } catch (error: any) {
      console.error(error);
      toast.error('Cập nhật trạng thái thất bại');
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Hồ sơ Ứng tuyển</h1>
        <p className="text-xs text-slate-600 font-medium">Duyệt ứng viên nộp đơn, xem trực tiếp CV (PDF / PNG / JPG) và cập nhật kết quả phỏng vấn.</p>
      </div>

      {/* Tabs Filter */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-200">
        {[
          { key: 'ALL', label: 'Tất cả' },
          { key: 'PENDING', label: 'Chờ xử lý' },
          { key: 'REVIEWING', label: 'Đang xem xét' },
          { key: 'INTERVIEWING', label: 'Phỏng vấn' },
          { key: 'ACCEPTED', label: 'Đồng ý' },
          { key: 'REJECTED', label: 'Từ chối' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              statusFilter === tab.key
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid Layout for Split View */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Applications List */}
        <div className="lg:col-span-1 space-y-3">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Danh sách hồ sơ ({filteredApps.length})
          </p>

          {loading ? (
            <Skeleton variant="card" count={3} />
          ) : filteredApps.length === 0 ? (
            <Card className="p-8 text-center text-slate-500 text-xs italic">
              Không có hồ sơ nào phù hợp.
            </Card>
          ) : (
            <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  onClick={() => setSelectedApp(app)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedApp?.id === app.id
                      ? 'border-indigo-500 bg-indigo-50/40 shadow-md shadow-indigo-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{app.candidateUsername}</h3>
                    <Badge status={app.status} size="sm" />
                  </div>
                  <p className="text-xs text-indigo-600 font-bold mt-1 truncate">{app.jobTitle}</p>
                  <div className="text-[10px] text-slate-400 mt-3 flex items-center justify-between font-mono font-medium">
                    <span>Hồ sơ #{app.id}</span>
                    <span>{new Date(app.appliedAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Application Details View */}
        <div className="lg:col-span-2">
          {selectedApp ? (
            <Card glow="indigo" className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-6">
                <div>
                  <Badge variant="purple" size="sm">
                    HỒ SƠ #{selectedApp.id}
                  </Badge>
                  <h2 className="text-xl font-bold text-slate-900 mt-1.5">
                    Ứng viên: {selectedApp.candidateUsername}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Nộp ngày: {new Date(selectedApp.appliedAt).toLocaleString('vi-VN')}</span>
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-700">Cập nhật:</span>
                  <Select
                    value={selectedApp.status}
                    disabled={statusUpdating}
                    onChange={(e) => handleUpdateStatus(selectedApp.id, e.target.value)}
                    className="py-2 text-xs font-bold w-40"
                  >
                    <option value="PENDING">Chờ xử lý</option>
                    <option value="REVIEWING">Đang xem xét</option>
                    <option value="INTERVIEWING">Phỏng vấn</option>
                    <option value="ACCEPTED">Đồng ý nhận</option>
                    <option value="REJECTED">Từ chối</option>
                  </Select>
                </div>
              </div>

              {/* Job Info */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-1">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Vị trí đăng tuyển</p>
                <p className="text-sm text-slate-900 font-bold">{selectedApp.jobTitle}</p>
                <p className="text-xs text-slate-500 font-mono">Job ID: #{selectedApp.jobId}</p>
              </div>

              {/* Cover Letter */}
              <div className="space-y-2">
                <h4 className="text-xs text-slate-700 uppercase tracking-wider font-bold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  Thư xin việc (Cover Letter)
                </h4>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap font-medium">
                  {selectedApp.coverLetter || 'Ứng viên không cung cấp thư xin việc.'}
                </div>
              </div>

              {/* CV File Link */}
              <div className="space-y-2">
                <h4 className="text-xs text-slate-700 uppercase tracking-wider font-bold">Tài liệu hồ sơ CV</h4>
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 border rounded-xl flex items-center justify-center font-bold text-xs ${
                      isImageCv(selectedApp.cvUrl)
                        ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
                        : 'bg-rose-100 text-rose-700 border-rose-200'
                    }`}>
                      {getCvFileType(selectedApp.cvUrl)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        File Hồ sơ CV ({getCvFileType(selectedApp.cvUrl)})
                      </p>
                      <p className="text-[10px] text-slate-500">Xem trực tiếp trên hệ thống hoặc tải về</p>
                    </div>
                  </div>

                  {selectedApp.cvUrl ? (
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setIsPreviewModalOpen(true)}
                        leftIcon={<Eye className="w-3.5 h-3.5 text-indigo-600" />}
                      >
                        Xem CV trực tiếp
                      </Button>

                      <a
                        href={formatCvUrl(selectedApp.cvUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="primary" rightIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                          Mở tab mới
                        </Button>
                      </a>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Không có file CV</span>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="py-24 text-center text-slate-400 space-y-2">
              <Inbox className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">Chọn một hồ sơ ứng tuyển từ danh sách bên trái để xem thông tin chi tiết.</p>
            </Card>
          )}
        </div>
      </div>

      {/* CV Preview Modal */}
      {isPreviewModalOpen && selectedApp?.cvUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-3">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  isImageCv(selectedApp.cvUrl) ? 'bg-indigo-100 text-indigo-700' : 'bg-rose-100 text-rose-700'
                }`}>
                  {getCvFileType(selectedApp.cvUrl)}
                </span>
                <h3 className="text-sm font-bold text-slate-900">
                  Hồ sơ CV của ứng viên {selectedApp.candidateUsername}
                </h3>
              </div>

              <div className="flex items-center space-x-2">
                <a
                  href={formatCvUrl(selectedApp.cvUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-slate-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Mở tab ngoài
                </a>
                <button
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-slate-100/50 min-h-[450px]">
              <img
                src={formatCvUrl(selectedApp.cvUrl)}
                alt="Candidate CV Preview"
                className="max-w-full max-h-[75vh] object-contain rounded-2xl border border-slate-200 shadow-md bg-white p-2"
                onError={(e) => {
                  // Fallback to iframe if img load fails
                  const target = e.currentTarget;
                  target.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationManagement;
