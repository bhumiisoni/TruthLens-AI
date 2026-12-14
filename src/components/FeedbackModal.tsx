import { useState } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import type {
  AnalysisResult,
  FeedbackIssueType,
  FeedbackReceipt,
} from '../shared/types';

interface FeedbackModalProps {
  result: AnalysisResult;
  onClose: () => void;
}

const ISSUE_OPTIONS: FeedbackIssueType[] = [
  'Wrong overall verdict',
  'Missing important context',
  'Outdated information missed',
  'Broken or inaccurate source',
  'Misinterpreted claim',
  'Other',
];

export function FeedbackModal({ result, onClose }: FeedbackModalProps) {
  const [issueType, setIssueType] = useState<FeedbackIssueType>('Wrong overall verdict');
  const [details, setDetails] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<FeedbackReceipt | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId: result.id,
          submittedSnippet: result.submittedContent.slice(0, 200),
          verdict: result.overall_verdict,
          issueType,
          details,
          referenceUrl: referenceUrl.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not submit feedback. Please check your input.');
        return;
      }
      setReceipt(data as FeedbackReceipt);
    } catch {
      setError('Network error while submitting feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0A1628] px-6 py-4 text-white">
          <h2 id="feedback-modal-title" className="font-display text-lg font-semibold">
            Report Incorrect AI Conclusion
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Feedback Recorded</p>
                <p className="mt-1 text-sm text-emerald-900">{receipt.message}</p>
                <p className="mt-2 font-mono text-xs text-emerald-800 tabular-nums">
                  Reference ID: {receipt.id.slice(0, 8)}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#0A1628] px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="text-xs text-slate-600">
              Current Verdict: <span className="font-semibold text-slate-900">{result.overall_verdict}</span>
            </div>

            <div>
              <label htmlFor="feedback-issue-type" className="block text-sm font-medium text-slate-800 mb-1.5">
                What seems inaccurate?
              </label>
              <select
                id="feedback-issue-type"
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as FeedbackIssueType)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {ISSUE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="feedback-details" className="block text-sm font-medium text-slate-800 mb-1.5">
                Explain the error or missing context
              </label>
              <textarea
                id="feedback-details"
                rows={4}
                required
                minLength={8}
                maxLength={2000}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe what was missed or why the classification should be reviewed..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="feedback-ref-url" className="block text-sm font-medium text-slate-800 mb-1.5">
                Supporting primary source URL (optional)
              </label>
              <input
                id="feedback-ref-url"
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || details.trim().length < 8}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
