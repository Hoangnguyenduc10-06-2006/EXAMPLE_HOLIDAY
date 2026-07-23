import React from 'react';

export interface BadgeProps {
  status?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral';
  children?: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  status,
  variant,
  children,
  size = 'md',
  className = '',
}) => {
  let derivedVariant = variant || 'default';
  let displayText = children;

  if (status) {
    switch (status.toUpperCase()) {
      case 'APPROVED':
      case 'ACCEPTED':
        derivedVariant = 'success';
        displayText = displayText || (status === 'APPROVED' ? 'Đã phê duyệt' : 'Đồng ý nhận');
        break;
      case 'PENDING':
      case 'PENDING_APPROVAL':
        derivedVariant = 'warning';
        displayText = displayText || (status === 'PENDING_APPROVAL' ? 'Chờ duyệt' : 'Chờ xử lý');
        break;
      case 'REVIEWING':
      case 'INTERVIEWING':
        derivedVariant = 'purple';
        displayText = displayText || (status === 'REVIEWING' ? 'Đang xem xét' : 'Phỏng vấn');
        break;
      case 'REJECTED':
        derivedVariant = 'danger';
        displayText = displayText || 'Từ chối';
        break;
      case 'CLOSED':
        derivedVariant = 'neutral';
        displayText = displayText || 'Đã đóng';
        break;
      case 'ROLE_ADMIN':
      case 'ADMIN':
        derivedVariant = 'info';
        displayText = displayText || 'Admin';
        break;
      case 'ROLE_EMPLOYER':
      case 'EMPLOYER':
        derivedVariant = 'purple';
        displayText = displayText || 'Employer';
        break;
      case 'ROLE_CANDIDATE':
      case 'CANDIDATE':
        derivedVariant = 'success';
        displayText = displayText || 'Candidate';
        break;
      default:
        derivedVariant = 'default';
        displayText = displayText || status;
    }
  }

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 font-bold tracking-wider',
    md: 'text-xs px-2.5 py-1 font-bold tracking-wide',
  };

  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200/90 shadow-2xs',
    warning: 'bg-amber-50 text-amber-800 border-amber-200/90 shadow-2xs',
    danger: 'bg-rose-50 text-rose-700 border-rose-200/90 shadow-2xs',
    info: 'bg-sky-50 text-sky-700 border-sky-200/90 shadow-2xs',
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-200/90 shadow-2xs',
    neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border uppercase ${sizeStyles[size]} ${variantStyles[derivedVariant]} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          derivedVariant === 'success'
            ? 'bg-emerald-500'
            : derivedVariant === 'warning'
            ? 'bg-amber-500'
            : derivedVariant === 'danger'
            ? 'bg-rose-500'
            : derivedVariant === 'info'
            ? 'bg-sky-500'
            : derivedVariant === 'purple'
            ? 'bg-indigo-500'
            : 'bg-slate-400'
        }`}
      />
      <span>{displayText}</span>
    </span>
  );
};

export default Badge;
