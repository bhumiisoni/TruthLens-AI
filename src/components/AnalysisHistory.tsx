import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  History,
  Search,
  Trash2,
} from 'lucide-react';
import type { AnalysisResult, VerdictCategory } from '../shared/types';
import { getVerdictStyle } from '../utils/verdicts';
import { VerdictIcon } from './VerdictIcon';

interface AnalysisHistoryProps {
  history: AnalysisResult[];
  saveToLocal: boolean;
  onToggleSaveToLocal: (enabled: boolean) => void;
  onReopen: (item: AnalysisResult) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onGoAnalyze: () => void;
}

const VERDICT_FILTERS: Array<'ALL' | VerdictCategory> = [
  'ALL',
  'VERIFIED',
  'MOSTLY TRUE',
  'MISLEADING',
  'FALSE',
  'OUTDATED',
  'UNVERIFIED',
];

export function AnalysisHistory({
  history,
  saveToLocal,
  onToggleSaveToLocal,
  onReopen,
  onDeleteItem,
  onClearAll,
  onGoAnalyze,
}: AnalysisHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'ALL' | VerdictCategory>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (verdictFilter !== 'ALL' && item.overall_verdict !== verdictFilter) {
        return false;
      }
      if (!q) return true;
      const title = item.articleMeta?.title || '';
      return (
        item.submittedContent.toLowerCase().includes(q) ||
        title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [history, searchQuery, verdictFilter]);

  return (
    <section
      aria-label="Analysis History"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10"
    >
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {/* Header */}
        <div className="border-b border-slate-200 bg-[#0A1628] px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              Recent Analysis History
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Stored locally in your browser. Nothing is synced to an external account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={saveToLocal}
                onChange={(e) => onToggleSaveToLocal(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
              />
              Save new checks locally
            </label>

            {history.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-rose-300 hover:border-rose-500/60 hover:text-rose-200 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All History
              </button>
            )}

            {confirmClear && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-rose-500/60 bg-rose-950/60 px-3 py-1.5 text-xs">
                <span className="text-rose-200">Delete all {history.length} records?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="font-semibold text-white underline hover:text-rose-200"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search & Verdict Filter Controls */}
        {history.length > 0 && (
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 space-y-3">
            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search past claims, URLs, or summaries..."
                aria-label="Search analysis history"
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {VERDICT_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setVerdictFilter(filter)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    verdictFilter === filter
                      ? 'bg-[#0A1628] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {filter === 'ALL' ? 'All Verdicts' : filter}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* List / Empty State */}
        <div className="p-6">
          {history.length === 0 ? (
            <div className="py-12 text-center max-w-md mx-auto space-y-3">
              <History className="h-10 w-10 text-slate-300 mx-auto" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                No Saved Analyses Yet
              </h2>
              <p className="text-sm text-slate-600">
                When you run a fact-check with local history enabled, your completed reports will
                appear here so you can reopen or export them anytime.
              </p>
              <button
                type="button"
                onClick={onGoAnalyze}
                className="mt-2 inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                Verify Your First Claim
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-600">
              No saved analyses match your current filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filtered.map((item) => {
                const style = getVerdictStyle(item.overall_verdict);
                const headline = item.articleMeta?.title || item.submittedContent;

                return (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${style.bgClass} ${style.textClass} ${style.borderClass}`}
                        >
                          <VerdictIcon verdict={item.overall_verdict} className="h-3 w-3" />
                          {style.label}
                        </span>
                        <span className="font-mono tabular-nums">
                          Score: {item.credibility_score}/100
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="uppercase">{item.mode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {new Date(item.analyzedAt).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                        {headline}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                        {item.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onReopen(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Reopen Report
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label="Delete this analysis record"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
