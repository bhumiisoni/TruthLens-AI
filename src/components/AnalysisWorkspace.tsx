import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Globe,
  Heading,
  Loader2,
  RotateCcw,
  SearchCheck,
  Trash2,
} from 'lucide-react';
import type { InputMode, UrlInaccessibleResponse } from '../shared/types';
import { SAMPLE_CLAIMS, type SampleClaim } from '../data/sampleClaims';

interface AnalysisWorkspaceProps {
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  content: string;
  onContentChange: (value: string) => void;
  isLoading: boolean;
  errorMessage: string | null;
  urlInaccessible: UrlInaccessibleResponse | null;
  onAnalyze: () => void;
  onClear: () => void;
  onSelectSample: (sample: SampleClaim) => void;
  showSamplesExpanded?: boolean;
}

const LOADING_STAGES = [
  'Validating submitted input and metadata',
  'Extracting individual factual claims and context',
  'Querying live web search for independent sources',
  'Synthesizing evidence report and limitations',
];

export function AnalysisWorkspace({
  mode,
  onModeChange,
  content,
  onContentChange,
  isLoading,
  errorMessage,
  urlInaccessible,
  onAnalyze,
  onClear,
  onSelectSample,
  showSamplesExpanded = false,
}: AnalysisWorkspaceProps) {
  const [samplesOpen, setSamplesOpen] = useState(showSamplesExpanded);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    setSamplesOpen(showSamplesExpanded);
  }, [showSamplesExpanded]);

  useEffect(() => {
    if (!isLoading) {
      setStageIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setStageIndex((prev) => (prev < LOADING_STAGES.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) {
      onAnalyze();
    }
  };

  const charCount = content.length;
  const maxChars = mode === 'headline' ? 500 : mode === 'url' ? 2048 : 25000;

  return (
    <section
      aria-label="Fact-Checking Dashboard"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10"
    >
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {/* Top Workspace Header */}
        <div className="border-b border-slate-200 bg-[#0A1628] px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              Fact-Checking Workspace
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Choose an input mode to evaluate claims against live search and retrieved evidence.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSamplesOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-cyan-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-200 whitespace-nowrap shrink-0"
          >
            {samplesOpen ? 'Hide Example Claims' : 'Explore Example Claims'}
          </button>
        </div>

        {/* Sample Claims Drawer */}
        {samplesOpen && (
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Sample Test Claims (Runs Live Verification)
              </h2>
              <span className="text-xs text-slate-500">Select any example to load it</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {SAMPLE_CLAIMS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSelectSample(sample)}
                  className="group rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/40 disabled:opacity-50"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-blue-700 uppercase">{sample.mode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sample.category}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-blue-900">
                    {sample.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{sample.hint}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mode Switcher + Input Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Segmented Input Mode Controls */}
          <div
            role="tablist"
            aria-label="Analysis Input Modes"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 border border-slate-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'text'}
              disabled={isLoading}
              onClick={() => onModeChange('text')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'text'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Text Analysis
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'url'}
              disabled={isLoading}
              onClick={() => onModeChange('url')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'url'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
              }`}
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              URL Analysis
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'headline'}
              disabled={isLoading}
              onClick={() => onModeChange('headline')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'headline'
                  ? 'bg-[#0A1628] text-white'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
              }`}
            >
              <Heading className="h-4 w-4" aria-hidden="true" />
              Headline Analysis
            </button>
          </div>

          {/* Input Fields by Mode */}
          {mode === 'text' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="claim-text-input" className="text-sm font-medium text-slate-800">
                  Paste a news article, forwarded message, social post, or claim
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {charCount.toLocaleString()} / {maxChars.toLocaleString()}
                </span>
              </div>
              <textarea
                id="claim-text-input"
                rows={6}
                maxLength={maxChars}
                disabled={isLoading}
                value={content}
                onChange={(e) => onContentChange(e.target.value)}
                placeholder="Paste a headline, multi-paragraph news article, or forwarded claim to decompose and verify..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
              />
            </div>
          )}

          {mode === 'url' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="claim-url-input" className="text-sm font-medium text-slate-800">
                  Enter a public news article or webpage URL
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  http:// or https://
                </span>
              </div>
              <input
                id="claim-url-input"
                type="text"
                inputMode="url"
                maxLength={maxChars}
                disabled={isLoading}
                value={content}
                onChange={(e) => onContentChange(e.target.value)}
                placeholder="https://www.example.com/news/article-to-verify"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
              />
              <p className="mt-2 text-xs text-slate-500">
                TruthLens AI will securely fetch accessible text and publication metadata. If a
                publisher uses a paywall or blocks automated reading, you will be prompted to paste
                the article text.
              </p>
            </div>
          )}

          {mode === 'headline' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="claim-headline-input" className="text-sm font-medium text-slate-800">
                  Enter a short news headline to investigate
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {charCount} / {maxChars}
                </span>
              </div>
              <input
                id="claim-headline-input"
                type="text"
                maxLength={maxChars}
                disabled={isLoading}
                value={content}
                onChange={(e) => onContentChange(e.target.value)}
                placeholder="e.g., Central bank announces new digital currency rollout starting next month"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
              />
            </div>
          )}

          {/* Error / URL Inaccessible Banner */}
          {urlInaccessible && (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1">
                  <p className="font-semibold">Unable to retrieve readable article content</p>
                  <p className="mt-1 text-amber-900">{urlInaccessible.reason}</p>
                  <p className="mt-1 text-xs text-amber-800">{urlInaccessible.suggestion}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onModeChange('text');
                      onContentChange('');
                    }}
                    className="mt-3 inline-flex items-center rounded-lg bg-amber-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 transition-colors"
                  >
                    Switch to Text Analysis
                  </button>
                </div>
              </div>
            </div>
          )}

          {errorMessage && !urlInaccessible && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={onAnalyze}
                className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isLoading || content.trim().length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 whitespace-nowrap shrink-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Evidence...
                  </>
                ) : (
                  <>
                    <SearchCheck className="h-4 w-4" aria-hidden="true" />
                    Analyze
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isLoading || content.length === 0}
                onClick={onClear}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Verified against live search when available · AI assessment, not human editorial proof
            </p>
          </div>

          {/* Progressive Verification Loading State */}
          {isLoading && (
            <div
              aria-live="polite"
              className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-blue-950">
                <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
                Running Fact-Check Pipeline
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {LOADING_STAGES.map((label, idx) => {
                  const done = idx < stageIndex;
                  const active = idx === stageIndex;
                  return (
                    <div
                      key={label}
                      className={`rounded-lg border px-3.5 py-2.5 text-xs transition-colors ${
                        active
                          ? 'border-blue-400 bg-white text-blue-950 font-semibold'
                          : done
                            ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                            : 'border-slate-200 bg-white/60 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                        ) : active ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 shrink-0" aria-hidden="true" />
                        ) : (
                          <span className="font-mono text-[11px] tabular-nums shrink-0">
                            0{idx + 1}
                          </span>
                        )}
                        <span>{label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
