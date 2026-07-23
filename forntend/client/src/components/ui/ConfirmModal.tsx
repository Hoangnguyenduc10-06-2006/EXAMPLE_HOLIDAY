import React from 'react';
import { AlertTriangle, X, Archive, RotateCcw } from 'lucide-react';
import Card, { CardContent } from './Card';
import Button from './Button';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isLoading?: boolean;
  iconType?: 'archive' | 'reopen' | 'warning';
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy bỏ',
  variant = 'danger',
  isLoading = false,
  iconType = 'warning',
}) => {
  if (!isOpen) return null;

  const renderIcon = () => {
    if (iconType === 'archive') {
      return (
        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-2xs">
          <Archive className="w-6 h-6" />
        </div>
      );
    }
    if (iconType === 'reopen') {
      return (
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto shadow-2xs">
          <RotateCcw className="w-6 h-6" />
        </div>
      );
    }
    return (
      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-2xs">
        <AlertTriangle className="w-6 h-6" />
      </div>
    );
  };

  const getButtonVariant = (): 'danger' | 'primary' | 'secondary' => {
    if (variant === 'danger') return 'danger';
    if (variant === 'primary') return 'primary';
    return 'danger';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md transition-all animate-fadeIn">
      <div className="w-full max-w-md">
        <Card glow={variant === 'primary' ? 'indigo' : 'amber'} className="p-6 shadow-2xl">
          <CardContent className="space-y-5 text-center">
            {/* Header & Close Button */}
            <div className="flex justify-end">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Icon */}
            {renderIcon()}

            {/* Content */}
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                {message}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center space-x-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                disabled={isLoading}
                className="w-1/2"
              >
                {cancelLabel}
              </Button>

              <Button
                type="button"
                variant={getButtonVariant()}
                onClick={onConfirm}
                isLoading={isLoading}
                disabled={isLoading}
                className="w-1/2"
              >
                {confirmLabel}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ConfirmModal;
