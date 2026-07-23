import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { User, Lock, Sparkles, ArrowRight } from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Client-side Validation
    const newErrors: Record<string, string> = {};
    if (!username.trim()) newErrors.username = 'Tên đăng nhập không được để trống';
    if (!password.trim()) newErrors.password = 'Mật khẩu không được để trống';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const userData = await login({ username, password });
      toast.success('Đăng nhập thành công!');

      // Redirect based on role
      if (userData.role === 'ROLE_ADMIN') {
        navigate('/admin/users');
      } else if (userData.role === 'ROLE_EMPLOYER') {
        navigate('/employer/jobs');
      } else {
        navigate(from === '/login' ? '/' : from);
      }
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.message;
      const backendErrors = error.response?.data?.errors;

      if (backendErrors && typeof backendErrors === 'object') {
        setErrors(backendErrors);
      } else if (typeof backendErrors === 'string') {
        const errorStr = backendErrors.toLowerCase();
        const msgStr = message ? message.toLowerCase() : '';
        if (errorStr.includes('username') || msgStr.includes('username') || msgStr.includes('tên đăng nhập')) {
          setErrors({ username: message || backendErrors });
        } else if (errorStr.includes('password') || msgStr.includes('password') || msgStr.includes('mật khẩu')) {
          setErrors({ password: message || backendErrors });
        }
      }

      const errorMsg = message || 'Tên đăng nhập hoặc mật khẩu không chính xác';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card glow="indigo" className="p-2 sm:p-4 shadow-xl shadow-indigo-500/5">
          <CardContent className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-md shadow-indigo-500/25 border border-indigo-500/30">
                <Sparkles className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight pt-2">Chào mừng trở lại</h1>
              <p className="text-xs text-slate-600 font-medium">
                Đăng nhập để kết nối các cơ hội nghề nghiệp và quản trị nhân sự
              </p>
            </div>

            {/* Form */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input
                id="username-input"
                name="username"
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
                placeholder="Nhập tên đăng nhập của bạn"
                error={errors.username}
              />

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Mật khẩu
                  </span>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
                <Input
                  id="password-input"
                  name="password"
                  type="password"
                  required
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
                  placeholder="Nhập mật khẩu"
                  error={errors.password}
                />
              </div>

              <Button
                id="login-submit-button"
                type="submit"
                isLoading={loading}
                variant="primary"
                size="lg"
                className="w-full mt-6"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Đăng nhập hệ thống
              </Button>
            </form>

            {/* Register Link */}
            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-600 font-medium">
                Bạn chưa có tài khoản?{' '}
                <Link
                  to="/register"
                  className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
