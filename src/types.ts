export interface StudyReminder {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  topic: string;
  time: string; // ISO Datetime string (YYYY-MM-DDTHH:mm)
  status: 'pending' | 'completed';
  notified: boolean;
}

export interface Subject {
  id: string;
  name: string;
  color: string; // HEX or Tailwind color class key (e.g., 'rose', 'indigo', 'emerald')
  examDate: string; // ISO Datetime string
  status: 'active' | 'completed';
  notes?: string;
  reminders: StudyReminder[];
}
