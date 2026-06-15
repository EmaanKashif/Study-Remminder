import React, { useState } from 'react';
import { Subject, StudyReminder } from '../types';
import { COLOR_SCHEMES, formatFriendlyDate, formatRelativeTime, isUrgentExam } from '../utils/helpers';
import { playSuccessSound } from '../utils/audio';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Plus, 
  Calendar, 
  Sparkles, 
  Smile, 
  FileText, 
  AlarmClock,
  ExternalLink,
  Flame,
  UserCheck2,
  Undo2
} from 'lucide-react';

interface SubjectCardProps {
  key?: string;
  subject: Subject;
  onToggleSubjectCompleted: (subjectId: string) => void;
  onDeleteSubject: (subjectId: string) => void;
  onAddReminder: (subjectId: string, topic: string, time: string) => void;
  onToggleReminder: (reminderId: string) => void;
  onDeleteReminder: (reminderId: string) => void;
}

export default function SubjectCard({
  subject,
  onToggleSubjectCompleted,
  onDeleteSubject,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
}: SubjectCardProps) {
  // Inline reminder addition state
  const [showAddForm, setShowAddForm] = useState(false);
  const [topic, setTopic] = useState('');
  const [time, setTime] = useState('');

  const isCompleted = subject.status === 'completed';
  const scheme = isCompleted ? COLOR_SCHEMES.indigo : (COLOR_SCHEMES[subject.color] || COLOR_SCHEMES.indigo);
  const isUrgent = !isCompleted && isUrgentExam(subject.examDate);

  // Stats calculation
  const totalReminders = subject.reminders.length;
  const completedReminders = subject.reminders.filter((r) => r.status === 'completed').length;
  const progressPercent = totalReminders > 0 ? Math.round((completedReminders / totalReminders) * 100) : 0;

  const handleLocalAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !time) return;
    onAddReminder(subject.id, topic.trim(), time);
    setTopic('');
    setTime('');
    setShowAddForm(false);
  };

  return (
    <div 
      id={`subject-card-${subject.id}`}
      className={`relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-300 ${
        isCompleted 
          ? 'border-slate-200 bg-slate-50/75 opacity-90'
          : isUrgent
            ? 'border-rose-300 bg-white ring-2 ring-rose-100/50 shadow-md shadow-rose-50/50'
            : 'border-slate-200/80 bg-white shadow-xs hover:border-slate-300 hover:shadow-md'
      }`}
    >
      {/* Visual Header Strip */}
      <div className={`h-2.5 w-full ${isCompleted ? 'bg-slate-300' : scheme.accentClass}`} />

      {/* Main Content Body */}
      <div className="flex-1 p-5 md:p-6">
        <div className="flex items-start justify-between gap-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                isCompleted 
                  ? 'bg-slate-200 text-slate-600' 
                  : scheme.badgeClass
              }`}>
                {isCompleted ? 'Success Completed' : `Course ID: ${subject.id.slice(0, 4)}`}
              </span>

              {isUrgent && (
                <span className="flex items-center gap-0.5 rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-600 animate-pulse">
                  <Flame className="h-3 w-3" />
                  Exam Urgent!
                </span>
              )}
            </div>

            <h3 className={`mt-2 font-sans text-xl font-extrabold tracking-tight text-slate-900 ${
              isCompleted ? 'line-through text-slate-400' : ''
            }`}>
              {subject.name}
            </h3>

            <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500 font-medium">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Exam: </span>
              <span className={isCompleted ? 'text-slate-400' : isUrgent ? 'font-bold text-rose-600' : 'font-semibold text-slate-700'}>
                {formatFriendlyDate(subject.examDate)}
              </span>
              {!isCompleted && (
                <span className={`ml-1 font-mono text-[10px] font-bold ${isUrgent ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`}>
                  ({formatRelativeTime(subject.examDate)})
                </span>
              )}
            </p>
          </div>

          <button
            id={`delete-subject-btn-${subject.id}`}
            type="button"
            onClick={() => onDeleteSubject(subject.id)}
            title="Delete Course"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-rose-600 transition-colors"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Extra Notes section */}
        {subject.notes && (
          <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-slate-50/50 p-3 border border-slate-100">
            <FileText className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 leading-relaxed italic line-clamp-2">
              {subject.notes}
            </p>
          </div>
        )}

        {/* Dynamic Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <span className="text-slate-400">Milestone Progress</span>
            <span className={isCompleted ? 'text-slate-400' : scheme.textMutedClass}>
              {progressPercent}% ({completedReminders}/{totalReminders} sessions)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div 
              style={{ width: `${progressPercent}%` }}
              className={`h-full rounded-full transition-all duration-500 ${
                isCompleted ? 'bg-slate-400' : scheme.accentClass
              }`}
            />
          </div>
        </div>

        {/* Study reminders checklists title */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <AlarmClock className="h-3.5 w-3.5 text-slate-400" />
              Study Schedule Checklist
            </h4>
            <button
              id={`add-reminder-toggle-${subject.id}`}
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Session</span>
            </button>
          </div>

          {/* New reminder Form */}
          {showAddForm && (
            <form onSubmit={handleLocalAddReminder} className="mt-3 rounded-2xl border border-slate-200/70 p-3 bg-slate-50/50">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">New Study Session</span>
              <div className="mt-2 flex flex-col gap-2">
                <input
                  id={`reminder-topic-input-${subject.id}`}
                  type="text"
                  required
                  placeholder="e.g. Solve Chapter 2 practice questions"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white p-2 text-xs placeholder-slate-400 focus:outline-hidden focus:border-indigo-500"
                />
                <input
                  id={`reminder-time-input-${subject.id}`}
                  type="datetime-local"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700 focus:outline-hidden focus:border-add-indigo-500"
                />
                <div className="flex justify-end gap-2 mt-1">
                  <button
                    id={`cancel-mini-form-btn-${subject.id}`}
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    id={`submit-mini-form-btn-${subject.id}`}
                    type="submit"
                    className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Reminders List */}
          {totalReminders === 0 ? (
            <p className="mt-3.5 text-center text-xs text-slate-400 italic">
              No study reminders mapped. Click "+ Session" above to add focus intervals!
            </p>
          ) : (
            <div className="mt-3.5 space-y-2">
              {subject.reminders.map((reminder) => {
                const rCompleted = reminder.status === 'completed';
                return (
                  <div
                    id={`reminder-row-${reminder.id}`}
                    key={reminder.id}
                    className={`group flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-all ${
                      rCompleted 
                        ? 'border-slate-100 bg-slate-50/50 opacity-70' 
                        : 'border-slate-100 bg-white hover:bg-slate-50/40'
                    }`}
                  >
                    <div className="flex items-start gap-2 max-w-[80%]">
                      <button
                        id={`toggle-reminder-btn-${reminder.id}`}
                        type="button"
                        onClick={() => onToggleReminder(reminder.id)}
                        className="mt-0.5 shrink-0 text-slate-400 hover:text-indigo-600 transition-colors"
                      >
                        {rCompleted ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-indigo-500" />
                        ) : (
                          <Circle className="h-4.5 w-4.5" />
                        )}
                      </button>
                      <div>
                        <p className={`text-xs font-semibold text-slate-800 leading-tight ${
                          rCompleted ? 'line-through text-slate-400' : ''
                        }`}>
                          {reminder.topic}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {formatFriendlyDate(reminder.time)}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      id={`delete-reminder-btn-${reminder.id}`}
                      type="button"
                      onClick={() => onDeleteReminder(reminder.id)}
                      className="opacity-0 group-hover:opacity-100 rounded-md p-1 text-slate-300 hover:bg-slate-100 hover:text-rose-600 transition-all shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Button to Finish Subject & Celebrate */}
      <div className="border-t border-slate-100 bg-slate-50/30 p-4">
        <button
          id={`complete-subject-toggle-${subject.id}`}
          type="button"
          onClick={() => {
            onToggleSubjectCompleted(subject.id);
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all shadow-xs ${
            isCompleted
              ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              : `${scheme.bgSolidClass} cursor-pointer`
          }`}
        >
          {isCompleted ? (
            <>
              <Undo2 className="h-4 w-4" />
              <span>Mark as Active (Reopen Course)</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 animate-pulse text-yellow-300" />
              <span>Complete Subject & Celebrate!</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
