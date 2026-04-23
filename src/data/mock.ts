export type Dog = {
  id: string;
  name: string;
  breed: string;
  ageYears: number;
  weightLbs: number;
  photoEmoji: string;
  notes?: string;
};

export type Program = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
};

export type Enrollment = {
  id: string;
  dogId: string;
  programId: string;
  startDate: string;
  status: 'active' | 'completed' | 'paused';
};

export type Session = {
  id: string;
  enrollmentId: string;
  dogId: string;
  programName: string;
  dateISO: string;
  durationMinutes: number;
  location: string;
  trainer: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
};

export type Invoice = {
  id: string;
  description: string;
  amountCents: number;
  dueDate: string;
  paid: boolean;
};

export const MOCK_DOGS: Dog[] = [
  {
    id: 'd1',
    name: 'Biscuit',
    breed: 'Golden Retriever',
    ageYears: 3,
    weightLbs: 68,
    photoEmoji: '🐕',
    notes: 'Loves tennis balls, scared of skateboards.',
  },
  {
    id: 'd2',
    name: 'Pepper',
    breed: 'Border Collie',
    ageYears: 1,
    weightLbs: 34,
    photoEmoji: '🐶',
    notes: 'High energy, still working on recall.',
  },
];

export const MOCK_PROGRAMS: Program[] = [
  {
    id: 'p1',
    name: 'Basic Obedience',
    description: '6-week foundation course covering sit, stay, come, and leash manners.',
    priceCents: 45000,
  },
  {
    id: 'p2',
    name: 'Puppy Kindergarten',
    description: 'Socialization and early manners for dogs under 6 months.',
    priceCents: 30000,
  },
];

export const MOCK_ENROLLMENTS: Enrollment[] = [
  { id: 'e1', dogId: 'd1', programId: 'p1', startDate: '2026-03-04', status: 'active' },
  { id: 'e2', dogId: 'd2', programId: 'p2', startDate: '2026-04-01', status: 'active' },
];

const today = new Date();
const addDays = (d: Date, n: number) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy.toISOString();
};

export const MOCK_SESSIONS: Session[] = [
  {
    id: 's1',
    enrollmentId: 'e1',
    dogId: 'd1',
    programName: 'Basic Obedience',
    dateISO: addDays(today, 1),
    durationMinutes: 60,
    location: 'Bayside Training Field',
    trainer: 'Jamie R.',
    status: 'scheduled',
    notes: 'Focus on loose-leash walking in distraction.',
  },
  {
    id: 's2',
    enrollmentId: 'e2',
    dogId: 'd2',
    programName: 'Puppy Kindergarten',
    dateISO: addDays(today, 3),
    durationMinutes: 45,
    location: 'Indoor Studio',
    trainer: 'Morgan L.',
    status: 'scheduled',
  },
  {
    id: 's3',
    enrollmentId: 'e1',
    dogId: 'd1',
    programName: 'Basic Obedience',
    dateISO: addDays(today, 7),
    durationMinutes: 60,
    location: 'Bayside Training Field',
    trainer: 'Jamie R.',
    status: 'scheduled',
  },
  {
    id: 's4',
    enrollmentId: 'e1',
    dogId: 'd1',
    programName: 'Basic Obedience',
    dateISO: addDays(today, -4),
    durationMinutes: 60,
    location: 'Bayside Training Field',
    trainer: 'Jamie R.',
    status: 'completed',
    notes: 'Great progress on sit-stay. Keep rewarding calm greetings.',
  },
];

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 'i1',
    description: 'Basic Obedience — Month 1',
    amountCents: 22500,
    dueDate: addDays(today, 5).slice(0, 10),
    paid: false,
  },
  {
    id: 'i2',
    description: 'Puppy Kindergarten — Intake',
    amountCents: 15000,
    dueDate: addDays(today, -10).slice(0, 10),
    paid: true,
  },
];

export function formatCurrency(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
