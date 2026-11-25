import React, { useState, useEffect, useCallback, useRef } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { auditLogsApi } from '../../api/audit-logs.api';
import { AuditLogEntry } from '../../types/admin';
import { Pagination } from '../../components/ui/Pagination';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { Search, RefreshCw, ScrollText, CheckCircle2, XCircle, Lock } from 'lucide-react';

const PAGE_SIZE = 15;

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString();
}

function prettifyAction(action: string): string {
  return action
    .split('.')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const AuditLogsPage: React.FC = () => {
  usePageTitle('Audit Logs');
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [successFilter, setSuccessFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const requestIdRef = useRef(0);

  const debouncedSearch = useDebouncedValue(search, 350);

  const load = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await auditLogsApi.list({
        q: debouncedSearch.trim() || undefined,
        success: (successFilter as 'true' | 'false' | undefined) || undefined,
        page: currentPage,
        limit: PAGE_SIZE,
      });
      if (requestId !== requestIdRef.current) return;
      setEntries(result.data);
      setPagination(result.pagination);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Failed to load audit log.');
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [debouncedSearch, successFilter, currentPage]);

  useEffect(() => {
    load();
    return () => {
      requestIdRef.current++;
    };
  }, [load]);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Audit Log
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Read-only record of administrative and authentication events. This log is written by the system and cannot be edited.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-xl w-fit">
          <Lock className="w-3.5 h-3.5" />
          View Only
        </span>
      </div>

      {error && (
        <div className="p-3.5 text-xs rounded-xl flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search action, actor, or entity..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={successFilter}
            onChange={(e) => {
              setSuccessFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="">All Results</option>
            <option value="true">Succeeded</option>
            <option value="false">Failed</option>
          </select>

          <button
            onClick={() => load()}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors"
            title="Refresh log"
            aria-label="Refresh Log"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading audit log...</div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <ScrollText className="w-8 h-8 mx-auto mb-2 text-slate-400" />
            No audit entries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-5 py-3 font-semibold">Actor</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="hidden md:table-cell px-5 py-3 font-semibold">Target</th>
                  <th className="px-5 py-3 font-semibold">Result</th>
                  <th className="hidden md:table-cell px-5 py-3 font-semibold">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-sky-50 transition-colors align-top">
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatTime(entry.created_at)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700 font-medium break-all">
                      {entry.actor_id ?? 'system'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-900">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded border bg-orange-500/10 text-orange-400 border-orange-500/30 inline-block">
                        {prettifyAction(entry.action)}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5 text-xs text-slate-500">
                      {entry.entity_type ? (
                        <span>
                          {entry.entity_type}
                          {entry.entity_id ? (
                            <span className="text-slate-600"> #{entry.entity_id}</span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {entry.success === null ? (
                        <span className="text-slate-600 text-xs">—</span>
                      ) : entry.success ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-400">
                          <XCircle className="w-3.5 h-3.5" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5 text-xs text-slate-500">
                      {entry.ip ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-200/80 p-4">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.pageSize}
            onPageChange={(p) => setCurrentPage(p)}
          />
        </div>
      </div>
    </div>
  );
};
