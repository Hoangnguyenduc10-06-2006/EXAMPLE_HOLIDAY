import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import {
  Search,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';

interface UserItem {
  id: number;
  username: string;
  email: string;
  role: string;
  active: boolean;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');

  // Pagination state (Spring is 0-indexed)
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 8;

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

  const handleToggleActive = async (userId: number, currentStatus: boolean) => {
    try {
      const newStatus = !currentStatus;
      await axiosClient.patch(`/v1/admin/users/${userId}/active`, null, {
        params: { active: newStatus },
      });

      toast.success(newStatus ? 'Đã mở khóa tài khoản thành công' : 'Đã khóa tài khoản thành công');
      setUsers(users.map((u) => (u.id === userId ? { ...u, active: newStatus } : u)));
    } catch (error: any) {
      console.error(error);
      toast.error('Cập nhật trạng thái người dùng thất bại');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
    setPage(0); // Reset to first page on search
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
            <Skeleton variant="text" count={6} />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon="search"
            title="Không tìm thấy người dùng nào"
            description="Hãy thử thay đổi từ khóa tìm kiếm hoặc kiểm tra lại tên đăng nhập."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="enterprise-table">
              <thead>
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Tên người dùng</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Vai trò</th>
                  <th className="px-6 py-4">Trạng thái</th>
                  <th className="px-6 py-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((userItem) => (
                  <tr key={userItem.id}>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">#{userItem.id}</td>
                    <td className="px-6 py-4 text-slate-900 font-bold">{userItem.username}</td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{userItem.email}</td>
                    <td className="px-6 py-4">
                      <Badge status={userItem.role} size="sm" />
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        userItem.active ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          userItem.active ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                        }`} />
                        <span>{userItem.active ? 'Đang hoạt động' : 'Đã bị khóa'}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {userItem.role === 'ROLE_ADMIN' ? (
                        <span className="text-xs text-slate-400 italic">Tài khoản Admin</span>
                      ) : (
                        <Button
                          size="sm"
                          variant={userItem.active ? 'danger' : 'success'}
                          onClick={() => handleToggleActive(userItem.id, userItem.active)}
                          leftIcon={userItem.active ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        >
                          {userItem.active ? 'Khóa tài khoản' : 'Mở khóa'}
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
    </div>
  );
};

export default UserManagement;
