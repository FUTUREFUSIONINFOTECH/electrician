import React from 'react';
import { AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function getStatusTone(status: string): Tone {
  const s = status.toLowerCase();
  if (
    s.includes('paid') && !s.includes('unpaid') && !s.includes('partially') ||
    s.includes('verified') ||
    s.includes('completed') ||
    s.includes('delivered') ||
    s.includes('resolved') ||
    s.includes('approved') ||
    s.includes('closed') ||
    s.includes('available')
  ) {
    return 'success';
  }
  if (
    s.includes('pending') ||
    s.includes('partial') ||
    s.includes('comparison') ||
    s.includes('awaiting') ||
    s.includes('hold') ||
    s.includes('scheduled') ||
    s.includes('follow-up') ||
    s.includes('review') ||
    s.includes('in progress') ||
    s.includes('checked in') ||
    s.includes('transit')
  ) {
    return 'warning';
  }
  if (s.includes('reject') || s.includes('overdue') || s.includes('unpaid') || s.includes('critical') || s.includes('emergency') || s.includes('cancel')) {
    return 'danger';
  }
  if (s.includes('assigned') || s.includes('ordered') || s.includes('started') || s.includes('sent') || s.includes('on site') || s.includes('active')) {
    return 'info';
  }
  return 'neutral';
}

export const StatusText: React.FC<{ status: string; className?: string }> = ({ status, className = '' }) => {
  const tone = getStatusTone(status);
  const toneClass =
    tone === 'success'
      ? 'text-emerald-700'
      : tone === 'warning'
        ? 'text-amber-700'
        : tone === 'danger'
          ? 'text-red-700'
          : tone === 'info'
            ? 'text-blue-700'
            : 'text-slate-600';

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
        ? Clock
        : tone === 'danger'
          ? XCircle
          : AlertCircle;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${toneClass} ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
