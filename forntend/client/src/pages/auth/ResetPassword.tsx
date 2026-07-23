import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import { Mail, ShieldCheck, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Client-side Validation
    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = 'Email không được để trống';
    if (!otp.trim()) newErrors.otp = 'OTP không được để trống';
    if (!newPassword) newErrors.newPassword = 'Mật khẩu mới không được để trống';
    if (!confirmPassword) newErrors.confirmPassword = 'Xác nhận mật khẩu không được để trống';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning('Vui lòng nhập đầy đủ các trường thông tin');
      return;
    }

    if (newPassword.length < 6) {
      setErrors({ newPassword: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
      toast.warning('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'Mật khẩu xác nhận không khớp' });
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      await axiosClient.post('/auth/reset-password-otp', {
        email,
        otp,
        newPassword,
        confirmPassword,
      });
      toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.');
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
        if (errorStr.includes('email') || msgStr.includes('email')) {
          setErrors({ email: message || backendErrors });
        } else if (errorStr.includes('otp') || msgStr.includes('otp')) {
          setErrors({ otp: message || backendErrors });
        } else if (errorStr.includes('newpassword') || errorStr.includes('mật khẩu mới') || msgStr.includes('mật khẩu mới')) {
          setErrors({ newPassword: message || backendErrors });
        } else if (errorStr.includes('confirm') || msgStr.includes('xác nhận') || msgStr.includes('confirm')) {
          setErrors({ confirmPassword: message || backendErrors });
        }
      }

      const errorMsg = message || 'Có lỗi xảy ra. Vui lòng kiểm tra lại mã OTP hoặc email.';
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
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-md border border-indigo-400/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight pt-2">Đặt lại mật khẩu</h1>
              <p className="text-xs text-slate-600 font-medium">
                Nhập mã OTP đã nhận qua email và mật khẩu mới để hoàn tất
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input
                id="reset-email-input"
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
                id="reset-otp-input"
                type="text"
                required
                label="Mã OTP"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  if (errors.otp) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.otp;
                      return copy;
                    });
                  }
                }}
                leftIcon={<ShieldCheck className="w-4 h-4" />}
                placeholder="Nhập mã OTP"
                className="text-center tracking-widest font-mono font-bold text-lg"
                error={errors.otp}
              />

              <Input
                id="reset-new-password"
                type="password"
                required
                label="Mật khẩu mới"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.newPassword;
                      return copy;
                    });
                  }
                }}
                leftIcon={<Lock className="w-4 h-4" />}
                placeholder="Tối thiểu 6 ký tự"
                error={errors.newPassword}
              />

              <Input
                id="reset-confirm-password"
                type="password"
                required
                label="Xác nhận mật khẩu mới"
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
                placeholder="Nhập lại mật khẩu mới"
                error={errors.confirmPassword}
              />

              <Button
                id="reset-submit-button"
                type="submit"
                isLoading={loading}
                variant="primary"
                size="lg"
                className="w-full mt-6"
                rightIcon={<CheckCircle className="w-4 h-4" />}
              >
                Hoàn tất đặt lại mật khẩu
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại trang đăng nhập</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
