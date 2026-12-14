import { useEffect, useState } from 'react';
import type {
  AnalysisResult,
  InputMode,
  UrlInaccessibleResponse,
} from './shared/types';
import type { SampleClaim } from './data/sampleClaims';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { AnalysisResults } from './components/AnalysisResults';
import { AnalysisHistory } from './components/AnalysisHistory';
import { FeedbackModal } from './components/FeedbackModal';

const HISTORY_STORAGE_KEY = 'truthlens_history_v1';
const SAVE_PREF_KEY = 'truthlens_save_history_pref_v1';
const MAX_HISTORY_ITEMS = 25;

function loadInitialHistory(): AnalysisResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalysisResult[]) : [];
  } catch {
    return [];
  }
}

function loadSavePref(): boolean {
  try {
    const raw = localStorage.getItem(SAVE_PREF_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const [view, setView] = useState<'home' | 'analyzer' | 'history'>('home');
  const [mode, setMode] = useState<InputMode>('text');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [urlInaccessible, setUrlInaccessible] = useState<UrlInaccessibleResponse | null>(null);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [showSamples, setShowSamples] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [history, setHistory] = useState<AnalysisResult[]>(loadInitialHistory);
  const [saveToLocal, setSaveToLocal] = useState<boolean>(loadSavePref);

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_PREF_KEY, String(saveToLocal));
    } catch {
      // ignore storage errors
    }
  }, [saveToLocal]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  const handleNavigate = (target: 'home' | 'analyzer' | 'history', anchorId?: string) => {
    setView(target);
    if (anchorId && target === 'home') {
      requestAnimationFrame(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleModeChange = (nextMode: InputMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setUrlInaccessible(null);
  };

  const runAnalysis = async (overrideMode?: InputMode, overrideContent?: string) => {
    const targetMode = overrideMode ?? mode;
    const targetContent = (overrideContent ?? content).trim();

    if (!targetContent) {
      setErrorMessage('Please enter a claim, headline, article, or URL to analyze.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setUrlInaccessible(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: targetMode, content: targetContent }),
      });

      const data = await response.json();

      if (response.status === 422 && data && data.accessible === false) {
        setUrlInaccessible(data as UrlInaccessibleResponse);
        return;
      }

      if (!response.ok) {
        setErrorMessage(data?.error || 'Unable to complete verification. Please try again.');
        return;
      }

      const result = data as AnalysisResult;
      setCurrentResult(result);

      if (saveToLocal) {
        setHistory((prev) => [result, ...prev.filter((item) => item.id !== result.id)].slice(0, MAX_HISTORY_ITEMS));
      }
    } catch {
      setErrorMessage(
        'Network error while connecting to the TruthLens AI verification server. Please retry.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setContent('');
    setErrorMessage(null);
    setUrlInaccessible(null);
  };

  const handleSelectSample = (sample: SampleClaim) => {
    setMode(sample.mode);
    setContent(sample.content);
    setErrorMessage(null);
    setUrlInaccessible(null);
    setView('analyzer');
    void runAnalysis(sample.mode, sample.content);
  };

  const handleReopenHistory = (item: AnalysisResult) => {
    setCurrentResult(item);
    setMode(item.mode);
    setContent(item.submittedContent);
    setErrorMessage(null);
    setUrlInaccessible(null);
    setView('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeSection={view}
        onNavigate={handleNavigate}
        historyCount={history.length}
      />

      <main className="flex-1">
        {view === 'home' && (
          <LandingPage
            onGetStarted={() => {
              setShowSamples(false);
              handleNavigate('analyzer');
            }}
            onExploreSamples={() => {
              setShowSamples(true);
              handleNavigate('analyzer');
            }}
          />
        )}

        {view === 'analyzer' && (
          <>
            <AnalysisWorkspace
              mode={mode}
              onModeChange={handleModeChange}
              content={content}
              onContentChange={setContent}
              isLoading={isLoading}
              errorMessage={errorMessage}
              urlInaccessible={urlInaccessible}
              onAnalyze={() => void runAnalysis()}
              onClear={handleClear}
              onSelectSample={handleSelectSample}
              showSamplesExpanded={showSamples}
            />

            {currentResult && (
              <AnalysisResults
                result={currentResult}
                onOpenFeedback={() => setFeedbackOpen(true)}
              />
            )}
          </>
        )}

        {view === 'history' && (
          <AnalysisHistory
            history={history}
            saveToLocal={saveToLocal}
            onToggleSaveToLocal={setSaveToLocal}
            onReopen={handleReopenHistory}
            onDeleteItem={handleDeleteHistoryItem}
            onClearAll={handleClearAllHistory}
            onGoAnalyze={() => handleNavigate('analyzer')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-800">TruthLens AI</span>
            <span aria-hidden="true">·</span>
            <span>Evidence-based fact-checking &amp; misinformation analysis</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home', 'about')}
              className="hover:text-slate-900 transition-colors"
            >
              Methodology
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('analyzer')}
              className="hover:text-slate-900 transition-colors"
            >
              Analyzer
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('history')}
              className="hover:text-slate-900 transition-colors"
            >
              History
            </button>
          </div>
        </div>
      </footer>

      {feedbackOpen && currentResult && (
        <FeedbackModal result={currentResult} onClose={() => setFeedbackOpen(false)} />
      )}
    </div>
  );
}
