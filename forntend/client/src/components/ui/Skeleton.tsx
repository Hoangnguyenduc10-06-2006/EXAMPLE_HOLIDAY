import React from 'react';

export interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'card' | 'table-row' | 'circle';
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'text',
  count = 1,
}) => {
  const baseClasses = 'animate-shimmer rounded-xl bg-slate-100 border border-slate-200/60';

  if (variant === 'circle') {
    return <div className={`w-10 h-10 rounded-full ${baseClasses} ${className}`} />;
  }

  if (variant === 'card') {
    return (
      <div className={`p-6 rounded-2xl border border-slate-200/90 bg-white space-y-4 shadow-sm ${className}`}>
        <div className="flex justify-between items-start">
          <div className="space-y-2 w-3/4">
            <div className={`h-6 w-3/4 ${baseClasses}`} />
            <div className={`h-4 w-1/2 ${baseClasses}`} />
          </div>
          <div className={`h-6 w-16 ${baseClasses}`} />
        </div>
        <div className={`h-16 w-full ${baseClasses}`} />
        <div className="flex justify-between items-center pt-2">
          <div className={`h-4 w-20 ${baseClasses}`} />
          <div className={`h-8 w-28 ${baseClasses}`} />
        </div>
      </div>
    );
  }

  if (variant === 'table-row') {
    return (
      <tr className="border-b border-slate-100">
        <td className="py-4 px-4"><div className={`h-4 w-12 ${baseClasses}`} /></td>
        <td className="py-4 px-4"><div className={`h-4 w-32 ${baseClasses}`} /></td>
        <td className="py-4 px-4"><div className={`h-4 w-40 ${baseClasses}`} /></td>
        <td className="py-4 px-4"><div className={`h-6 w-20 ${baseClasses}`} /></td>
        <td className="py-4 px-4 text-right"><div className={`h-8 w-20 ml-auto ${baseClasses}`} /></td>
      </tr>
    );
  }

  return (
    <div className="space-y-2 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`h-4 w-full ${baseClasses} ${className}`} />
      ))}
    </div>
  );
};

export default Skeleton;
