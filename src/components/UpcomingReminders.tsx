import { Subject, StudyReminder } from '../types';
import { COLOR_SCHEMES, formatFriendlyDate, formatRelativeTime } from '../utils/helpers';
import { Clock, Calendar, Bookmark, CheckCircle, Circle, ClipboardList } from 'lucide-react';

interface UpcomingRemindersProps {
  subjects: Subject[];
  onToggleReminder: (reminderId: string) => void;
}

export default function UpcomingReminders({ subjects, onToggleReminder }: UpcomingRemindersProps) {
  // Aggregate all study reminders that are pending & active
  const activeReminders: StudyReminder[] = [];
  
  subjects.forEach((subject) => {
    // Only aggregate if the parent subject itself is active
    if (subject.status === 'active') {
      subject.reminders.forEach((r) => {
        if (r.status === 'pending') {
          activeReminders.push(r);
        }
      });
    }
  });

  // Sort chronologically
  const sortedReminders = activeReminders.sort(
    (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
  );

  return (
    <div 
      id="upcoming-reminders-panel"
      className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h3 className="font-sans text-base font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
          <ClipboardList className="h-5 w-5 text-indigo-500" />
          <span>Chronological Study Plan</span>
        </h3>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-600 border border-indigo-100/50">
          {sortedReminders.length} Sessions
        </span>
      </div>

      {sortedReminders.length === 0 ? (
        <div id="reminders-empty-state" className="py-8 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
            <Clock className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            No Upcoming Study Sessions
          </p>
          <p className="mt-1 text-[11px] text-slate-400 max-w-xs mx-auto">
            All caught up! Add a custom study session to any subject card or auto-schedule milestones.
          </p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-100">
          {sortedReminders.map((reminder) => {
            const scheme = COLOR_SCHEMES[reminder.subjectColor] || COLOR_SCHEMES.indigo;
            return (
              <div
                id={`global-reminder-item-${reminder.id}`}
                key={reminder.id}
                className="flex items-start justify-between gap-3 py-3 mt-1.5 first:mt-0 group"
              >
                <div className="flex items-start gap-3 max-w-[70%]">
                  <button
                    id={`global-toggle-${reminder.id}`}
                    type="button"
                    onClick={() => onToggleReminder(reminder.id)}
                    className="mt-1 shrink-0 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <Circle className="h-4.5 w-4.5" />
                  </button>
                  
                  <div>
                    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${scheme.badgeClass}`}>
                      {reminder.subjectName}
                    </span>
                    <p className="mt-1 font-sans text-xs font-bold text-slate-800 leading-snug">
                      {reminder.topic}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                      <Calendar className="h-3 w-3 text-slate-300" />
                      <span>{formatFriendlyDate(reminder.time)}</span>
                    </p>
                  </div>
                </div>

                {/* Relative Countdown Tag */}
                <div className="text-right shrink-0">
                  <span className={`inline-block rounded-md px-2 py-0.5 font-mono text-[9px] font-extrabold ${
                    // Highlight extra urgent in bright amber
                    new Date(reminder.time).getTime() - new Date().getTime() < 3 * 3600 * 1000
                      ? 'bg-rose-50 border border-rose-100 text-rose-600 animate-pulse'
                      : 'bg-slate-50 text-slate-500 border border-slate-100'
                  }`}>
                    {formatRelativeTime(reminder.time)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
