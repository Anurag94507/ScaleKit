export type Program = {
  id: string;
  name: string;
  level: 'Undergraduate' | 'Postgraduate' | 'Doctoral';
  department: string;
  duration: string;
  fee: number;
  seats: number;
  desc: string;
  highlight: string;
};

export type Attendance = { subject: string; attended: number; held: number };

export type Result = { subject: string; credits: number; score: number; grade: string };

export type FeeRecord = { label: string; amount: number; due: string; status: 'Paid' | 'Due' };

export type Student = {
  id: string;
  applicationId?: string;
  name: string;
  email: string;
  programId: string;
  semester: number;
  attendance: Attendance[];
  results: Result[];
  fees: FeeRecord[];
  hostel: string;
  library: { title: string; due: string; status: 'Issued' | 'Returned' }[];
};

export type Application = {
  id: string;
  name: string;
  email: string;
  phone: string;
  board: string;
  score: string;
  programId: string;
  statement: string;
  status: 'Submitted' | 'Under review' | 'Admitted' | 'Waitlisted';
  created: string;
  studentId?: string;
};

export type FacultyMember = {
  id: string;
  name: string;
  role: string;
  department: string;
  subjects: string[];
};

export type UniversityAudit = { id: string; at: string; action: string; detail: string };

export const departments = [
  'Computer Science & Engineering',
  'Design & Media',
  'Business & Economics',
  'Life Sciences',
  'Architecture',
  'Humanities'
];

export const programs: Program[] = [
  {
    id: 'btech-cs',
    name: 'B.Tech Computer Science',
    level: 'Undergraduate',
    department: 'Computer Science & Engineering',
    duration: '4 years · 8 semesters',
    fee: 240000,
    seats: 120,
    desc: 'Systems, artificial intelligence and product engineering, taught through studio projects and a paid internship semester.',
    highlight: 'AI and systems studio'
  },
  {
    id: 'bdes',
    name: 'B.Des Interaction Design',
    level: 'Undergraduate',
    department: 'Design & Media',
    duration: '4 years · 8 semesters',
    fee: 210000,
    seats: 60,
    desc: 'Interface design, research and physical computing for students who want to shape how people use technology.',
    highlight: 'Studio-led critique'
  },
  {
    id: 'bba',
    name: 'BBA Business Analytics',
    level: 'Undergraduate',
    department: 'Business & Economics',
    duration: '3 years · 6 semesters',
    fee: 185000,
    seats: 90,
    desc: 'Finance, strategy and data decision-making with a live consulting project in the final year.',
    highlight: 'Live consulting project'
  },
  {
    id: 'msc-ds',
    name: 'M.Sc Data Science',
    level: 'Postgraduate',
    department: 'Computer Science & Engineering',
    duration: '2 years · 4 semesters',
    fee: 260000,
    seats: 45,
    desc: 'Statistics, machine learning and responsible deployment, with an industry thesis in the final semester.',
    highlight: 'Industry thesis'
  },
  {
    id: 'march',
    name: 'M.Arch Sustainable Cities',
    level: 'Postgraduate',
    department: 'Architecture',
    duration: '2 years · 4 semesters',
    fee: 225000,
    seats: 30,
    desc: 'Climate-responsive design, urban ecology and material research in a city-facing studio.',
    highlight: 'City-facing studio'
  },
  {
    id: 'phd',
    name: 'Ph.D Research',
    level: 'Doctoral',
    department: 'Life Sciences',
    duration: '3–5 years',
    fee: 120000,
    seats: 20,
    desc: 'Funded research across biotechnology, public health and environmental science.',
    highlight: 'Funded research'
  }
];

export const faculty: FacultyMember[] = [
  { id: 'f1', name: 'Dr. Aparna Menon', role: 'Professor & Dean, Research', department: 'Computer Science & Engineering', subjects: ['Data Structures', 'Machine Learning'] },
  { id: 'f2', name: 'Kabir Sood', role: 'Associate Professor', department: 'Design & Media', subjects: ['Interaction Design', 'Design Research'] },
  { id: 'f3', name: 'Dr. Leila Haddad', role: 'Professor, Economics', department: 'Business & Economics', subjects: ['Microeconomics', 'Business Analytics'] },
  { id: 'f4', name: 'Rohan Bhatt', role: 'Assistant Professor', department: 'Architecture', subjects: ['Urban Ecology', 'Studio II'] }
];

export const seedStudents: Student[] = [
  {
    id: 'AVS-2041',
    name: 'Ishita Rao',
    email: 'ishita.rao@demo.aurevia.example',
    programId: 'btech-cs',
    semester: 5,
    attendance: [
      { subject: 'Data Structures', attended: 31, held: 36 },
      { subject: 'Machine Learning', attended: 22, held: 30 },
      { subject: 'Operating Systems', attended: 27, held: 30 },
      { subject: 'Design Research', attended: 18, held: 24 }
    ],
    results: [
      { subject: 'Data Structures', credits: 4, score: 86, grade: 'A' },
      { subject: 'Machine Learning', credits: 4, score: 74, grade: 'B+' },
      { subject: 'Operating Systems', credits: 3, score: 91, grade: 'A+' },
      { subject: 'Design Research', credits: 2, score: 80, grade: 'A' }
    ],
    fees: [
      { label: 'Semester 5 tuition', amount: 120000, due: '15 Jan 2027', status: 'Due' },
      { label: 'Hostel — Block C', amount: 42000, due: '15 Jan 2027', status: 'Due' },
      { label: 'Semester 4 tuition', amount: 120000, due: '15 Jul 2026', status: 'Paid' }
    ],
    hostel: 'Block C · Room 214 · North Campus',
    library: [
      { title: 'Designing Data-Intensive Applications', due: '12 Jan 2027', status: 'Issued' },
      { title: 'Pattern Recognition and Machine Learning', due: '28 Dec 2026', status: 'Issued' }
    ]
  },
  {
    id: 'AVS-1988',
    name: 'Arjun Deshmukh',
    email: 'arjun.deshmukh@demo.aurevia.example',
    programId: 'bdes',
    semester: 3,
    attendance: [
      { subject: 'Interaction Design', attended: 28, held: 30 },
      { subject: 'Design Research', attended: 21, held: 24 }
    ],
    results: [
      { subject: 'Interaction Design', credits: 4, score: 88, grade: 'A' },
      { subject: 'Design Research', credits: 3, score: 79, grade: 'B+' }
    ],
    fees: [{ label: 'Semester 3 tuition', amount: 105000, due: '15 Jan 2027', status: 'Due' }],
    hostel: 'Block A · Room 108 · South Campus',
    library: [{ title: 'The Design of Everyday Things', due: '10 Jan 2027', status: 'Issued' }]
  }
];

export const seedApplications: Application[] = [
  {
    id: 'AV-2027-1042',
    name: 'Sara Khan',
    email: 'sara.khan@demo.example',
    phone: '+91 90000 00001',
    board: 'CBSE',
    score: '92.4%',
    programId: 'btech-cs',
    statement: 'I want to build accessible tools for public health.',
    status: 'Under review',
    created: '18 Dec 2026'
  },
  {
    id: 'AV-2027-1043',
    name: 'Dev Patel',
    email: 'dev.patel@demo.example',
    phone: '+91 90000 00002',
    board: 'IB',
    score: '38/45',
    programId: 'bdes',
    statement: 'I design small games and want a studio education.',
    status: 'Submitted',
    created: '20 Dec 2026'
  }
];

export const timetable = [
  { day: 'Mon', slots: ['Data Structures · 09:00', 'Machine Learning · 11:00', 'Studio · 14:00'] },
  { day: 'Tue', slots: ['Operating Systems · 09:00', 'Design Research · 12:00', 'Library · 15:00'] },
  { day: 'Wed', slots: ['Data Structures · 09:00', 'Machine Learning lab · 11:00', 'Mentor hour · 15:00'] },
  { day: 'Thu', slots: ['Operating Systems · 10:00', 'Studio review · 14:00'] },
  { day: 'Fri', slots: ['Data Structures · 09:00', 'Seminar · 12:00', 'Sports · 16:00'] }
];

export const notices = [
  { title: 'Semester 5 fee window opens on 2 January', tag: 'Fees', date: '22 Dec 2026' },
  { title: 'Aurevia Design Week — 12 to 16 January', tag: 'Events', date: '20 Dec 2026' },
  { title: 'Library extends hours during examinations', tag: 'Library', date: '18 Dec 2026' }
];

export const placements = [
  { company: 'Northwind Systems', role: 'Software engineering intern', package: '₹45,000 / month', eligible: 'B.Tech CS · Semester 6+' },
  { company: 'Studio Mira', role: 'Product design intern', package: '₹32,000 / month', eligible: 'B.Des · Semester 6+' },
  { company: 'Ledger & Co', role: 'Analyst programme', package: '₹8.4 LPA', eligible: 'BBA · Final year' }
];

export function gradeFor(score: number) {
  if (score >= 90) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 65) return 'B';
  if (score >= 50) return 'C';
  return 'F';
}

export function programName(id: string) {
  return programs.find((program) => program.id === id)?.name ?? 'Programme not found';
}

export function attendancePercent(records: Attendance[]) {
  const attended = records.reduce((sum, item) => sum + item.attended, 0);
  const held = records.reduce((sum, item) => sum + item.held, 0);
  return held === 0 ? 0 : Math.round((attended / held) * 100);
}
