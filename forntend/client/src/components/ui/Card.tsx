import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  glow?: 'indigo' | 'violet' | 'emerald' | 'amber' | 'none';
}

export const Card: React.FC<CardProps> = ({
  children,
  interactive = false,
  glow = 'none',
  className = '',
  ...props
}) => {
  const glowStyles = {
    none: '',
    indigo: 'before:absolute before:-top-24 before:-left-24 before:w-48 before:h-48 before:bg-indigo-500/10 before:rounded-full before:blur-3xl before:pointer-events-none',
    violet: 'before:absolute before:-bottom-24 before:-right-24 before:w-48 before:h-48 before:bg-violet-500/10 before:rounded-full before:blur-3xl before:pointer-events-none',
    emerald: 'before:absolute before:-top-24 before:-right-24 before:w-48 before:h-48 before:bg-emerald-500/10 before:rounded-full before:blur-3xl before:pointer-events-none',
    amber: 'before:absolute before:-top-24 before:-left-24 before:w-48 before:h-48 before:bg-amber-500/10 before:rounded-full before:blur-3xl before:pointer-events-none',
  };

  return (
    <div
      className={`relative overflow-hidden ${
        interactive ? 'enterprise-card-interactive' : 'enterprise-card'
      } ${glowStyles[glow]} ${className}`}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
export const CardHeader: React.FC<CardHeaderProps> = ({ children, className = '', ...props }) => (
  <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 ${className}`} {...props}>
    {children}
  </div>
);

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}
export const CardContent: React.FC<CardContentProps> = ({ children, className = '', ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}
export const CardFooter: React.FC<CardFooterProps> = ({ children, className = '', ...props }) => (
  <div className={`px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-4 ${className}`} {...props}>
    {children}
  </div>
);

export default Card;
