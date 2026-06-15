import React, { useState, useEffect } from 'react';
import { Subject } from '../types';
import { getCountdown, formatFriendlyDate, isUrgentExam, COLOR_SCHEMES } from '../utils/helpers';
import { Calendar, Hourglass, Flame, BookOpen } from 'lucide-react';

interface CountdownTimerProps {
  subjects: Subject[];
}

export default function CountdownTimer({ subjects }: CountdownTimerProps) {
  // Find the nearest active exam
  const activeExams = subjects
    .filter((s) => s.status === 'active')
    .sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());

  const nextSubject = activeExams[0];
  
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    passed: boolean;
  } | null>(null);

  useEffect(() => {
    if (!nextSubject) {
      setTimeLeft(null);
      return;
    }

    const updateTimer = () => {
      setTimeLeft(getCountdown(nextSubject.examDate));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [nextSubject]);

  if (!nextSubject || !timeLeft || timeLeft.passed) {
    return (
      <div 
        id="countdown-empty-state" 
        className="relative overflow-hidden rounded-3xl border border-slate-200/60 bg-white p-8 text-center text-slate-800 shadow-sm"
      >
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-36 w-36 rounded-full bg-slate-100/50" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 h-36 w-36 rounded-full bg-slate-100/30" />
        
        <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-500 ring-4 ring-slate-100">
          <BookOpen className="h-7 w-7" />
        </div>
        <h3 className="relative z-10 mt-5 font-sans text-xl font-semibold tracking-tight text-slate-900">
          No Upcoming Exams Scheduled
        </h3>
        <p className="relative z-10 mt-2 text-sm text-slate-500 max-w-sm mx-auto">
          Your exam schedule is fully clear! Take a deep breath, or add a new subject below to map out your upcoming targets.
        </p>
      </div>
    );
  }

  const isUrgent = isUrgentExam(nextSubject.examDate);
  const colorScheme = COLOR_SCHEMES[nextSubject.color] || COLOR_SCHEMES.indigo;

  return (
    <div 
      id={`countdown-${nextSubject.id}`}
      className={`relative overflow-hidden rounded-3xl border transition-all duration-300 ${
        isUrgent 
          ? 'border-rose-200 bg-linear-to-br from-rose-50/70 via-amber-50/40 to-white shadow-md shadow-rose-100/30' 
          : 'border-slate-200/80 bg-linear-to-br from-slate-50/80 to-white shadow-sm'
      }`}
    >
      {/* Visual glowing aura behind countdown if urgent */}
      {isUrgent && (
        <span className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-rose-200/20 blur-2xl animate-pulse" />
      )}

      <div className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isUrgent 
                  ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse' 
                  : `${colorScheme.badgeClass} border`
              }`}>
                {isUrgent ? (
                  <>
                    <Flame className="h-3 w-3 inline" />
                    Urgent Exam Coming Up!
                  </>
                ) : (
                  <>
                    <Hourglass className="h-3 w-3 inline" />
                    Next Deadline
                  </>
                )}
              </span>
              <span className="text-xs font-mono text-slate-400">
                ID: {nextSubject.id.slice(0, 4)}
              </span>
            </div>
            
            <h2 className="mt-3 font-sans text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              {nextSubject.name}
            </h2>
            
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Exam set for: </span>
              <span className="font-semibold text-slate-700">
                {formatFriendlyDate(nextSubject.examDate)}
              </span>
            </p>
          </div>

          {/* Clock Timer Display */}
          <div className="flex items-center gap-2.5 md:gap-3">
            {[
              { label: 'days', value: timeLeft.days },
              { label: 'hours', value: timeLeft.hours },
              { label: 'mins', value: timeLeft.minutes },
              { label: 'secs', value: timeLeft.seconds },
            ].map((unit, index) => (
              <React.Fragment key={unit.label}>
                <div className="flex flex-col items-center">
                  <div className={`flex h-16 w-16 md:h-18 md:w-18 items-center justify-center rounded-2xl border transition-all ${
                    isUrgent 
                      ? 'border-rose-200 bg-white text-rose-600 shadow-xs' 
                      : 'border-slate-200 bg-white text-slate-800'
                  }`}>
                    <span className="font-sans text-2xl md:text-3xl font-extrabold tracking-tight tabular-nums">
                      {String(unit.value).padStart(2, '0')}
                    </span>
                  </div>
                  <span className="mt-1.5 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                    {unit.label}
                  </span>
                </div>
                {index < 3 && (
                  <span className={`font-sans text-xl md:text-2xl font-bold self-start mt-4 ${
                    isUrgent ? 'text-rose-400' : 'text-slate-300'
                  }`}>
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
