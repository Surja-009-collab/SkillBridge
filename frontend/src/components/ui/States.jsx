import { SearchX, FileX, Inbox, AlertCircle } from 'lucide-react';
import Button from './Button';

export function EmptyState({ title = 'Nothing here yet', description = 'Get started by creating your first item.', icon: Icon = Inbox, action, actionLabel = 'Get Started' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <Icon size={28} className="text-slate-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {action && (
        <Button onClick={action} size="sm">{actionLabel}</Button>
      )}
    </div>
  );
}

export function NoSearchResults({ query }) {
  return (
    <EmptyState
      icon={SearchX}
      title="No results found"
      description={query ? `We couldn't find anything matching "${query}". Try adjusting your search.` : 'Try adjusting your search terms.'}
    />
  );
}

export function ErrorState({ title = 'Something went wrong', description = 'An unexpected error occurred. Please try again.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center mb-4">
        <AlertCircle size={28} className="text-rose-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm">Try Again</Button>
      )}
    </div>
  );
}
