import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import {
  UserX,
  UserCheck,
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building2,
  User as UserIcon,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';

interface UserItem {
  id: number;
  username: string;
  email: string;
  role: string; // 'ROLE_ADMIN' | 'ROLE_EMPLOYER' | 'ROLE_CANDIDATE'
  active: boolean;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 10;

  // Confirm Modal state
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    user: UserItem | null;
  }>({
    isOpen: false,
    user: null,
  });

  useEffect(() => {
    fetchUsers();
  }, [page, keyword]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/v1/admin/users', {
        params: {
          keyword: keyword.trim() || undefined,
          page,
          size: pageSize,
          sort: 'id,desc',
        },
      });
      const data = response.data?.data;
      if (Array.isArray(data)) {
        setUsers(data);
        setTotalPages(1);
      } else if (data && typeof data === 'object') {
        setUsers(data.content || []);
        setTotalPages(data.totalPages || 1);
      } else {
        setUsers([]);
        setTotalPages(1);
      }
    } catch (error: any) {
      console.error(error);
      toast.error('Không thể lấy danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const promptToggleActive = (user: UserItem) => {
    setConfirmModal({
      isOpen: true,
      user,
    });
  };

  const handleConfirmToggleActive = async () => {
    if (!confirmModal.user) return;
    const targetUser = confirmModal.user;
    const newStatus = !targetUser.active;

    setActionLoading(true);
    try {
      await axiosClient.patch(`/v1/admin/users/${targetUser.id}/active`, null, {
        params: { active: newStatus },
      });

      toast.success(newStatus ? 'Đã mở khóa tài khoản thành công' : 'Đã khóa tài khoản thành công');
      setUsers(users.map((u) => (u.id === targetUser.id ? { ...u, active: newStatus } : u)));
    } catch (error: any) {
      console.error(error);
      toast.error('Cập nhật trạng thái người dùng thất bại');
    } finally {
      setActionLoading(false);
      setConfirmModal({ isOpen: false, user: null });
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
    setPage(0);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 border border-indigo-200 text-indigo-700">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Admin
          </span>
        );
      case 'ROLE_EMPLOYER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 border border-purple-200 text-purple-700">
            <Building2 className="w-3.5 h-3.5 text-purple-600" /> Nhà tuyển dụng
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 border border-slate-200 text-slate-700">
            <UserIcon className="w-3.5 h-3.5 text-slate-500" /> Ứng viên
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quản lý Người Dùng</h1>
        <p className="text-xs text-slate-600 font-medium">Quản trị tài khoản ứng viên, nhà tuyển dụng và khóa/mở khóa truy cập.</p>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <Input
          type="text"
          value={keyword}
          onChange={handleSearchChange}
          leftIcon={<Search className="w-4 h-4" />}
          placeholder="Tìm kiếm người dùng theo tên đăng nhập hoặc địa chỉ email..."
        />
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-6">
            <Skeleton variant="text" count={5} />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon="search"
            title="Không tìm thấy người dùng nào"
            description="Hiện tại không có tài khoản người dùng nào phù hợp với từ khóa tìm kiếm."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="enterprise-table">
              <thead>
                <tr>
                  <th>Tên người dùng</th>
                  <th>Địa chỉ Email</th>
                  <th>Vai trò</th>
                  <th className="text-center">Trạng thái</th>
                  <th className="text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="font-bold text-slate-900">{u.username}</div>
                      <div className="text-[10px] text-slate-400 font-mono">User ID: #{u.id}</div>
                    </td>
                    <td className="text-slate-600 font-mono text-xs">{u.email}</td>
                    <td>{getRoleBadge(u.role)}</td>
                    <td className="text-center">
                      <Badge variant={u.active ? 'success' : 'danger'} size="sm">
                        {u.active ? 'Đang hoạt động' : 'Đã bị khóa'}
                      </Badge>
                    </td>
                    <td className="text-right">
                      {u.role !== 'ROLE_ADMIN' && (
                        <Button
                          size="sm"
                          variant={u.active ? 'danger' : 'secondary'}
                          onClick={() => promptToggleActive(u)}
                          leftIcon={
                            u.active ? (
                              <UserX className="w-3.5 h-3.5" />
                            ) : (
                              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            )
                          }
                        >
                          {u.active ? 'Khóa tài khoản' : 'Mở khóa'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, user: null })}
        onConfirm={handleConfirmToggleActive}
        title={confirmModal.user?.active ? 'Khóa tài khoản người dùng' : 'Mở khóa tài khoản'}
        message={
          confirmModal.user?.active
            ? `Bạn có chắc chắn muốn khóa tài khoản "${confirmModal.user?.username}"? Người dùng này sẽ tạm thời không thể đăng nhập vào hệ thống.`
            : `Bạn có chắc chắn muốn mở khóa cho tài khoản "${confirmModal.user?.username}"?`
        }
        confirmLabel={confirmModal.user?.active ? 'Khóa ngay' : 'Mở khóa'}
        cancelLabel="Hủy bỏ"
        variant={confirmModal.user?.active ? 'danger' : 'primary'}
        iconType="warning"
        isLoading={actionLoading}
      />
    </div>
  );
};

export default UserManagement;
