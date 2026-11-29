import { cn } from '../../utils/helpers';

export default function Table({ headers = [], rows = [], getRowKey, className = '' }) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, index) => (
              <tr key={getRowKey ? getRowKey(row, index) : index} className="hover:bg-slate-50/70">
                {Object.values(row).map((value, cellIndex) => (
                  <td key={`${index}-${cellIndex}`} className="px-4 py-3 text-sm text-slate-600">
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
