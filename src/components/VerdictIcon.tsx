import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  XCircle,
} from 'lucide-react';
import type { VerdictCategory } from '../shared/types';

interface VerdictIconProps {
  verdict: VerdictCategory;
  className?: string;
}

export function VerdictIcon({ verdict, className = 'h-5 w-5' }: VerdictIconProps) {
  switch (verdict) {
    case 'VERIFIED':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'MOSTLY TRUE':
      return <Info className={className} aria-hidden="true" />;
    case 'MISLEADING':
      return <AlertTriangle className={className} aria-hidden="true" />;
    case 'FALSE':
      return <XCircle className={className} aria-hidden="true" />;
    case 'OUTDATED':
      return <Clock className={className} aria-hidden="true" />;
    case 'UNVERIFIED':
    default:
      return <HelpCircle className={className} aria-hidden="true" />;
  }
}
