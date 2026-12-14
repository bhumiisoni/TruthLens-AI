import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  FileDown,
  Flag,
  HelpCircle,
  Lightbulb,
  Share2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { AnalysisResult } from '../shared/types';
import { getVerdictStyle } from '../utils/verdicts';
import { downloadAnalysisPdf } from '../utils/pdfReport';
import { VerdictIcon } from './VerdictIcon';

interface AnalysisResultsProps {
  result: AnalysisResult;
  onOpenFeedback: () => void;
}

type ResultTab = 'claims' | 'sources' | 'limitations';

export function AnalysisResults({ result, onOpenFeedback }: AnalysisResultsProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>('claims');
  const [simpleMode, setSimpleMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const verdictStyle = getVerdictStyle(result.overall_verdict);

  const handleShare = async () => {
    const shareText = [
      `TruthLens AI Fact-Check Report`,
      `Verdict: ${result.overall_verdict} (Estimated Evidence-Strength Score: ${result.credibility_score}/100)`,
      ``,
      `Summary: ${result.summary}`,
      ``,
      `Understand the Truth: ${result.understand_the_truth}`,
      result.sources.length > 0
        ? `\nSources Checked:\n${result.sources
            .slice(0, 5)
            .map((s) => `- ${s.name}: ${s.url}`)
            .join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section
      aria-label="Analysis Results"
      className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 space-y-6"
    >
      {/* Primary Verdict + Evidence-Strength Card */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-[#0A1628] px-6 py-6 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 tabular-nums">
                <span className="uppercase font-medium text-cyan-300">{result.mode} analysis</span>
                <span aria-hidden="true">·</span>
                <span>{new Date(result.analyzedAt).toLocaleString()}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {result.grounding.liveSearchAvailable
                    ? `Live search checked (${result.grounding.retrievedCount} citations)`
                    : 'Live search returned no external citations'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-sm font-bold tracking-wide ${verdictStyle.darkBgClass}`}
                >
                  <VerdictIcon verdict={result.overall_verdict} className="h-4 w-4" />
                  {verdictStyle.label}
                </span>
                <span className="text-sm text-slate-300">{verdictStyle.description}</span>
              </div>
            </div>

            {/* Credibility Indicator (0-100) */}
            <div className="rounded-xl border border-slate-700/90 bg-[#0F203A] px-5 py-4 lg:min-w-[300px]">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs font-medium text-slate-300">
                  Estimated Evidence-Strength Score
                </span>
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {result.credibility_score}
                  <span className="text-sm font-normal text-slate-400">/100</span>
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${verdictStyle.barClass}`}
                  style={{ width: `${result.credibility_score}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-400">
                Reflects retrieved evidence strength only—not a scientifically calibrated
                probability that the claim is true.
              </p>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">AI Confidence:</span> {result.confidence}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Copied Summary
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Share Results
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadAnalysisPdf(result)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </button>

            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-300 hover:text-rose-800 hover:bg-rose-50 whitespace-nowrap shrink-0"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              Report Issue
            </button>
          </div>
        </div>

        {/* Summary, Submitted Context & Understand the Truth */}
        <div className="p-6 space-y-6">
          {/* Submitted Content / Article Metadata */}
          <div className="border-b border-slate-200 pb-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Evaluated Submission
            </h2>
            {result.articleMeta ? (
              <div className="mt-2 space-y-1">
                <p className="text-base font-semibold text-slate-900">{result.articleMeta.title}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span>{result.articleMeta.siteName}</span>
                  {result.articleMeta.publicationDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Published {result.articleMeta.publicationDate}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <a
                    href={result.articleMeta.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-700 hover:underline break-all"
                  >
                    {result.articleMeta.url}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line">
                {result.submittedContent}
              </p>
            )}
          </div>

          {/* Executive Summary & Understand the Truth */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Executive Summary
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {result.summary}
              </p>

              {result.why_misleading && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-amber-900 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                    Why This May Be Misleading or Needs Context
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    {result.why_misleading}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-xl border border-cyan-200 bg-cyan-50/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-cyan-700 shrink-0" aria-hidden="true" />
                  Understand the Truth
                </h2>

                {/* Toggle: Standard vs Explain Like I'm 15 */}
                <div
                  role="group"
                  aria-label="Reading complexity"
                  className="inline-flex rounded-lg border border-cyan-200 bg-white p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setSimpleMode(false)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      !simpleMode
                        ? 'bg-[#0A1628] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Plain English
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimpleMode(true)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      simpleMode
                        ? 'bg-[#0A1628] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Explain Like I&apos;m 15
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm sm:text-base text-slate-800 leading-relaxed">
                {simpleMode ? result.eli15_explanation : result.understand_the_truth}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tabs: Claim Breakdown | Source Verification & Comparison | Confidence & Limitations */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div
          role="tablist"
          aria-label="Detailed Analysis Sections"
          className="border-b border-slate-200 bg-slate-50 px-6 pt-3 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'claims'}
            onClick={() => setActiveTab('claims')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'claims'
                ? 'border-blue-700 text-blue-800'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Claim Breakdown ({result.claims.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sources'}
            onClick={() => setActiveTab('sources')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'sources'
                ? 'border-blue-700 text-blue-800'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Source Verification &amp; Comparison ({result.sources.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'limitations'}
            onClick={() => setActiveTab('limitations')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'limitations'
                ? 'border-blue-700 text-blue-800'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Confidence &amp; Limitations ({result.limitations.length})
          </button>
        </div>

        <div className="p-6">
          {/* Tab 1: Claim Breakdown */}
          {activeTab === 'claims' && (
            <div className="space-y-6">
              {result.claims.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No individual factual sub-claims were extracted from this submission.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {result.claims.map((item, index) => {
                    const style = getVerdictStyle(item.verdict);
                    return (
                      <article key={index} className="py-5 first:pt-0 last:pb-0 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-1">
                              0{index + 1}.
                            </span>
                            <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                              {item.claim}
                            </h3>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 ${style.bgClass} ${style.textClass} ${style.borderClass}`}
                          >
                            <VerdictIcon verdict={item.verdict} className="h-3.5 w-3.5" />
                            {style.label}
                          </span>
                        </div>

                        {item.explanation && (
                          <p className="text-sm text-slate-700 leading-relaxed pl-7">
                            {item.explanation}
                          </p>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-7 pt-1">
                          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                            <h4 className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                              Supporting Evidence
                            </h4>
                            {item.supporting_evidence.length > 0 ? (
                              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                                {item.supporting_evidence.map((ev, i) => (
                                  <li key={i}>{ev}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-xs text-slate-500">
                                No direct supporting evidence identified.
                              </p>
                            )}
                          </div>

                          <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-4">
                            <h4 className="text-xs font-semibold text-rose-900 flex items-center gap-1.5">
                              <XCircle className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
                              Contradicting Evidence
                            </h4>
                            {item.contradicting_evidence.length > 0 ? (
                              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                                {item.contradicting_evidence.map((ev, i) => (
                                  <li key={i}>{ev}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-xs text-slate-500">
                                No contradicting evidence identified.
                              </p>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Source Verification & Comparison */}
          {activeTab === 'sources' && (
            <div className="space-y-8">
              {result.sources.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
                  <HelpCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-900">
                    No External Web Sources Retrieved
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
                    Live search grounding did not return clickable external URLs for this
                    submission. TruthLens AI never invents citations or links when sources cannot
                    be retrieved.
                  </p>
                </div>
              ) : (
                <>
                  {/* Source Comparison Matrix */}
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                      Source Comparison Matrix
                    </h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                          <tr>
                            <th className="px-4 py-3 font-semibold">Source</th>
                            <th className="px-4 py-3 font-semibold">Category</th>
                            <th className="px-4 py-3 font-semibold">Independence</th>
                            <th className="px-4 py-3 font-semibold">Published</th>
                            <th className="px-4 py-3 font-semibold">Stance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {result.sources.map((src, idx) => (
                            <tr key={`${src.url}-${idx}`} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3 font-medium text-slate-900">
                                <a
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-blue-700 hover:underline"
                                >
                                  <span>{src.name}</span>
                                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                </a>
                              </td>
                              <td className="px-4 py-3 text-slate-700">{src.source_type}</td>
                              <td className="px-4 py-3 text-slate-700">
                                {src.is_independent ? 'Independent' : 'Affiliated / Submitted'}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">
                                {src.publication_date}
                              </td>
                              <td className="px-4 py-3 font-medium text-slate-900">
                                {src.stance}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Individual Source Verification Cards */}
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                      Retrieved Source Details
                    </h3>
                    <div className="divide-y divide-slate-200 border-t border-slate-200">
                      {result.sources.map((src, idx) => (
                        <div key={`detail-${src.url}-${idx}`} className="py-4 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-blue-800 hover:underline"
                            >
                              {src.name}
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            </a>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span>{src.source_type}</span>
                              <span aria-hidden="true">·</span>
                              <span>{src.stance}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {src.is_independent ? 'Independent source' : 'Primary / Submitted'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{src.publication_date}</span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">{src.relevance}</p>
                          <p className="font-mono text-xs text-slate-500 break-all">{src.url}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 3: Confidence & Limitations */}
          {activeTab === 'limitations' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
                <h3 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  AI Confidence &amp; Scope
                </h3>
                <p className="text-sm text-slate-700">{result.confidence}</p>
                {result.grounding.searchQueries.length > 0 && (
                  <p className="text-xs text-slate-600 pt-1">
                    Search queries checked:{' '}
                    <span className="font-mono">
                      {result.grounding.searchQueries.join(' · ')}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 mb-2.5">
                  Identified Limitations
                </h3>
                {result.limitations.length > 0 ? (
                  <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                    {result.limitations.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-600">
                    No special limitations flagged beyond standard automated verification bounds.
                  </p>
                )}
              </div>

              <p className="text-xs text-slate-500 border-t border-slate-200 pt-4">
                Note: TruthLens AI distinguishes automated AI evidence synthesis from conclusions
                established by professional human fact-checking organizations. Always inspect
                primary source links directly before publishing or sharing sensitive claims.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
