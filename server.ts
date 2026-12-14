import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeWithGemini, GeminiApiError } from './server/gemini.ts';
import { fetchReadableArticle } from './server/urlFetcher.ts';
import type {
  FeedbackIssueType,
  FeedbackReceipt,
  InputMode,
  VerdictCategory,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const VALID_MODES: ReadonlySet<InputMode> = new Set(['text', 'url', 'headline']);
const VALID_ISSUE_TYPES: ReadonlySet<FeedbackIssueType> = new Set([
  'Wrong overall verdict',
  'Missing important context',
  'Outdated information missed',
  'Broken or inaccurate source',
  'Misinterpreted claim',
  'Other',
]);
const VALID_VERDICTS: ReadonlySet<VerdictCategory> = new Set([
  'VERIFIED',
  'MOSTLY TRUE',
  'MISLEADING',
  'FALSE',
  'UNVERIFIED',
  'OUTDATED',
]);

// Bounded in-memory feedback store (avoids unnecessary persistence of sensitive submitted claims)
const feedbackLog: Array<{
  id: string;
  receivedAt: string;
  analysisId: string;
  issueType: FeedbackIssueType;
  verdict: VerdictCategory;
  details: string;
}> = [];

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid JSON request body.' });
        return;
      }

      const mode = body.mode;
      const rawContent = body.content;

      if (typeof mode !== 'string' || !VALID_MODES.has(mode as InputMode)) {
        res.status(400).json({ error: 'Analysis mode must be one of: text, url, headline.' });
        return;
      }

      if (typeof rawContent !== 'string' || rawContent.trim().length === 0) {
        res.status(400).json({ error: 'Please enter a claim, headline, article, or URL to verify.' });
        return;
      }

      const content = rawContent.trim();
      const typedMode = mode as InputMode;

      if (typedMode === 'headline' && content.length > 500) {
        res.status(400).json({ error: 'Headlines must be 500 characters or fewer. Use Text Analysis for full articles.' });
        return;
      }

      if (typedMode === 'text' && content.length > 25000) {
        res.status(400).json({ error: 'Submitted text exceeds the 25,000-character limit.' });
        return;
      }

      if (typedMode === 'url' && content.length > 2048) {
        res.status(400).json({ error: 'The provided URL is too long.' });
        return;
      }

      if (typedMode === 'text' && content.length < 10) {
        res.status(400).json({ error: 'Please provide at least 10 characters so the claim can be evaluated.' });
        return;
      }

      if (typedMode === 'headline' && content.length < 8) {
        res.status(400).json({ error: 'Please enter a complete headline to investigate.' });
        return;
      }

      if (typedMode === 'url') {
        const fetched = await fetchReadableArticle(content);
        if (!fetched.accessible) {
          res.status(422).json(fetched);
          return;
        }

        const analysis = await analyzeWithGemini({
          mode: 'url',
          submittedContent: fetched.meta.url,
          articleMeta: fetched.meta,
          extractedText: fetched.extractedText,
        });
        res.json(analysis);
        return;
      }

      const analysis = await analyzeWithGemini({
        mode: typedMode,
        submittedContent: content,
      });
      res.json(analysis);
    } catch (err) {
      if (err instanceof GeminiApiError) {
        res.status(err.statusCode).json({ error: err.message, code: err.code });
        return;
      }
      console.error('Unexpected error in /api/analyze:', err instanceof Error ? err.message : 'Unknown');
      res.status(500).json({ error: 'An unexpected server error occurred while running the verification.' });
    }
  });

  app.post('/api/feedback', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid feedback payload.' });
      return;
    }

    const analysisId = typeof body.analysisId === 'string' ? body.analysisId.trim().slice(0, 64) : '';
    const issueType = body.issueType;
    const verdict = body.verdict;
    const details = typeof body.details === 'string' ? body.details.trim() : '';
    const referenceUrl = typeof body.referenceUrl === 'string' ? body.referenceUrl.trim() : '';

    if (!analysisId) {
      res.status(400).json({ error: 'Missing analysis identifier.' });
      return;
    }

    if (typeof issueType !== 'string' || !VALID_ISSUE_TYPES.has(issueType as FeedbackIssueType)) {
      res.status(400).json({ error: 'Please select a valid feedback category.' });
      return;
    }

    if (typeof verdict !== 'string' || !VALID_VERDICTS.has(verdict as VerdictCategory)) {
      res.status(400).json({ error: 'Invalid verdict value.' });
      return;
    }

    if (details.length < 8 || details.length > 2000) {
      res.status(400).json({ error: 'Please provide between 8 and 2,000 characters explaining the issue.' });
      return;
    }

    if (referenceUrl) {
      try {
        const parsed = new URL(referenceUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          res.status(400).json({ error: 'Reference URL must start with http:// or https://.' });
          return;
        }
      } catch {
        res.status(400).json({ error: 'Reference URL is not valid.' });
        return;
      }
    }

    const id = crypto.randomUUID();
    const receivedAt = new Date().toISOString();
    feedbackLog.unshift({
      id,
      receivedAt,
      analysisId,
      issueType: issueType as FeedbackIssueType,
      verdict: verdict as VerdictCategory,
      details,
    });
    if (feedbackLog.length > 200) {
      feedbackLog.pop();
    }

    const receipt: FeedbackReceipt = {
      id,
      receivedAt,
      status: 'recorded',
      message: 'Thank you. Your correction report has been logged for review.',
    };
    res.status(201).json(receipt);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TruthLens AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TruthLens AI server:', err);
  process.exit(1);
});
