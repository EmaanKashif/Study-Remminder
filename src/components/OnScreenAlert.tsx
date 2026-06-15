import { StudyReminder } from '../types';
import { playChime } from '../utils/audio';
import { COLOR_SCHEMES, formatFriendlyDate } from '../utils/helpers';
import { Bell, Flame, Sparkles, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import React, { useEffect } from 'react';

interface OnScreenAlertProps {
  alert: StudyReminder | null;
  onDismiss: (reminderId: string) => void;
  onSnooze: (reminderId: string) => void;
  onComplete: (reminderId: string) => void;
}

export default function OnScreenAlert({ alert, onDismiss, onSnooze, onComplete }: OnScreenAlertProps) {
  // Play sound when an alert is loaded/triggered
  useEffect(() => {
    if (alert) {
      playChime();
    }
  }, [alert]);

  if (!alert) return null;

  const colorScheme = COLOR_SCHEMES[alert.subjectColor] || COLOR_SCHEMES.indigo;

  return (
    <div 
      id="on-screen-alert-overlay" 
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs transition-opacity duration-300"
    >
      <div 
        id={`alert-card-${alert.id}`}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl transition-all duration-300 animate-in fade-in zoom-in-95"
      >
        {/* Colorful Highlight Accent bar at top */}
        <span className={`absolute top-0 left-0 right-0 h-2 ${colorScheme.accentClass}`} />
        
        {/* Floating Ring Header */}
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colorScheme.badgeClass} ring-4 ring-slate-100`}>
            <Bell className="h-6 w-6 animate-bounce" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Study Alarm Active
            </span>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Study Time Started!
            </h3>
          </div>
        </div>

        {/* Content Box */}
        <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-100 p-4">
          <p className="text-xs font-mono font-semibold text-slate-400">
            {alert.subjectName}
          </p>
          <h4 className="mt-1 font-sans text-base font-bold text-slate-800">
            {alert.topic}
          </h4>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>Scheduled: {formatFriendlyDate(alert.time)}</span>
          </div>
        </div>

        {/* Action Button Row */}
        <div className="mt-6 flex flex-col gap-2">
          <button
            id="alert-complete-btn"
            type="button"
            onClick={() => onComplete(alert.id)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold shadow-xs transition-transform hover:scale-102 ${colorScheme.bgSolidClass}`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Mark Off & Start Studying</span>
          </button>
          
          <div className="flex gap-2">
            <button
              id="alert-snooze-btn"
              type="button"
              onClick={() => onSnooze(alert.id)}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Snooze (5m)
            </button>
            <button
              id="alert-dismiss-btn"
              type="button"
              onClick={() => onDismiss(alert.id)}
              className="flex-1 rounded-xl border border-transparent bg-slate-100/80 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200/60"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
