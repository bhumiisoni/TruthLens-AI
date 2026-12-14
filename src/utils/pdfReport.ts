import { jsPDF } from 'jspdf';
import type { AnalysisResult } from '../shared/types';

export function downloadAnalysisPdf(result: AnalysisResult): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  const addWrappedText = (
    text: string,
    fontSize: number,
    style: 'normal' | 'bold' = 'normal',
    color: [number, number, number] = [30, 41, 59],
    indent = 0
  ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    const lineHeight = fontSize * 1.42;
    for (const line of lines) {
      ensureSpace(lineHeight + 4);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(34);
    y += 10;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
    addWrappedText(title, 12, 'bold', [10, 22, 40]);
    y += 2;
  };

  // Header band
  doc.setFillColor(10, 22, 40);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text('TruthLens AI — Verification Report', margin, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(186, 230, 253);
  const formattedDate = new Date(result.analyzedAt).toLocaleString();
  doc.text(`Analyzed: ${formattedDate}   |   Mode: ${result.mode.toUpperCase()}`, margin, 60);
  y = 112;

  // Verdict & Evidence Score summary box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, maxWidth, 64, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(10, 22, 40);
  doc.text(`Overall Verdict: ${result.overall_verdict}`, margin + 14, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Estimated Evidence-Strength Score: ${result.credibility_score}/100 (Not a calibrated probability of truth)`,
    margin + 14,
    y + 44
  );
  y += 82;

  addSectionHeader('Submitted Content');
  if (result.articleMeta) {
    addWrappedText(`Article Title: ${result.articleMeta.title}`, 10, 'bold', [15, 23, 42]);
    addWrappedText(`URL: ${result.articleMeta.url}`, 9.5, 'normal', [3, 105, 161]);
    y += 4;
  } else {
    addWrappedText(result.submittedContent, 10, 'normal', [30, 41, 59]);
  }

  addSectionHeader('Executive Summary');
  addWrappedText(result.summary, 10, 'normal', [30, 41, 59]);

  addSectionHeader('Understand the Truth');
  addWrappedText(result.understand_the_truth, 10, 'normal', [30, 41, 59]);

  if (result.why_misleading) {
    addSectionHeader('Context & Framing Notes');
    addWrappedText(result.why_misleading, 10, 'normal', [30, 41, 59]);
  }

  addSectionHeader(`Claim Breakdown (${result.claims.length})`);
  if (result.claims.length === 0) {
    addWrappedText('No individual factual sub-claims were extracted.', 10, 'normal', [100, 116, 139]);
  } else {
    result.claims.forEach((c, idx) => {
      ensureSpace(44);
      addWrappedText(`${idx + 1}. [${c.verdict}] ${c.claim}`, 10.5, 'bold', [10, 22, 40]);
      if (c.explanation) {
        addWrappedText(c.explanation, 9.5, 'normal', [51, 65, 85], 12);
      }
      if (c.supporting_evidence.length > 0) {
        addWrappedText(
          `Supporting: ${c.supporting_evidence.join('; ')}`,
          9,
          'normal',
          [22, 101, 52],
          12
        );
      }
      if (c.contradicting_evidence.length > 0) {
        addWrappedText(
          `Contradicting: ${c.contradicting_evidence.join('; ')}`,
          9,
          'normal',
          [159, 18, 57],
          12
        );
      }
      y += 6;
    });
  }

  addSectionHeader(`Sources Checked (${result.sources.length})`);
  if (result.sources.length === 0) {
    addWrappedText(
      'No external web sources were verified during this check.',
      9.5,
      'normal',
      [100, 116, 139]
    );
  } else {
    result.sources.forEach((src, idx) => {
      ensureSpace(40);
      addWrappedText(
        `${idx + 1}. ${src.name} (${src.source_type} · ${src.stance} · ${src.is_independent ? 'Independent' : 'Non-independent'})`,
        10,
        'bold',
        [10, 22, 40]
      );
      addWrappedText(`Date: ${src.publication_date} | URL: ${src.url}`, 9, 'normal', [3, 105, 161], 10);
      addWrappedText(src.relevance, 9, 'normal', [71, 85, 105], 10);
      y += 4;
    });
  }

  addSectionHeader('AI Confidence & Limitations');
  addWrappedText(`Confidence: ${result.confidence}`, 9.5, 'bold', [30, 41, 59]);
  result.limitations.forEach((lim) => {
    addWrappedText(`- ${lim}`, 9.5, 'normal', [71, 85, 105], 8);
  });
  addWrappedText(
    'Disclaimer: TruthLens AI provides an automated evidence-based assessment, not a substitute for professional editorial or journalistic fact-checking.',
    8.5,
    'normal',
    [100, 116, 139]
  );

  const safeSlug = result.id.slice(0, 8);
  doc.save(`truthlens-report-${safeSlug}.pdf`);
}
