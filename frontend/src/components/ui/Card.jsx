import { cn } from '../../utils/helpers';

export default function Card({ children, className = '', hover = false, glass = false, padding = true, ...props }) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-slate-200/60',
        padding && 'p-6',
        hover && 'transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer',
        glass && 'bg-white/70 backdrop-blur-xl border-white/30',
        'shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={cn('flex items-center justify-between mb-4', className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={cn('text-lg font-bold text-slate-900', className)}>
      {children}
    </h3>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={cn(className)}>{children}</div>;
}
