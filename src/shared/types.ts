export type InputMode = 'text' | 'url' | 'headline';

export type VerdictCategory =
  | 'VERIFIED'
  | 'MOSTLY TRUE'
  | 'MISLEADING'
  | 'FALSE'
  | 'UNVERIFIED'
  | 'OUTDATED';

export type SourceStance = 'Supports' | 'Contradicts' | 'Context' | 'Neutral';

export type SourceType =
  | 'Government'
  | 'Official Institution'
  | 'Research Publication'
  | 'Established News'
  | 'Primary Document'
  | 'Other';

export interface ClaimAnalysis {
  claim: string;
  verdict: VerdictCategory;
  supporting_evidence: string[];
  contradicting_evidence: string[];
  explanation: string;
}

export interface VerifiedSource {
  name: string;
  url: string;
  publication_date: string;
  relevance: string;
  source_type: SourceType | string;
  stance: SourceStance | string;
  is_independent: boolean;
}

export interface ExtractedArticleMeta {
  url: string;
  title: string;
  siteName: string;
  publicationDate: string;
  excerpt: string;
  wordCount: number;
}

export interface GroundingMetadataSummary {
  liveSearchAvailable: boolean;
  searchQueries: string[];
  retrievedCount: number;
}

export interface AnalysisResult {
  id: string;
  analyzedAt: string;
  mode: InputMode;
  submittedContent: string;
  articleMeta?: ExtractedArticleMeta;
  overall_verdict: VerdictCategory;
  credibility_score: number;
  confidence: string;
  summary: string;
  understand_the_truth: string;
  eli15_explanation: string;
  why_misleading: string;
  claims: ClaimAnalysis[];
  sources: VerifiedSource[];
  limitations: string[];
  grounding: GroundingMetadataSummary;
}

export interface AnalyzeRequestPayload {
  mode: InputMode;
  content: string;
}

export interface UrlInaccessibleResponse {
  accessible: false;
  reason: string;
  suggestion: string;
  url: string;
}

export type FeedbackIssueType =
  | 'Wrong overall verdict'
  | 'Missing important context'
  | 'Outdated information missed'
  | 'Broken or inaccurate source'
  | 'Misinterpreted claim'
  | 'Other';

export interface FeedbackSubmission {
  analysisId: string;
  submittedSnippet: string;
  verdict: VerdictCategory;
  issueType: FeedbackIssueType;
  details: string;
  referenceUrl?: string;
}

export interface FeedbackReceipt {
  id: string;
  receivedAt: string;
  status: 'recorded';
  message: string;
}
