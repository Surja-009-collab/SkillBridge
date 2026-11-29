import { Search } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function SearchBar({ placeholder = 'Search...', value, onChange, className = '', size = 'md' }) {
  const sizes = {
    sm: 'py-2 pl-9 pr-4 text-sm',
    md: 'py-2.5 pl-10 pr-4 text-sm',
    lg: 'py-3 pl-11 pr-5 text-base',
  };
  const iconSizes = { sm: 'left-2.5 w-4 h-4', md: 'left-3 w-4 h-4', lg: 'left-3.5 w-5 h-5' };

  return (
    <div className={cn('relative', className)}>
      <Search className={cn('absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none', iconSizes[size])} />
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={cn(
          'w-full bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all',
          sizes[size]
        )}
      />
    </div>
  );
}
