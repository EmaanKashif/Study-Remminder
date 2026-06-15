import React, { useState } from 'react';
import { Subject, StudyReminder } from '../types';
import { COLOR_SCHEMES } from '../utils/helpers';
import { X, Calendar, Layers, Plus, Tag, HelpCircle, CheckSquare } from 'lucide-react';

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (subjectData: Omit<Subject, 'id' | 'reminders'> & { prebuiltTemplates: string[] }) => void;
}

export default function AddSubjectModal({ isOpen, onClose, onAdd }: AddSubjectModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('indigo');
  const [examDate, setExamDate] = useState('');
  const [notes, setNotes] = useState('');
  
  // Quick prebuilt template lists
  const [prebuiltTemplates, setPrebuiltTemplates] = useState<string[]>([
    '2d', // 2 days before the exam
    '1d', // 1 day before the exam
    '6h'  // 6 hours before the exam
  ]);

  if (!isOpen) return null;

  const toggleTemplate = (templateKey: string) => {
    if (prebuiltTemplates.includes(templateKey)) {
      setPrebuiltTemplates(prebuiltTemplates.filter((k) => k !== templateKey));
    } else {
      setPrebuiltTemplates([...prebuiltTemplates, templateKey]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !examDate) return;

    onAdd({
      name: name.trim(),
      color,
      examDate,
      status: 'active',
      notes: notes.trim() || undefined,
      prebuiltTemplates
    });

    // Reset fields
    setName('');
    setColor('indigo');
    setExamDate('');
    setNotes('');
    setPrebuiltTemplates(['2d', '1d', '6h']); // Resets to default Checked
    onClose();
  };

  return (
    <div 
      id="add-subject-modal-overlay" 
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs transition-opacity duration-200"
    >
      <div 
        id="add-subject-modal-container"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl transition-transform duration-300 scale-100"
      >
        {/* Header banner with color coding preview */}
        <div className={`p-6 text-white bg-linear-to-r ${
          color === 'indigo' ? 'from-indigo-600 to-violet-600' :
          color === 'emerald' ? 'from-emerald-600 to-teal-600' :
          color === 'rose' ? 'from-rose-600 to-orange-600' :
          color === 'amber' ? 'from-amber-500 to-yellow-600' :
          color === 'sky' ? 'from-sky-600 to-indigo-500' :
          'from-violet-600 to-pink-600'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider opacity-85">Academic Tracker</span>
              <h3 className="text-xl font-bold tracking-tight mt-0.5">Add New Subject Course</h3>
            </div>
            <button
              id="close-add-modal-btn"
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25 transition-colors"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Subject Name */}
            <div>
              <label htmlFor="subject-name" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Subject Name
              </label>
              <div className="mt-1.5 relative">
                <input
                  id="subject-name"
                  type="text"
                  required
                  placeholder="e.g. Organic Chemistry, Calculus II, World History"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden transition-all duration-200"
                />
              </div>
            </div>

            {/* Exam Date & Time */}
            <div>
              <label htmlFor="exam-date" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Exam Date & Time
              </label>
              <div className="mt-1.5 relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                  <Calendar className="h-4.5 w-4.5" />
                </span>
                <input
                  id="exam-date"
                  type="datetime-local"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-hidden transition-all duration-200"
                />
              </div>
            </div>

            {/* Theme Palette */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Subject Color Palette
              </label>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {Object.values(COLOR_SCHEMES).map((scheme) => (
                  <button
                    id={`color-select-${scheme.key}`}
                    key={scheme.key}
                    type="button"
                    onClick={() => setColor(scheme.key)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border-2 transition-all cursor-pointer ${
                      color === scheme.key
                        ? 'border-slate-800 bg-slate-800 text-white'
                        : `${scheme.badgeClass} border-transparent hover:scale-103`
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${scheme.accentClass}`} />
                    <span>{scheme.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Smart Milestones Templates Checkboxes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Auto-Schedule Study Milestones
              </label>
              <p className="mt-1 text-xs text-slate-400">
                Pre-populate your study map with targeted sessions leading up to the exam.
              </p>
              
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { key: '2d', label: '2 Days Before', sub: 'Conceptual Review' },
                  { key: '1d', label: '1 Day Before', sub: 'Mock Practice' },
                  { key: '6h', label: '6 Hours Before', sub: 'Final Summary' }
                ].map((item) => {
                  const isChecked = prebuiltTemplates.includes(item.key);
                  return (
                    <button
                      id={`template-btn-${item.key}`}
                      key={item.key}
                      type="button"
                      onClick={() => toggleTemplate(item.key)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        isChecked
                          ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          id={`template-check-${item.key}`}
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="font-sans text-xs font-bold">{item.label}</span>
                      </div>
                      <span className="mt-1 text-[10px] text-slate-500 leading-tight">{item.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Extra Notes */}
            <div>
              <label htmlFor="subject-notes" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Syllabus Notes / Focus Topics
              </label>
              <textarea
                id="subject-notes"
                rows={2}
                placeholder="e.g. Focus area: Chapters 3-7, formulas on thermodynamics, and the molecular diagrams."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden transition-all duration-200 resize-none"
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              id="cancel-add-modal-btn"
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              id="submit-add-subject-btn"
              type="submit"
              className="flex-1 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 transition-colors shadow-xs"
            >
              Save Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
