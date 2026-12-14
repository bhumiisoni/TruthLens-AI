import type { VerdictCategory } from '../shared/types';

export interface VerdictStyle {
  label: string;
  description: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  barClass: string;
  darkBgClass: string;
}

export const VERDICT_STYLES: Record<VerdictCategory, VerdictStyle> = {
  VERIFIED: {
    label: 'VERIFIED',
    description: 'Strong, independent evidence directly supports this claim.',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-200',
    barClass: 'bg-emerald-600',
    darkBgClass: 'bg-emerald-950/70 text-emerald-200 border-emerald-700/60',
  },
  'MOSTLY TRUE': {
    label: 'MOSTLY TRUE',
    description: 'The central claim is supported, though important details need qualification.',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-200',
    barClass: 'bg-sky-600',
    darkBgClass: 'bg-sky-950/70 text-sky-200 border-sky-700/60',
  },
  MISLEADING: {
    label: 'MISLEADING',
    description: 'Contains inaccurate framing, missing context, or distorted facts.',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-900',
    borderClass: 'border-amber-200',
    barClass: 'bg-amber-600',
    darkBgClass: 'bg-amber-950/70 text-amber-200 border-amber-700/60',
  },
  FALSE: {
    label: 'FALSE',
    description: 'Reliable evidence directly contradicts the claim.',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-800',
    borderClass: 'border-rose-200',
    barClass: 'bg-rose-600',
    darkBgClass: 'bg-rose-950/70 text-rose-200 border-rose-700/60',
  },
  UNVERIFIED: {
    label: 'UNVERIFIED',
    description: 'Insufficient reliable evidence is currently available to confirm or refute.',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-800',
    borderClass: 'border-slate-300',
    barClass: 'bg-slate-600',
    darkBgClass: 'bg-slate-800/80 text-slate-200 border-slate-600',
  },
  OUTDATED: {
    label: 'OUTDATED',
    description: 'May have been accurate previously, but is no longer current.',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-900',
    borderClass: 'border-indigo-200',
    barClass: 'bg-indigo-600',
    darkBgClass: 'bg-indigo-950/70 text-indigo-200 border-indigo-700/60',
  },
};

export function getVerdictStyle(verdict: VerdictCategory): VerdictStyle {
  return VERDICT_STYLES[verdict] ?? VERDICT_STYLES.UNVERIFIED;
}
