import { Subject } from '../types';

export interface ColorScheme {
  key: string;
  name: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
  badgeClass: string;
  textMutedClass: string;
  bgSolidClass: string;
  accentClass: string;
}

export const COLOR_SCHEMES: { [key: string]: ColorScheme } = {
  indigo: {
    key: 'indigo',
    name: 'Classic Indigo',
    borderClass: 'border-indigo-100 focus:border-indigo-400',
    bgClass: 'bg-indigo-50/60 hover:bg-indigo-50',
    textClass: 'text-indigo-950',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200/50',
    textMutedClass: 'text-indigo-600',
    bgSolidClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    accentClass: 'bg-indigo-500',
  },
  emerald: {
    key: 'emerald',
    name: 'Fresh Emerald',
    borderClass: 'border-emerald-100 focus:border-emerald-400',
    bgClass: 'bg-emerald-50/60 hover:bg-emerald-50',
    textClass: 'text-emerald-950',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200/50',
    textMutedClass: 'text-emerald-600',
    bgSolidClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    accentClass: 'bg-emerald-500',
  },
  rose: {
    key: 'rose',
    name: 'Warm Coral',
    borderClass: 'border-rose-100 focus:border-rose-400',
    bgClass: 'bg-rose-50/60 hover:bg-rose-50',
    textClass: 'text-rose-950',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200/50',
    textMutedClass: 'text-rose-600',
    bgSolidClass: 'bg-rose-600 hover:bg-rose-700 text-white',
    accentClass: 'bg-rose-500',
  },
  amber: {
    key: 'amber',
    name: 'Bright Honey',
    borderClass: 'border-amber-100 focus:border-amber-400',
    bgClass: 'bg-amber-50/60 hover:bg-amber-50',
    textClass: 'text-amber-950',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200/50',
    textMutedClass: 'text-amber-600',
    bgSolidClass: 'bg-amber-600 hover:bg-amber-700 text-white',
    accentClass: 'bg-amber-500',
  },
  sky: {
    key: 'sky',
    name: 'Ocean Breeze',
    borderClass: 'border-sky-100 focus:border-sky-400',
    bgClass: 'bg-sky-50/60 hover:bg-sky-50',
    textClass: 'text-sky-950',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200/50',
    textMutedClass: 'text-sky-600',
    bgSolidClass: 'bg-sky-600 hover:bg-sky-700 text-white',
    accentClass: 'bg-sky-500',
  },
  violet: {
    key: 'violet',
    name: 'Royal Orchid',
    borderClass: 'border-violet-100 focus:border-violet-400',
    bgClass: 'bg-violet-50/60 hover:bg-violet-50',
    textClass: 'text-violet-950',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200/50',
    textMutedClass: 'text-violet-600',
    bgSolidClass: 'bg-violet-600 hover:bg-violet-700 text-white',
    accentClass: 'bg-violet-500',
  },
};

export const MOTIVATIONAL_QUOTES = [
  "Take it step by step. Great academic journeys are built on consistent little focus intervals.",
  "Your future self is thanking you for the study session you are logging right now.",
  "Belief in yourself is 90% of the formula. Focus is the other 10%.",
  "Mistakes are just feedback. Every hard chemistry or math problem you solve strengthens your pathways.",
  "Stay calm, stay curious. Cramming is stressful, but a planned approach builds unstoppable habits.",
  "Quality over quantity. 45 minutes of hyper-focus beats 4 hours of distracted listening.",
  "Success isn't about natural talent. It's about showing up when you'd rather be doing something else.",
  "The secret of getting ahead is getting started.",
];

export function getRandomQuote(): string {
  const hash = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
  return MOTIVATIONAL_QUOTES[hash];
}

/**
 * Calculates countdown between now and target date.
 */
export function getCountdown(targetDateStr: string) {
  const target = new Date(targetDateStr).getTime();
  const now = new Date().getTime();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, passed: false };
}

/**
 * Checks if an exam is within 48 hours (urgent!)
 */
export function isUrgentExam(examDateStr: string): boolean {
  const examTime = new Date(examDateStr).getTime();
  const now = new Date().getTime();
  const diffHours = (examTime - now) / (1000 * 60 * 60);
  return diffHours > 0 && diffHours <= 48;
}

/**
 * Beautifies times (e.g., "Monday, Jun 15 at 4:30 PM")
 */
export function formatFriendlyDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Formats a short duration to exam (e.g. "in 2 days" or "in 4 hours")
 */
export function formatRelativeTime(dateStr: string): string {
  const target = new Date(dateStr).getTime();
  const now = new Date().getTime();
  const diff = target - now;

  if (diff < 0) {
    return 'Passed';
  }

  const mins = Math.floor(diff / (1000 * 60));
  if (mins < 60) {
    return `in ${mins}m`;
  }

  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return `in ${hours}h ${mins % 60}m`;
  }

  const days = Math.floor(hours / 24);
  return `in ${days}d ${hours % 24}h`;
}
