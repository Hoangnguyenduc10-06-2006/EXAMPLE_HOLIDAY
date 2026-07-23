import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import { Mail, KeyRound, ArrowLeft, Send } from 'lucide-react';
import Card, { CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Client-side Validation
    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = 'Email không được để trống';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning('Vui lòng nhập email');
      return;
    }

    setLoading(true);
    try {
      await axiosClient.post('/auth/forgot-password-otp', { email });
      toast.success('Mã OTP đã được gửi về email của bạn!');
      // Navigate to reset password and pass email in state
      navigate('/reset-password', { state: { email } });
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
        }
      }

      const errorMsg = message || 'Có lỗi xảy ra khi gửi OTP. Vui lòng kiểm tra lại email.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card glow="amber" className="p-2 sm:p-4 shadow-xl shadow-amber-500/5">
          <CardContent className="space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-gradient-to-tr from-amber-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-md border border-amber-400/30">
                <KeyRound className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight pt-2">Quên mật khẩu</h1>
              <p className="text-xs text-slate-600 font-medium">
                Nhập email đã đăng ký của bạn. Chúng tôi sẽ gửi mã OTP xác nhận để đặt lại mật khẩu.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input
                id="forgot-email-input"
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

              <Button
                id="forgot-submit-button"
                type="submit"
                isLoading={loading}
                variant="primary"
                size="lg"
                className="w-full mt-6"
                rightIcon={<Send className="w-4 h-4" />}
              >
                Gửi mã xác nhận OTP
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

export default ForgotPassword;
