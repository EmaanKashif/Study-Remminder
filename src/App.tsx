import React, { useState, useEffect } from 'react';
import { Subject, StudyReminder } from './types';
import { getRandomQuote, formatFriendlyDate, COLOR_SCHEMES } from './utils/helpers';
import { playSuccessSound } from './utils/audio';
import CountdownTimer from './components/CountdownTimer';
import UpcomingReminders from './components/UpcomingReminders';
import SubjectCard from './components/SubjectCard';
import AddSubjectModal from './components/AddSubjectModal';
import OnScreenAlert from './components/OnScreenAlert';
import confetti from 'canvas-confetti';
import { 
  GraduationCap, 
  Plus, 
  Sparkles, 
  BookOpen, 
  AlarmClock, 
  Trash2, 
  Volume2, 
  BellRing,
  Award,
  BookMarked,
  Share2,
  Download,
  Upload,
  Check,
  FileJson
} from 'lucide-react';

function utf8_to_b64(str: string): string {
  return window.btoa(unescape(encodeURIComponent(str)));
}

function b64_to_utf8(str: string): string {
  return decodeURIComponent(escape(window.atob(str)));
}

// Help helper to construct standard relative time based on current time
function getRelativeISOString(daysOffset: number, hoursOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(d.getHours() + hoursOffset);
  d.setMinutes(0);
  d.setSeconds(0);
  
  // Format to local ISO datetime without timezone info: YYYY-MM-DDTHH:mm
  const pad = (num: number) => String(num).padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const date = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  
  return `${year}-${month}-${date}T${hours}:${minutes}`;
}

const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'demo-calculus',
    name: 'Advanced Calculus III',
    color: 'indigo',
    examDate: getRelativeISOString(3, 2), // Exam in 3 days, 2 hours
    status: 'active',
    notes: 'Covers green theorem, line integrals, Stokes theorem and triple coordinate systems. Hard syllabus!',
    reminders: [
      {
        id: 'c-rem1',
        subjectId: 'demo-calculus',
        subjectName: 'Advanced Calculus III',
        subjectColor: 'indigo',
        topic: 'Review Green\'s Theorem proofs and vector fields',
        time: getRelativeISOString(1, 0), // Study on day 1
        status: 'pending',
        notified: false,
      },
      {
        id: 'c-rem2',
        subjectId: 'demo-calculus',
        subjectName: 'Advanced Calculus III',
        subjectColor: 'indigo',
        topic: 'Practice mock exam set A & double check polar limits',
        time: getRelativeISOString(2, 4), // Study on day 2
        status: 'pending',
        notified: false,
      }
    ]
  },
  {
    id: 'demo-history',
    name: 'Modern World History & Trade',
    color: 'amber',
    examDate: getRelativeISOString(1.5, 0), // Exam in 1.5 days (Urgent!)
    status: 'active',
    notes: 'Focus chapters: Industrial Revolution, Globalization eras, Cold War diplomatic blockades.',
    reminders: [
      {
        id: 'h-rem1',
        subjectId: 'demo-history',
        subjectName: 'Modern World History & Trade',
        subjectColor: 'amber',
        topic: 'Synthesize globalization timelines and essays',
        time: getRelativeISOString(0, 1), // Study in 1 hour
        status: 'pending',
        notified: false,
      }
    ]
  },
  {
    id: 'demo-python',
    name: 'Neural AI & Python Agents',
    color: 'emerald',
    examDate: getRelativeISOString(6, 0),
    status: 'completed', // Already completed to showcase UI
    notes: 'Intro to Gemini API, RAG, tool calling structure, and agentic workflows in node-applets.',
    reminders: [
      {
        id: 'p-rem1',
        subjectId: 'demo-python',
        subjectName: 'Neural AI & Python Agents',
        subjectColor: 'emerald',
        topic: 'Read SDK docs for system instructions',
        time: getRelativeISOString(-1, 0),
        status: 'completed',
        notified: true,
      }
    ]
  }
];

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [activeAlert, setActiveAlert] = useState<StudyReminder | null>(null);
  const [motivationQuote, setMotivationQuote] = useState('');
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Loaded saved state on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedData = urlParams.get('share');
    if (sharedData) {
      try {
        const decoded = JSON.parse(b64_to_utf8(sharedData));
        if (Array.isArray(decoded)) {
          setSubjects(decoded);
          localStorage.setItem('study_reminder_subjects', JSON.stringify(decoded));
          setShareToast("Successfully loaded shared study schedule! 🎉");
          // Clear query param so reload doesn't keep overriding if they make changes
          window.history.replaceState({}, document.title, window.location.pathname);
          setTimeout(() => {
            triggerCelebration();
          }, 800);
          setMotivationQuote(getRandomQuote());
          return;
        }
      } catch (e) {
        console.error("Error decoding shared subjects dataset", e);
      }
    }

    const saved = localStorage.getItem('study_reminder_subjects');
    if (saved) {
      try {
        setSubjects(JSON.parse(saved));
      } catch (e) {
        console.error("Error reading study subjects state", e);
        setSubjects(DEFAULT_SUBJECTS);
      }
    } else {
      setSubjects(DEFAULT_SUBJECTS);
    }
    setMotivationQuote(getRandomQuote());
  }, []);

  // Update localStorage when subjects change
  const saveSubjects = (updated: Subject[]) => {
    setSubjects(updated);
    localStorage.setItem('study_reminder_subjects', JSON.stringify(updated));
  };

  // Check for active alerts (runs background check)
  useEffect(() => {
    const checkAlerts = () => {
      const now = new Date().getTime();
      let alertToTrigger: StudyReminder | null = null;

      for (const sub of subjects) {
        if (sub.status === 'active') {
          for (const rem of sub.reminders) {
            if (rem.status === 'pending' && !rem.notified) {
              const remTime = new Date(rem.time).getTime();
              // Trigger reminder if time has arrived or passed
              if (remTime <= now) {
                alertToTrigger = rem;
                break;
              }
            }
          }
        }
        if (alertToTrigger) break;
      }

      if (alertToTrigger) {
        // Mark as notified in memory/storage so it doesn't double-fire
        const updated = subjects.map((sub) => {
          if (sub.id === alertToTrigger!.subjectId) {
            return {
              ...sub,
              reminders: sub.reminders.map((r) => 
                r.id === alertToTrigger!.id ? { ...r, notified: true } : r
              )
            };
          }
          return sub;
        });
        
        saveSubjects(updated);
        setActiveAlert(alertToTrigger);
      }
    };

    // Keep active polling for reminder times
    const interval = setInterval(checkAlerts, 4000);
    return () => clearInterval(interval);
  }, [subjects]);

  const triggerCelebration = () => {
    playSuccessSound();
    
    // Burst 1
    confetti({
      particleCount: 150,
      spread: 75,
      origin: { y: 0.6 }
    });

    // Secondary fireworks effect
    let duration = 3.5 * 1000;
    let end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  /**
   * Add a new subject course
   */
  const handleAddSubject = (subjectData: Omit<Subject, 'id' | 'reminders'> & { prebuiltTemplates: string[] }) => {
    const newSubjectId = 'sub-' + Date.now();
    const newReminders: StudyReminder[] = [];

    // Helper to generate ISO relative times based off the exam Date
    const examTime = new Date(subjectData.examDate);
    
    subjectData.prebuiltTemplates.forEach((t) => {
      const remDate = new Date(examTime.getTime());
      let topic = '';
      
      if (t === '2d') {
        remDate.setDate(remDate.getDate() - 2);
        topic = `Break down chapters and notes for ${subjectData.name}`;
      } else if (t === '1d') {
        remDate.setDate(remDate.getDate() - 1);
        topic = `Review practice questions and syllabus outline for ${subjectData.name}`;
      } else if (t === '6h') {
        remDate.setHours(remDate.getHours() - 6);
        topic = `Final checklist revision for ${subjectData.name}`;
      }

      // Safeguard: Only add reminder if it resides in the future
      if (remDate.getTime() > Date.now()) {
        const pad = (num: number) => String(num).padStart(2, '0');
        const formattedTime = `${remDate.getFullYear()}-${pad(remDate.getMonth() + 1)}-${pad(remDate.getDate())}T${pad(remDate.getHours())}:${pad(remDate.getMinutes())}`;
        
        newReminders.push({
          id: `rem-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          subjectId: newSubjectId,
          subjectName: subjectData.name,
          subjectColor: subjectData.color,
          topic,
          time: formattedTime,
          status: 'pending',
          notified: false
        });
      }
    });

    const newSubject: Subject = {
      id: newSubjectId,
      name: subjectData.name,
      color: subjectData.color,
      examDate: subjectData.examDate,
      status: 'active',
      notes: subjectData.notes,
      reminders: newReminders
    };

    saveSubjects([...subjects, newSubject]);
  };

  /**
   * Delete an entire course/subject
   */
  const handleDeleteSubject = (subjectId: string) => {
    const updated = subjects.filter((s) => s.id !== subjectId);
    saveSubjects(updated);
  };

  /**
   * Toggle completed status of an entire Subject
   */
  const handleToggleSubjectCompleted = (subjectId: string) => {
    const updated = subjects.map((sub) => {
      if (sub.id === subjectId) {
        const nextStatus = sub.status === 'completed' ? 'active' : 'completed';
        
        if (nextStatus === 'completed') {
          // Trigger glorious full-screen celebration
          setTimeout(() => triggerCelebration(), 100);
          
          // Micro milestone: mark all subreminders completed too
          return {
            ...sub,
            status: 'completed' as const,
            reminders: sub.reminders.map((r) => ({ ...r, status: 'completed' as const }))
          };
        } else {
          return {
            ...sub,
            status: 'active' as const
          };
        }
      }
      return sub;
    });

    saveSubjects(updated);
  };

  /**
   * Add manual Study Reminder to specific Subject
   */
  const handleAddReminder = (subjectId: string, topic: string, time: string) => {
    const updated = subjects.map((sub) => {
      if (sub.id === subjectId) {
        const newRem: StudyReminder = {
          id: `rem-u-${Date.now()}`,
          subjectId,
          subjectName: sub.name,
          subjectColor: sub.color,
          topic,
          time,
          status: 'pending',
          notified: false
        };
        return {
          ...sub,
          reminders: [...sub.reminders, newRem]
        };
      }
      return sub;
    });

    saveSubjects(updated);
  };

  /**
   * Toggle individual reminder status
   */
  const handleToggleReminder = (reminderId: string) => {
    let playedSound = false;
    const updated = subjects.map((sub) => {
      const reminderToToggle = sub.reminders.find(r => r.id === reminderId);
      if (reminderToToggle) {
        if (reminderToToggle.status === 'pending') {
          playedSound = true;
        }
        return {
          ...sub,
          reminders: sub.reminders.map((r) => 
            r.id === reminderId 
              ? { ...r, status: r.status === 'completed' ? 'pending' : 'completed' } 
              : r
          )
        };
      }
      return sub;
    });

    if (playedSound) {
      playSuccessSound();
    }
    saveSubjects(updated);
  };

  /**
   * Delete specific reminder
   */
  const handleDeleteReminder = (reminderId: string) => {
    const updated = subjects.map((sub) => ({
      ...sub,
      reminders: sub.reminders.filter((r) => r.id !== reminderId)
    }));
    saveSubjects(updated);
  };

  // Alert Interventions
  const handleDismissAlert = (reminderId: string) => {
    setActiveAlert(null);
  };

  const handleSnoozeAlert = (reminderId: string) => {
    // Postpone reminder by 5 minutes
    const snoozeTime = new Date(Date.now() + 5 * 60 * 1000);
    const pad = (num: number) => String(num).padStart(2, '0');
    const resetISO = `${snoozeTime.getFullYear()}-${pad(snoozeTime.getMonth() + 1)}-${pad(snoozeTime.getDate())}T${pad(snoozeTime.getHours())}:${pad(snoozeTime.getMinutes())}`;

    const updated = subjects.map((sub) => ({
      ...sub,
      reminders: sub.reminders.map((r) => {
        if (r.id === reminderId) {
          return {
            ...r,
            time: resetISO,
            notified: false,
            status: 'pending' as const
          };
        }
        return r;
      })
    }));

    saveSubjects(updated);
    setActiveAlert(null);
  };

  const handleCompleteAlert = (reminderId: string) => {
    handleToggleReminder(reminderId);
    setActiveAlert(null);
  };

  const resetDemos = () => {
    saveSubjects(DEFAULT_SUBJECTS);
    setMotivationQuote(getRandomQuote());
    triggerCelebration();
  };

  const generateShareLink = () => {
    try {
      const dataStr = utf8_to_b64(JSON.stringify(subjects));
      const shareUrl = `${window.location.origin}${window.location.pathname}?share=${dataStr}`;
      
      // Copy to clipboard safely
      navigator.clipboard.writeText(shareUrl).then(() => {
        setShareToast("Shareable link copied to clipboard! Share it with friends. 📋");
        setTimeout(() => setShareToast(null), 5000);
      }).catch((err) => {
        console.error("Clipboard copy failed", err);
        // Fallback display
        setShareToast(`Link: ${shareUrl}`);
      });
    } catch (e) {
      console.error(e);
      setShareToast("Could not generate share link.");
      setTimeout(() => setShareToast(null), 3000);
    }
  };

  const downloadBackupJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(subjects, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `study_schedule_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setShareToast("Successfully downloaded study plan to your computer! 💾");
      setTimeout(() => setShareToast(null), 4000);
    } catch (e) {
      console.error(e);
      setShareToast("Export failed.");
    }
  };

  const handleImportBackupJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            saveSubjects(parsed);
            triggerCelebration();
            setShareToast("Study plan restored successfully! 🎓");
            setTimeout(() => setShareToast(null), 4000);
          } else {
            setShareToast("Invalid backup file format structure.");
            setTimeout(() => setShareToast(null), 3500);
          }
        } catch (err) {
          console.error("Error reading JSON backup document", err);
          setShareToast("Failed to parse file.");
          setTimeout(() => setShareToast(null), 3500);
        }
      };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900">
      {/* Toast notifications */}
      {shareToast && (
        <div id="share-toast-notification" className="fixed top-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-xl animate-in fade-in slide-in-from-top-6 duration-300 max-w-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-slate-900">Study Plan Hub</p>
            <p className="mt-0.5 text-xs text-slate-600 break-words leading-tight">
              {shareToast}
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => setShareToast(null)} 
            className="text-xs font-bold text-slate-400 hover:text-slate-600 px-1 py-0.5 rounded-sm"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Ambient Highlight Banner */}
      <span className="absolute top-0 inset-x-0 h-1.5 bg-linear-to-r from-indigo-500 via-rose-500 to-amber-500" />

      {/* Primary Container layout */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Navigation/App Header Row */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-8 border-b border-slate-200/60">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-100 ring-4 ring-indigo-50">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-sans text-2xl font-extrabold tracking-tight text-slate-900">
                  Study Reminder
                </h1>
                <span className="rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
                  v1.2 PRO
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Keep track of exam timelines, study reminders, and celebrate course certifications.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="reset-demo-btn"
              type="button"
              onClick={resetDemos}
              title="Reset with pre-populated academic courses"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-xs hover:bg-slate-50"
            >
              <Award className="h-4 w-4 text-amber-500" />
              <span>Load Mock Subjects</span>
            </button>

            <button
              id="header-add-subject-btn"
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-slate-900/10 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Subject</span>
            </button>
          </div>
        </header>

        {/* Dynamic Interactive Alert intervention if study time starts */}
        <OnScreenAlert
          alert={activeAlert}
          onDismiss={handleDismissAlert}
          onSnooze={handleSnoozeAlert}
          onComplete={handleCompleteAlert}
        />

        {/* Motivational Quote ribbon */}
        {motivationQuote && (
          <div id="motivation-ribbon" className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-50/70 to-white px-5 py-3.5 text-xs text-slate-600">
            <div className="flex items-start sm:items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5 sm:mt-0" />
              <p className="italic leading-relaxed">
                "{motivationQuote}"
              </p>
            </div>
            <button
              id="refresh-quote-btn"
              type="button"
              onClick={() => setMotivationQuote(getRandomQuote())}
              className="font-bold text-indigo-600 hover:text-indigo-800 shrink-0 self-end sm:self-center"
            >
              Next Quote
            </button>
          </div>
        )}

        {/* Two-Column Grid: Left is main workspace, Right is Sidebar upcoming planner */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Main column (2/3 width) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Countdown timer for the immediate target */}
            <section id="countdown-banner-section">
              <CountdownTimer subjects={subjects} />
            </section>

            {/* Courses section */}
            <section id="active-subjects-section">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-sans text-base font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
                  <BookMarked className="h-5 w-5 text-slate-500" />
                  <span>My Academic Courses & syllabus ({subjects.length})</span>
                </h3>
                <span className="text-xs text-slate-400 font-medium font-mono">
                  Click Course Completion to trigger Fireworks 🎉
                </span>
              </div>

              {subjects.length === 0 ? (
                <div 
                  id="courses-empty-state"
                  className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-4 ring-indigo-50">
                    <BookOpen className="h-7 w-7" />
                  </div>
                  <h4 className="mt-5 font-sans text-lg font-bold text-slate-950">No Courses Logged Yet</h4>
                  <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                    Map your exams and schedule study countdowns to supercharge your grades or load our mock demos to test!
                  </p>
                  <button
                    id="empty-state-add-btn"
                    type="button"
                    onClick={() => setIsAddOpen(true)}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Your First Course</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {subjects.map((sub) => (
                    <SubjectCard
                      key={sub.id}
                      subject={sub}
                      onToggleSubjectCompleted={handleToggleSubjectCompleted}
                      onDeleteSubject={handleDeleteSubject}
                      onAddReminder={handleAddReminder}
                      onToggleReminder={handleToggleReminder}
                      onDeleteReminder={handleDeleteReminder}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

           {/* Right Sidebar Checklist chronologically sorted */}
          <div className="space-y-6">
            <section id="upcoming-reminders-sidebar">
              <UpcomingReminders 
                subjects={subjects} 
                onToggleReminder={handleToggleReminder} 
              />
            </section>

            {/* Share & Backup Plan Hub */}
            <div id="share-backup-hub-card" className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs">
              <h4 className="font-sans text-xs font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Share2 className="h-3.5 w-3.5 text-indigo-500" />
                <span>Save, Share & Export Plan</span>
              </h4>
              <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                Want to save or send this study checklist to another device or a study group? Share your custom schedule instantly.
              </p>

              <div className="mt-5 space-y-3">
                {/* Generate share Link button */}
                <button
                  id="generate-share-link-btn"
                  type="button"
                  onClick={generateShareLink}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-2.5 px-4 text-xs tracking-wide transition-all cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Copy Shareable URL Link</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  {/* Download Backup Button */}
                  <button
                    id="download-backup-json-btn"
                    type="button"
                    onClick={downloadBackupJSON}
                    title="Download active course data to your computer as .json file"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-755 font-bold py-2 px-3 text-xs transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" />
                    <span>Save to PC</span>
                  </button>

                  {/* Restore Upload Button */}
                  <label
                    id="restore-backup-label"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-755 font-bold py-2 px-3 text-xs transition-all cursor-pointer text-center relative"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-500" />
                    <span>Upload .json</span>
                    <input
                      id="import-backup-file-input"
                      type="file"
                      accept=".json"
                      onChange={handleImportBackupJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Productivity guidelines panel */}
            <div id="productivity-box" className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-xs">
              <h4 className="font-sans text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <BellRing className="h-3.5 w-3.5" />
                <span>On-Screen alarm instruction</span>
              </h4>
              <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                The built-in scheduler runs continuously. Once study times arrive, a high-priority academic chime intervention will pop up right over your dashboard so you never miss focus sessions!
              </p>
              <div className="mt-4 flex items-center gap-2.5 rounded-lg bg-indigo-50/50 p-3 border border-indigo-100/50">
                <Volume2 className="h-4.5 w-4.5 text-indigo-600 shrink-0" />
                <span className="text-[11px] text-indigo-900 font-semibold leading-tight">
                  Ensure your system volume is unmuted to hear the chime waveforms!
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Modal form to add a fresh course */}
        <AddSubjectModal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          onAdd={handleAddSubject}
        />

        {/* Elegant Footer of application workspace */}
        <footer className="mt-16 border-t border-slate-200/60 pt-6 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Study Reminder Web App. Designed to maximize grades, concentration, and milestone focus.</p>
        </footer>

      </div>
    </div>
  );
}
