'use client';

import React, { useMemo, useState } from 'react';
import {
  Application,
  Attendance,
  Student,
  UniversityAudit,
  attendancePercent,
  faculty,
  gradeFor,
  notices,
  placements,
  programName,
  programs,
  timetable
} from './data';

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

type StudentProps = {
  students: Student[];
  selectedId: string;
  onSelect: (id: string) => void;
  onPayFee: (studentId: string, index: number) => void;
};

type StudentTab = 'overview' | 'attendance' | 'results' | 'fees' | 'life' | 'assistant';

export function StudentPortal({ students, selectedId, onSelect, onPayFee }: StudentProps) {
  const [tab, setTab] = useState<StudentTab>('overview');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const student = students.find((item) => item.id === selectedId) ?? students[0];
  const percent = attendancePercent(student.attendance);
  const due = student.fees.filter((fee) => fee.status === 'Due').reduce((sum, fee) => sum + fee.amount, 0);

  function ask(event: React.FormEvent) {
    event.preventDefault();
    const value = question.toLowerCase();
    if (!value.trim()) return;
    if (/attendance|attend|risk/.test(value)) {
      const lowest = [...student.attendance].sort((a, b) => a.attended / a.held - b.attended / b.held)[0];
      setAnswer(
        `Your overall attendance is ${percent}%. ${percent < 75 ? 'This is below the 75% demo threshold, so it is flagged at risk.' : 'This is above the 75% demo threshold.'} Your lowest subject is ${lowest?.subject ?? 'not recorded'} at ${lowest ? (lowest.held?Math.round((lowest.attended / lowest.held) * 100):0) : 0}%.`
      );
      return;
    }
    if (/fee|pay|due|money/.test(value)) {
      setAnswer(due === 0 ? 'You have no fees due in this demo record.' : `You have ₹${due.toLocaleString('en-IN')} due: ${student.fees.filter((fee) => fee.status === 'Due').map((fee) => `${fee.label} (${fee.due})`).join(', ')}.`);
      return;
    }
    if (/result|grade|mark|score/.test(value)) {
      const best = [...student.results].sort((a, b) => b.score - a.score)[0];
      setAnswer(`You have ${student.results.length} recorded results. ${best?`Best result: ${best.subject} at ${best.score} (${best.grade}).`:'No results have been entered yet.'} The student portal updates when faculty save marks.`);
      return;
    }
    if (/library|book|hostel|room/.test(value)) {
      setAnswer(`Hostel: ${student.hostel}. Library: ${student.library.map((book) => `${book.title} (due ${book.due})`).join('; ')}.`);
      return;
    }
    if (/placement|job|intern/.test(value)) {
      setAnswer(`You are eligible to view ${placements.length} demo opportunities. The placement cell lists eligibility by programme and semester.`);
      return;
    }
    if (/timetable|class|schedule/.test(value)) {
      setAnswer(`Your week has ${timetable.reduce((sum, day) => sum + day.slots.length, 0)} scheduled sessions. Monday starts with ${timetable[0].slots[0]}.`);
      return;
    }
    setAnswer('I can answer questions about your attendance, results, fees, timetable, library, hostel and placements using this demo record only.');
  }

  return (
    <div className="av-portal av-portal--ivory">
      <div className="av-shell">
        <div className="av-portal-head">
          <div>
            <p className="av-eyebrow av-eyebrow--dark">Student portal</p>
            <h1>Good morning, <em>{student.name.split(' ')[0]}.</em></h1>
          </div>
          <label className="av-select">
            <span>Viewing student</span>
            <select value={student.id} onChange={(event) => onSelect(event.target.value)}>
              {students.map((item) => (
                <option key={item.id} value={item.id}>{item.name} · {item.id}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="av-portal-tabs" role="tablist" aria-label="Student portal sections">
          {([
            ['overview', 'Overview'],
            ['attendance', 'Attendance'],
            ['results', 'Results'],
            ['fees', 'Fees'],
            ['life', 'Library & hostel'],
            ['assistant', 'Campus assistant']
          ] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'overview' ? (
          <div className="av-dash-grid">
            <div className="av-dash-main">
              <div className="av-kpis">
                <article><span>Attendance</span><strong>{percent}%</strong><small className={percent < 75 ? 'is-warn' : ''}>{percent < 75 ? 'Below the 75% demo threshold' : 'Above threshold'}</small></article>
                <article><span>Semester</span><strong>{student.semester}</strong><small>{programName(student.programId)}</small></article>
                <article><span>Fees due</span><strong>₹{due.toLocaleString('en-IN')}</strong><small>{student.fees.filter((fee) => fee.status === 'Due').length} pending items</small></article>
                <article><span>Results</span><strong>{student.results.length}</strong><small>Saved by faculty</small></article>
              </div>

              <section className="av-card">
                <div className="av-card-head"><h3>This week</h3><span>Demo timetable</span></div>
                <div className="av-timetable">
                  {timetable.map((day) => (
                    <div key={day.day}>
                      <strong>{day.day}</strong>
                      {day.slots.map((slot) => <span key={slot}>{slot}</span>)}
                    </div>
                  ))}
                </div>
              </section>

              <section className="av-card">
                <div className="av-card-head"><h3>Notices</h3><span>{notices.length} new</span></div>
                <ul className="av-notice-list">
                  {notices.map((notice) => (
                    <li key={notice.title}><span>{notice.tag}</span>{notice.title}<small>{notice.date}</small></li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="av-dash-side">
              <div className="av-idcard">
                <div className="av-idcard-top">
                  <span className="av-crest" aria-hidden="true">A</span>
                  <span>AUREVIA UNIVERSITY<small>Student identification</small></span>
                </div>
                <strong>{student.name}</strong>
                <span>{student.id}</span>
                <dl>
                  <div><dt>Programme</dt><dd>{programName(student.programId)}</dd></div>
                  <div><dt>Semester</dt><dd>{student.semester}</dd></div>
                  <div><dt>Valid</dt><dd>2026 — 2027</dd></div>
                </dl>
                <div className="av-idcard-barcode" aria-hidden="true" />
                <small>Demo card · not valid for identification</small>
              </div>
              <div className="av-card av-placements">
                <h3>Placement cell</h3>
                {placements.map((item) => (
                  <div key={item.company}>
                    <strong>{item.company}</strong>
                    <span>{item.role}</span>
                    <small>{item.package} · {item.eligible}</small>
                  </div>
                ))}
                <p className="av-disclaimer">Demo opportunities. No real employer partnership is implied.</p>
              </div>
            </aside>
          </div>
        ) : null}

        {tab === 'attendance' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Attendance analytics</h3><span>75% demo threshold</span></div>
            <div className="av-attendance">
              {student.attendance.map((record) => {
                const value = (record.held?Math.round((record.attended / record.held) * 100):0);
                return (
                  <div key={record.subject}>
                    <span><strong>{record.subject}</strong><small>{record.attended} of {record.held} classes</small></span>
                    <div className="av-meter"><i style={{ width: `${value}%` }} className={value < 75 ? 'is-warn' : ''} /></div>
                    <b className={value < 75 ? 'is-warn' : ''}>{value}%</b>
                  </div>
                );
              })}
            </div>
            <p className="av-note">Attendance-risk indicators are calculated from demo records. Faculty entries update this view immediately.</p>
          </section>
        ) : null}

        {tab === 'results' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Results and grades</h3><span>Semester {student.semester}</span></div>
            <table className="av-table">
              <thead><tr><th>Subject</th><th>Credits</th><th>Score</th><th>Grade</th></tr></thead>
              <tbody>
                {student.results.map((result) => (
                  <tr key={result.subject}>
                    <td>{result.subject}</td>
                    <td>{result.credits}</td>
                    <td>{result.score}</td>
                    <td><span className={`av-grade is-${result.grade.replace('+', 'p')}`}>{result.grade}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="av-note">Faculty marks entry updates this table. Grades are demo values.</p>
          </section>
        ) : null}

        {tab === 'fees' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Fee records</h3><span>Demo payments only</span></div>
            <table className="av-table">
              <thead><tr><th>Item</th><th>Amount</th><th>Due</th><th>Status</th><th /></tr></thead>
              <tbody>
                {student.fees.map((fee, index) => (
                  <tr key={fee.label}>
                    <td>{fee.label}</td>
                    <td>₹{fee.amount.toLocaleString('en-IN')}</td>
                    <td>{fee.due}</td>
                    <td><span className={`av-pill is-${fee.status.toLowerCase()}`}>{fee.status}</span></td>
                    <td>
                      {fee.status === 'Due' ? (
                        <button type="button" className="av-btn av-btn--sm av-btn--navy" onClick={() => onPayFee(student.id, index)}>
                          Pay demo fee
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        {tab === 'life' ? (
          <div className="av-dash-grid">
            <section className="av-card">
              <div className="av-card-head"><h3>Library records</h3><span>{student.library.length} items</span></div>
              <ul className="av-notice-list">
                {student.library.map((book) => (
                  <li key={book.title}><span>{book.status}</span>{book.title}<small>Due {book.due}</small></li>
                ))}
              </ul>
            </section>
            <section className="av-card">
              <div className="av-card-head"><h3>Residence</h3><span>Allocated</span></div>
              <p className="av-lead">{student.hostel}</p>
              <p className="av-note">Hostel allocation and library loans are demo records. No real booking exists.</p>
            </section>
          </div>
        ) : null}

        {tab === 'assistant' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Campus assistant</h3><span>Grounded in this demo record</span></div>
            <p className="av-note">
              Rules-based assistant. There is no external AI key in this demo, so answers come from the demo
              data only. It will not invent academic policy or admission decisions.
            </p>
            <form className="av-ask" onSubmit={ask}>
              <label><span className="sr-only">Ask about your studies</span><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="e.g. Am I at attendance risk?" /></label>
              <button type="submit" className="av-btn av-btn--navy">Ask</button>
            </form>
            <div className="av-suggest">
              {['Am I at attendance risk?', 'What fees are due?', 'How are my results?', 'What is my timetable?'].map((item) => (
                <button key={item} type="button" onClick={() => setQuestion(item)}>{item}</button>
              ))}
            </div>
            {answer ? <p className="av-answer" role="status">{answer}</p> : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}

type FacultyProps = {
  students: Student[];
  onMarkAttendance: (studentId: string, subject: string, present: boolean) => void;
  onSaveMark: (studentId: string, subject: string, score: number) => void;
  onToast: (text: string) => void;
};

export function FacultyPortal({ students, onMarkAttendance, onSaveMark, onToast }: FacultyProps) {
  const [subject, setSubject] = useState('Data Structures');
  const [present, setPresent] = useState<Record<string, boolean>>({});
  const [scores, setScores] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState('');

  const subjectStudents = useMemo(
    () => students.filter((student) => student.attendance.some((record) => record.subject === subject)),
    [students, subject]
  );

  return (
    <div className="av-portal av-portal--ivory">
      <div className="av-shell">
        <div className="av-portal-head">
          <div>
            <p className="av-eyebrow av-eyebrow--dark">Faculty portal</p>
            <h1>Teaching <em>desk.</em></h1>
          </div>
          <label className="av-select">
            <span>Assigned subject</span>
            <select value={subject} onChange={(event) => { setSubject(event.target.value); setSaved(''); }}>
              {['Data Structures', 'Machine Learning', 'Operating Systems', 'Design Research'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="av-kpis">
          <article><span>Students</span><strong>{subjectStudents.length}</strong><small>In this demo cohort</small></article>
          <article><span>Classes held</span><strong>{subjectStudents[0]?.attendance.find((item) => item.subject === subject)?.held ?? 0}</strong><small>For {subject}</small></article>
          <article><span>Average attendance</span><strong>{subjectStudents.length === 0 ? 0 : Math.round(subjectStudents.reduce((sum, student) => sum + (student.attendance.find((item) => item.subject === subject)!.attended / Math.max(1, student.attendance.find((item) => item.subject === subject)!.held)) * 100, 0) / subjectStudents.length)}%</strong><small>Across the cohort</small></article>
        </div>

        <section className="av-card">
          <div className="av-card-head"><h3>Mark today’s attendance</h3><span>{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div>
          <div className="av-mark-list">
            {subjectStudents.length === 0 ? <p className="av-note">No students are enrolled in this subject in the demo data.</p> : null}
            {subjectStudents.map((student) => (
              <div key={student.id}>
                <span><strong>{student.name}</strong><small>{student.id}</small></span>
                <div className="av-toggle">
                  <button type="button" className={present[student.id] !== false ? 'is-active' : ''} onClick={() => setPresent({ ...present, [student.id]: true })}>Present</button>
                  <button type="button" className={present[student.id] === false ? 'is-active is-absent' : ''} onClick={() => setPresent({ ...present, [student.id]: false })}>Absent</button>
                </div>
                <button
                  type="button"
                  className="av-btn av-btn--sm av-btn--navy"
                  onClick={() => {
                    onMarkAttendance(student.id, subject, present[student.id] !== false);
                    onToast(`Attendance saved for ${student.name}. The student portal is updated.`);
                  }}
                >
                  Save
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="av-card">
          <div className="av-card-head"><h3>Marks entry</h3><span>{subject} · out of 100</span></div>
          <table className="av-table">
            <thead><tr><th>Student</th><th>Current score</th><th>New score</th><th /></tr></thead>
            <tbody>
              {subjectStudents.map((student) => {
                const current = student.results.find((result) => result.subject === subject);
                const value = scores[student.id] ?? String(current?.score ?? '');
                return (
                  <tr key={student.id}>
                    <td>{student.name}<small className="av-cell-note">{student.id}</small></td>
                    <td>{current ? `${current.score} (${current.grade})` : 'Not recorded'}</td>
                    <td>
                      <input
                        className="av-score"
                        type="number"
                        min={0}
                        max={100}
                        value={value}
                        onChange={(event) => setScores({ ...scores, [student.id]: event.target.value })}
                        aria-label={`New score for ${student.name}`}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="av-btn av-btn--sm av-btn--navy"
                        onClick={() => {
                          const score = Number(value);
                          if (!Number.isFinite(score) || score < 0 || score > 100) {
                            onToast('Enter a score from 0 to 100.');
                            return;
                          }
                          onSaveMark(student.id, subject, score);
                          setSaved(`${student.name}: ${score} saved for ${subject}.`);
                          onToast(`${student.name}'s result is updated in the student portal.`);
                        }}
                      >
                        Save mark
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {saved ? <p className="av-note" role="status">{saved}</p> : null}
        </section>

        <section className="av-card">
          <div className="av-card-head"><h3>Faculty directory</h3><span>Demo data</span></div>
          <ul className="av-notice-list">
            {faculty.map((person) => (
              <li key={person.id}><span>{person.department.split(' ')[0]}</span>{person.name} — {person.role}<small>{person.subjects.join(' · ')}</small></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

type AdminProps = {
  applications: Application[];
  students: Student[];
  audits: UniversityAudit[];
  onApprove: (id: string) => void;
  onWaitlist: (id: string) => void;
  onToast: (text: string) => void;
};

type AdminTab = 'overview' | 'applications' | 'students' | 'programs' | 'fees' | 'audit';

export function AdminErp({ applications, students, audits, onApprove, onWaitlist, onToast }: AdminProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const totalFees = students.reduce((sum, student) => sum + student.fees.reduce((inner, fee) => inner + fee.amount, 0), 0);
  const collected = students.reduce((sum, student) => sum + student.fees.filter((fee) => fee.status === 'Paid').reduce((inner, fee) => inner + fee.amount, 0), 0);

  return (
    <div className="av-portal av-portal--paper av-erp">
      <div className="av-shell">
        <div className="av-portal-head">
          <div>
            <p className="av-eyebrow av-eyebrow--dark">Administration · ERP demo</p>
            <h1>Aurevia <em>operations.</em></h1>
          </div>
          <div className="av-erp-actions">
            <button
              type="button"
              className="av-btn av-btn--line-dark"
              onClick={() => {
                downloadCsv('aurevia-applications.csv', [
                  ['Application ID', 'Name', 'Email', 'Programme', 'Status'],
                  ...applications.map((application) => [application.id, application.name, application.email, programName(application.programId), application.status])
                ]);
                onToast('Applications exported as CSV.');
              }}
            >
              Export applications
            </button>
            <button
              type="button"
              className="av-btn av-btn--line-dark"
              onClick={() => {
                downloadCsv('aurevia-students.csv', [
                  ['Student ID', 'Name', 'Programme', 'Semester', 'Attendance %'],
                  ...students.map((student) => [student.id, student.name, programName(student.programId), student.semester, attendancePercent(student.attendance)])
                ]);
                onToast('Student records exported as CSV.');
              }}
            >
              Export students
            </button>
          </div>
        </div>

        <div className="av-portal-tabs" role="tablist" aria-label="College administration sections">
          {([
            ['overview', 'Overview'],
            ['applications', 'Admissions'],
            ['students', 'Students'],
            ['programs', 'Programmes & faculty'],
            ['fees', 'Fees'],
            ['audit', 'Audit log']
          ] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'overview' ? (
          <>
            <div className="av-kpis">
              <article><span>Students</span><strong>{students.length}</strong><small>Demo records</small></article>
              <article><span>Applications</span><strong>{applications.length}</strong><small>{applications.filter((item) => item.status === 'Submitted' || item.status === 'Under review').length} awaiting decision</small></article>
              <article><span>Fee collection</span><strong>₹{collected.toLocaleString('en-IN')}</strong><small>Of ₹{totalFees.toLocaleString('en-IN')} billed (demo)</small></article>
              <article><span>Attendance alerts</span><strong>{students.filter((student) => attendancePercent(student.attendance) < 75).length}</strong><small>Students below 75%</small></article>
            </div>
            <div className="av-dash-grid">
              <section className="av-card">
                <div className="av-card-head"><h3>Admission pipeline</h3><span>This demo session</span></div>
                <div className="av-pipeline">
                  {['Submitted', 'Under review', 'Admitted', 'Waitlisted'].map((status) => (
                    <div key={status}>
                      <strong>{applications.filter((item) => item.status === status).length}</strong>
                      <span>{status}</span>
                    </div>
                  ))}
                </div>
                <p className="av-note">Approve an application to create a demo student record automatically.</p>
              </section>
              <section className="av-card">
                <div className="av-card-head"><h3>Recent activity</h3><span>{audits.length} events</span></div>
                <ul className="av-notice-list">
                  {audits.slice(0, 5).map((entry) => (
                    <li key={entry.id}><span>{entry.at}</span>{entry.action}<small>{entry.detail}</small></li>
                  ))}
                  {audits.length === 0 ? <li className="av-note">No admin actions yet.</li> : null}
                </ul>
              </section>
            </div>
          </>
        ) : null}

        {tab === 'applications' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Admission applications</h3><span>{applications.length} total</span></div>
            <div className="av-table-wrap">
              <table className="av-table">
                <thead><tr><th>Application</th><th>Applicant</th><th>Programme</th><th>Record</th><th>Status</th><th>Decision</th></tr></thead>
                <tbody>
                  {applications.map((application) => (
                    <tr key={application.id}>
                      <td>{application.id}<small className="av-cell-note">{application.created}</small></td>
                      <td>{application.name}<small className="av-cell-note">{application.email}</small></td>
                      <td>{programName(application.programId)}</td>
                      <td>{application.board} · {application.score}</td>
                      <td><span className={`av-pill is-${application.status.toLowerCase().replace(' ', '-')}`}>{application.status}</span></td>
                      <td>
                        {application.status === 'Admitted' ? (
                          <span className="av-note">Student {application.studentId}</span>
                        ) : (
                          <div className="av-row-actions">
                            <button type="button" className="av-btn av-btn--sm av-btn--navy" onClick={() => onApprove(application.id)}>Admit</button>
                            <button type="button" className="av-btn av-btn--sm av-btn--line-dark" onClick={() => onWaitlist(application.id)}>Waitlist</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === 'students' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Student records</h3><span>{students.length} students</span></div>
            <div className="av-table-wrap">
              <table className="av-table">
                <thead><tr><th>Student</th><th>Programme</th><th>Semester</th><th>Attendance</th><th>Fees due</th></tr></thead>
                <tbody>
                  {students.map((student) => {
                    const percent = attendancePercent(student.attendance);
                    return (
                      <tr key={student.id}>
                        <td>{student.name}<small className="av-cell-note">{student.id}</small></td>
                        <td>{programName(student.programId)}</td>
                        <td>{student.semester}</td>
                        <td><span className={percent < 75 ? 'is-warn' : ''}>{percent}%</span></td>
                        <td>₹{student.fees.filter((fee) => fee.status === 'Due').reduce((sum, fee) => sum + fee.amount, 0).toLocaleString('en-IN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {tab === 'programs' ? (
          <div className="av-dash-grid">
            <section className="av-card">
              <div className="av-card-head"><h3>Programmes</h3><span>{programs.length} active</span></div>
              <ul className="av-notice-list">
                {programs.map((program) => (
                  <li key={program.id}><span>{program.level}</span>{program.name}<small>{program.department} · {program.seats} seats</small></li>
                ))}
              </ul>
            </section>
            <section className="av-card">
              <div className="av-card-head"><h3>Faculty</h3><span>{faculty.length} members</span></div>
              <ul className="av-notice-list">
                {faculty.map((person) => (
                  <li key={person.id}><span>{person.department.split(' ')[0]}</span>{person.name}<small>{person.role}</small></li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}

        {tab === 'fees' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Fee management</h3><span>Demo records</span></div>
            <table className="av-table">
              <thead><tr><th>Student</th><th>Billed</th><th>Collected</th><th>Due</th></tr></thead>
              <tbody>
                {students.map((student) => {
                  const billed = student.fees.reduce((sum, fee) => sum + fee.amount, 0);
                  const paid = student.fees.filter((fee) => fee.status === 'Paid').reduce((sum, fee) => sum + fee.amount, 0);
                  return (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>₹{billed.toLocaleString('en-IN')}</td>
                      <td>₹{paid.toLocaleString('en-IN')}</td>
                      <td className={billed - paid > 0 ? 'is-warn' : ''}>₹{(billed - paid).toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="av-note">Demo fee payments from the student portal appear here immediately.</p>
          </section>
        ) : null}

        {tab === 'audit' ? (
          <section className="av-card">
            <div className="av-card-head"><h3>Audit log</h3><span>{audits.length} events</span></div>
            <ul className="av-audit">
              {audits.length === 0 ? <li className="av-note">No admin actions yet. Admit an application, save attendance or pay a fee.</li> : null}
              {audits.map((entry) => (
                <li key={entry.id}><span>{entry.at}</span><strong>{entry.action}</strong><small>{entry.detail}</small></li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export type { Attendance };
