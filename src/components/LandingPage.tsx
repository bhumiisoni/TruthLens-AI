import { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  FileDown,
  Globe,
  Layers,
  Scale,
  SearchCheck,
  Sparkles,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onExploreSamples: () => void;
}

export function LandingPage({ onGetStarted, onExploreSamples }: LandingPageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [editorialImgError, setEditorialImgError] = useState(false);

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="bg-[#0A1628] text-white border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-cyan-300 mb-4">
                Evidence-First Misinformation Analysis
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                Don&apos;t Just Believe It. Verify It.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                TruthLens AI evaluates news headlines, full articles, website URLs, and forwarded
                claims—breaking down individual assertions, checking live web sources, and
                explaining what the evidence actually supports.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onExploreSamples}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/60 px-5 py-3 text-sm font-medium text-slate-100 transition-colors hover:border-slate-400 hover:bg-slate-800/80 whitespace-nowrap shrink-0"
                >
                  Try Sample Claims
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0F203A] min-h-[260px] lg:min-h-[380px]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_truthlens_verification_1797231950829.jpg"
                    alt="Optical prism and glass lens refracting light across editorial documents on dark slate"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0D1E38] via-[#122A4C] to-[#0A1628]">
                    <SearchCheck className="h-12 w-12 text-cyan-400 mb-3" aria-hidden="true" />
                    <p className="font-display text-lg font-semibold text-white">
                      Optical Verification Engine
                    </p>
                    <p className="mt-1 text-sm text-slate-300 max-w-xs">
                      Claim decomposition paired with live web source corroboration.
                    </p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1628]/70 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>

          {/* 4-column classification taxonomy strip below hero split */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-800 rounded-2xl bg-[#0F1E36]/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
            <div className="p-5">
              <p className="text-sm font-semibold text-white">Verified &amp; Mostly True</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Corroborated by primary documents, official data, or independent reporting.
              </p>
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold text-white">Misleading Context</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Flags cherry-picked figures, sensational headlines, and omitted context.
              </p>
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold text-white">Outdated Information</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Detects older statistics or superseded policies presented as current events.
              </p>
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold text-white">Honest Uncertainty</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Marks claims Unverified when evidence is missing rather than guessing False.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How It Works
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Every submission follows a transparent four-stage verification pipeline designed to
              separate verifiable facts from speculation or rhetoric.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex">
              <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 min-h-[260px]">
                {!editorialImgError ? (
                  <img
                    src="/src/assets/images/editorial_source_verification_1797231952027.jpg"
                    alt="Research journals, primary source print documents, and magnifying glass on a desk"
                    referrerPolicy="no-referrer"
                    onError={() => setEditorialImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-slate-900 text-white">
                    <BookOpenCheck className="h-10 w-10 text-cyan-400 mb-3" aria-hidden="true" />
                    <p className="font-display text-base font-semibold">Primary Source Audit</p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
              <div className="py-5 flex gap-5">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0 pt-0.5">
                  01.
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Submit Text, a URL, or a Headline
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Paste forwarded messages, entire articles, short headlines, or a public webpage
                    link. Accessible article content and publication dates are automatically
                    extracted on the server.
                  </p>
                </div>
              </div>

              <div className="py-5 flex gap-5">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0 pt-0.5">
                  02.
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Decompose Into Checkable Claims
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Long passages are broken into distinct factual statements—filtering out pure
                    opinion and flagging loaded wording or missing context.
                  </p>
                </div>
              </div>

              <div className="py-5 flex gap-5">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0 pt-0.5">
                  03.
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Live Search &amp; Source Corroboration
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Gemini queries live web search to cross-check claims against government
                    databases, peer-reviewed research, primary records, and established journalism.
                  </p>
                </div>
              </div>

              <div className="py-5 flex gap-5">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0 pt-0.5">
                  04.
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Transparent Verdict &amp; Plain-English Findings
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Review the six-tier classification, clickable verified links, limitations, and
                    an &ldquo;Explain Like I&apos;m 15&rdquo; breakdown—or export a PDF report.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Asymmetric Bento Grid */}
      <section id="features" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for Rigorous Fact-Checking
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Designed to communicate nuance clearly instead of flattening complex claims into
              oversimplified binary labels.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-blue-700">
                  <Scale className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold tracking-wide">
                    Nuanced Classification
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-slate-900">
                  Six-Tier Verdict Spectrum With Honest Limitations
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  TruthLens AI distinguishes Verified, Mostly True, Misleading, False, Outdated,
                  and Unverified claims. If live search returns insufficient corroboration, the
                  platform explicitly marks the claim Unverified rather than guessing.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-medium text-slate-700">
                <span>VERIFIED · Strong support</span>
                <span>MOSTLY TRUE · Needs nuance</span>
                <span>MISLEADING · Missing context</span>
                <span>FALSE · Contradicted</span>
                <span>OUTDATED · Superseded</span>
                <span>UNVERIFIED · Insufficient data</span>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-2.5 text-cyan-700">
                <Globe className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">Source Verification</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-slate-900">
                Direct Clickable Citations &amp; Independence Checks
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Inspect retrieved URLs, source categories, publication dates, and whether each
                source supports or contradicts the claim side by side.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-2.5 text-blue-700">
                <Layers className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">Claim Breakdown</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-slate-900">
                Article-to-Claim Decomposition
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Long articles and forwarded messages often mix true facts with false conclusions.
                View supporting and contradicting evidence for each individual sub-claim.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-2.5 text-cyan-700">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">Understand the Truth</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-slate-900">
                Explain Like I&apos;m 15 Mode
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Switch any verification report into clear, jargon-free language so technical
                statistics, medical rumors, or policy claims are easy to understand and share.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-2.5 text-blue-700">
                <FileDown className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">Reports &amp; History</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-slate-900">
                PDF Exports &amp; Local Analysis History
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Download formatted multi-page PDF reports with clickable source links, copy
                shareable summaries, and revisit recent checks stored locally in your browser.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* About the Project */}
      <section id="about" className="py-16 sm:py-20 bg-[#0A1628] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                About the Project
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                TruthLens AI is a full-stack AI/ML fact-checking platform built to promote media
                literacy, critical reading, and transparent source verification.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-800 bg-[#0F203A]/70 p-6">
                <h3 className="font-display text-base font-semibold text-white">
                  AI Assessment vs. Editorial Fact-Checking
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  TruthLens AI provides automated evidence synthesis using Google Gemini and live
                  search grounding. Its 0–100 indicator measures retrieved evidence strength—it is
                  an analytical aid, not a replacement for professional investigative journalism.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-[#0F203A]/70 p-6">
                <h3 className="font-display text-base font-semibold text-white">
                  Privacy &amp; Untrusted Content Safety
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Submitted text and webpage excerpts are treated strictly as untrusted data,
                  analyzed server-side with protected credentials, and optionally saved only in your
                  own browser&apos;s local storage for convenience.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-400">
              Ready to test a headline, article URL, or forwarded message?
            </p>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0"
            >
              Open Fact-Checking Dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
