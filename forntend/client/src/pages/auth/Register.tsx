import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { User, Mail, Lock, Building2, UserCheck, Sparkles, ArrowRight } from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [roleType, setRoleType] = useState<'candidate' | 'employer'>('candidate');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Client-side Validation
    const newErrors: Record<string, string> = {};
    if (!username.trim()) newErrors.username = 'Tên đăng nhập không được để trống';
    if (!email.trim()) newErrors.email = 'Email không được để trống';
    if (!password) newErrors.password = 'Mật khẩu không được để trống';
    if (!confirmPassword) newErrors.confirmPassword = 'Xác nhận mật khẩu không được để trống';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning('Vui lòng điền đầy đủ các thông tin bắt buộc');
      return;
    }

    if (password.length < 6) {
      setErrors({ password: 'Mật khẩu phải chứa ít nhất 6 ký tự' });
      toast.warning('Mật khẩu phải chứa ít nhất 6 ký tự');
      return;
    }

    if (password !== confirmPassword) {
      setErrors({ confirmPassword: 'Mật khẩu xác nhận không khớp' });
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      await register({ username, email, password, confirmPassword }, roleType);
      toast.success('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.message;
      const backendErrors = error.response?.data?.errors;

      if (backendErrors && typeof backendErrors === 'object') {
        setErrors(backendErrors);
      } else if (typeof backendErrors === 'string') {
        const errorStr = backendErrors.toLowerCase();
        const msgStr = message ? message.toLowerCase() : '';
        if (errorStr.includes('username') || msgStr.includes('username')) {
          setErrors({ username: message || backendErrors });
        } else if (errorStr.includes('email') || msgStr.includes('email')) {
          setErrors({ email: message || backendErrors });
        } else if (errorStr.includes('confirm') || msgStr.includes('xác nhận') || msgStr.includes('confirm')) {
          setErrors({ confirmPassword: message || backendErrors });
        }
      }

      const errorMsg = message || 'Đăng ký không thành công. Tên đăng nhập hoặc email có thể đã tồn tại.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card glow="violet" className="p-2 sm:p-4 shadow-xl shadow-indigo-500/5">
          <CardContent className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-md shadow-indigo-500/25 border border-indigo-500/30">
                <Sparkles className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight pt-2">Tạo tài khoản mới</h1>
              <p className="text-xs text-slate-600 font-medium">
                Bắt đầu hành trình tìm kiếm việc làm hoặc chiêu mộ nhân tài
              </p>
            </div>

            {/* Role Switcher Tabs */}
            <div className="grid grid-cols-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setRoleType('candidate')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  roleType === 'candidate'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Ứng Viên</span>
              </button>
              <button
                type="button"
                onClick={() => setRoleType('employer')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  roleType === 'employer'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Nhà Tuyển Dụng</span>
              </button>
            </div>

            {/* Form */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input
                id="reg-username-input"
                type="text"
                required
                label="Tên đăng nhập"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.username;
                      return copy;
                    });
                  }
                }}
                leftIcon={<User className="w-4 h-4" />}
                placeholder="Nhập tên đăng nhập"
                error={errors.username}
              />

              <Input
                id="reg-email-input"
                type="email"
                required
                label="Địa chỉ Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.email;
                      return copy;
                    });
                  }
                }}
                leftIcon={<Mail className="w-4 h-4" />}
                placeholder="example@domain.com"
                error={errors.email}
              />

              <Input
                id="reg-password-input"
                type="password"
                required
                label="Mật khẩu"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.password;
                      return copy;
                    });
                  }
                }}
                leftIcon={<Lock className="w-4 h-4" />}
                placeholder="Tối thiểu 6 ký tự"
                error={errors.password}
              />

              <Input
                id="reg-confirm-password-input"
                type="password"
                required
                label="Xác nhận mật khẩu"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.confirmPassword;
                      return copy;
                    });
                  }
                }}
                leftIcon={<Lock className="w-4 h-4" />}
                placeholder="Nhập lại mật khẩu ở trên"
                error={errors.confirmPassword}
              />

              <Button
                id="register-submit-button"
                type="submit"
                isLoading={loading}
                variant="primary"
                size="lg"
                className="w-full mt-6"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {roleType === 'candidate' ? 'Đăng ký làm Ứng viên' : 'Đăng ký làm Nhà tuyển dụng'}
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-600 font-medium">
                Bạn đã có tài khoản?{' '}
                <Link
                  to="/login"
                  className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
