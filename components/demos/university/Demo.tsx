'use client';

import React, { useState } from 'react';
import { shortId, useDemoSession, useDemoState } from '../_lib/demoSession';
import {
  Application,
  Student,
  UniversityAudit,
  gradeFor,
  programName,
  seedApplications,
  seedStudents
} from './data';
import PublicSite from './PublicSite';
import CampusServices, {type CampusRequest} from './CampusServices';
import Admissions from './Admissions';
import { AdminErp, FacultyPortal, StudentPortal } from './Portals';

type View = 'public' | 'admissions' | 'student' | 'faculty' | 'admin' | 'services';

const views: { id: View; label: string }[] = [
  { id: 'public', label: 'University' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'student', label: 'Student' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'admin', label: 'Admin ERP' },
  { id: 'services', label: 'Campus services' }
];

export default function AureviaDemo({ onToast }: { onToast: (text: string) => void }) {
  const { sessionId, reset } = useDemoSession('aurevia');
  const [view, setView] = useState<View>('public');
  const [programChoice, setProgramChoice] = useState<string | undefined>(undefined);
  const [applications, setApplications, appsReady] = useDemoState<Application[]>('aurevia', 'applications', () => seedApplications);
  const [students, setStudents, studentsReady] = useDemoState<Student[]>('aurevia', 'students', () => seedStudents);
  const [audits, setAudits] = useDemoState<UniversityAudit[]>('aurevia', 'audits', () => []);
  const [requests,setRequests,requestsReady]=useDemoState<CampusRequest[]>('aurevia','campus-requests',()=>[]);
  const [selectedStudent, setSelectedStudent] = useState('AVS-2041');

  function addAudit(action: string, detail: string) {
    setAudits((current) => [
      {
        id: shortId('AV', 5),
        at: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
        action,
        detail
      },
      ...current
    ]);
  }

  function submitApplication(application: Application) {
    setApplications((current) => [...current, application]);
    addAudit('Application submitted', `${application.id} · ${application.name} · ${programName(application.programId)}`);
  }

  function approve(id: string) {
    const application = applications.find((item) => item.id === id);
    if (!application || application.status === 'Admitted') return;
    if (students.some((student) => student.applicationId === id)) {
      onToast('A student record already exists for this application.');
      return;
    }
    const studentId = `AVS-${3000 + students.length}`;
    const student: Student = {
      id: studentId,
      applicationId: id,
      name: application.name,
      email: application.email,
      programId: application.programId,
      semester: 1,
      attendance: [
        { subject: 'Data Structures', attended: 0, held: 0 },
        { subject: 'Machine Learning', attended: 0, held: 0 },
        { subject: 'Design Research', attended: 0, held: 0 }
      ],
      results: [],
      fees: [{ label: 'Semester 1 tuition', amount: 120000, due: '15 Jul 2027', status: 'Due' }],
      hostel: 'Not allocated yet',
      library: []
    };
    setStudents((current) => [...current, student]);
    setApplications((current) =>
      current.map((item) => (item.id === id ? { ...item, status: 'Admitted', studentId } : item))
    );
    setSelectedStudent(studentId);
    addAudit('Application admitted', `${id} · ${application.name} → student ${studentId}`);
    onToast(`${application.name} admitted. Student record ${studentId} created.`);
  }

  function waitlist(id: string) {
    setApplications((current) => current.map((item) => (item.id === id ? { ...item, status: 'Waitlisted' } : item)));
    addAudit('Application waitlisted', id);
    onToast(`${id} moved to the waitlist.`);
  }

  function payFee(studentId: string, index: number) {
    const student = students.find((item) => item.id === studentId);
    setStudents((current) =>
      current.map((item) =>
        item.id === studentId
          ? { ...item, fees: item.fees.map((fee, position) => (position === index ? { ...fee, status: 'Paid' } : fee)) }
          : item
      )
    );
    addAudit('Demo fee paid', `${studentId} · ${student?.fees[index].label} · ₹${student?.fees[index].amount.toLocaleString('en-IN')}`);
    onToast('Demo payment recorded. No real money moved.');
  }

  function markAttendance(studentId: string, subject: string, present: boolean) {
    setStudents((current) =>
      current.map((student) => {
        if (student.id !== studentId) return student;
        const exists = student.attendance.some((record) => record.subject === subject);
        const attendance = exists
          ? student.attendance.map((record) =>
              record.subject === subject
                ? { ...record, held: record.held + 1, attended: record.attended + (present ? 1 : 0) }
                : record
            )
          : [...student.attendance, { subject, held: 1, attended: present ? 1 : 0 }];
        return { ...student, attendance };
      })
    );
    addAudit('Attendance recorded', `${studentId} · ${subject} · ${present ? 'present' : 'absent'}`);
  }

  function saveMark(studentId: string, subject: string, score: number) {
    setStudents((current) =>
      current.map((student) => {
        if (student.id !== studentId) return student;
        const exists = student.results.some((result) => result.subject === subject);
        const results = exists
          ? student.results.map((result) =>
              result.subject === subject ? { ...result, score, grade: gradeFor(score) } : result
            )
          : [...student.results, { subject, credits: 4, score, grade: gradeFor(score) }];
        return { ...student, results };
      })
    );
    addAudit('Marks saved', `${studentId} · ${subject} · ${score}/100`);
  }

  const ready = appsReady && studentsReady && requestsReady;

  return (
    <div className="av">
      <div className="av-demo-banner">
        <span>
          <i aria-hidden="true" /> Aurevia University — concept demo · isolated session{' '}
          <b>{sessionId ? sessionId.slice(0, 8) : 'starting'}</b>
        </span>
        <span className="av-demo-banner-actions">
          <a href="/demos">All demos</a>
          <button type="button" onClick={reset}>Reset demo</button>
        </span>
      </div>

      <div className="av-rolebar">
        <span className="av-rolebar-label">Demo views</span>
        <div role="tablist" aria-label="Aurevia demo views">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={view === item.id}
              className={view === item.id ? 'is-active' : ''}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="av-rolebar-note">All data stays in this browser session</span>
      </div>

      {!ready ? <p className="av-loading">Loading the demo session…</p> : null}

      {ready && view === 'public' ? (
        <PublicSite
          onApply={() => {setView('admissions');window.scrollTo({top:0,behavior:'smooth'})}}
          onServices={()=>{setView('services');window.scrollTo({top:0,behavior:'smooth'})}}
          onStudent={()=>{setView('student');window.scrollTo({top:0,behavior:'smooth'})}}
          onExploreProgram={(id) => { setProgramChoice(id); setView('admissions'); }}
        />
      ) : null}

      {ready && view === 'admissions' ? (
        <Admissions
          applications={applications}
          initialProgram={programChoice}
          onBack={() => setView('public')}
          onSubmit={submitApplication}
        />
      ) : null}

      {ready && view === 'student' ? (
        <StudentPortal
          students={students}
          selectedId={selectedStudent}
          onSelect={setSelectedStudent}
          onPayFee={payFee}
        />
      ) : null}

      {ready && view === 'faculty' ? (
        <FacultyPortal students={students} onMarkAttendance={markAttendance} onSaveMark={saveMark} onToast={onToast} />
      ) : null}

      {ready && view === 'services' ? <CampusServices students={students} requests={requests} onRequest={(studentId,kind)=>{const id=shortId('AVR',5);setRequests(current=>[{id,studentId,kind,status:'Submitted',date:new Date().toLocaleDateString('en-IN')},...current]);addAudit('Campus request submitted',`${id} · ${kind}`);onToast('Demo request submitted.')}} onResolve={id=>{setRequests(current=>current.map(r=>r.id===id?{...r,status:'Resolved'}:r));addAudit('Campus request resolved',id);onToast('Student request resolved.')}}/> : null}
      {ready && view === 'admin' ? (
        <AdminErp applications={applications} students={students} audits={audits} onApprove={approve} onWaitlist={waitlist} onToast={onToast} />
      ) : null}
    </div>
  );
}
