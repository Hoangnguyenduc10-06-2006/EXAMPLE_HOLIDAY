import React from 'react';
import { SearchX, Inbox, AlertTriangle } from 'lucide-react';
import Button from './Button';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: 'search' | 'inbox' | 'alert';
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Không tìm thấy dữ liệu',
  description = 'Chưa có thông tin hoặc không phù hợp với từ khóa tìm kiếm.',
  icon = 'inbox',
  actionLabel,
  onAction,
  className = '',
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'search':
        return <SearchX className="w-12 h-12 text-slate-400" />;
      case 'alert':
        return <AlertTriangle className="w-12 h-12 text-amber-500" />;
      default:
        return <Inbox className="w-12 h-12 text-slate-400" />;
    }
  };

  return (
    <div className={`enterprise-card p-12 text-center flex flex-col items-center justify-center space-y-4 ${className}`}>
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-inner">
        {renderIcon()}
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600 font-medium leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" size="sm" className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
