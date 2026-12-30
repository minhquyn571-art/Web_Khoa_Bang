import { useEffect, useMemo, useState } from 'react';
import {
  AdminView,
  AppState,
  AttendanceEntry,
  AttendanceSession,
  AttendanceStatus,
  AuthUser,
  ExamEntry,
  ExamSession,
  SchoolYear,
} from './types';
import { loadAppState, resetAppState, saveAppState } from './utils/storage';
import {
  formatDateInputToDisplay,
  formatDateTimeInputToDisplay,
} from './utils/format';
import { LoginScreen } from './components/LoginScreen';
import { AppShell } from './components/AppShell';
import { ClassListView } from './components/ClassListView';
import { AttendanceHistoryView } from './components/AttendanceHistoryView';
import { AttendanceDetailView } from './components/AttendanceDetailView';
import { ExamHistoryView } from './components/ExamHistoryView';
import { ExamDetailView } from './components/ExamDetailView';

function getTodayDateTimeLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

function getTodayDateIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [adminView, setAdminView] = useState<AdminView>('classes');
  const [selectedClassId, setSelectedClassId] = useState<string>('9T0_1');
  const [selectedAttendanceId, setSelectedAttendanceId] = useState<string>('att-9t01-1');
  const [selectedExamId, setSelectedExamId] = useState<string>('exam-9t01-1');

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const activeClass = useMemo(() => {
    const yearClasses = state.classes.filter((c) => c.schoolYear === state.schoolYear);
    return (
      yearClasses.find((c) => c.id === selectedClassId) ??
      yearClasses[0] ??
      state.classes[0]
    );
  }, [state.classes, state.schoolYear, selectedClassId]);

  const activeAttendanceSession = useMemo(() => {
    const byId = state.attendanceSessions.find((s) => s.id === selectedAttendanceId);
    if (byId && byId.classId === activeClass?.id) return byId;
    return state.attendanceSessions.find((s) => s.classId === activeClass?.id) ?? null;
  }, [state.attendanceSessions, selectedAttendanceId, activeClass]);

  const activeExamSession = useMemo(() => {
    const byId = state.examSessions.find((s) => s.id === selectedExamId);
    if (byId && byId.classId === activeClass?.id) return byId;
    return state.examSessions.find((s) => s.classId === activeClass?.id) ?? null;
  }, [state.examSessions, selectedExamId, activeClass]);

  const handleLogin = (user: AuthUser) => {
    setState((prev) => ({ ...prev, user }));
    setAdminView('classes');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, user: null }));
  };

  const handleChangeSchoolYear = (schoolYear: SchoolYear) => {
    const firstInYear = state.classes.find((c) => c.schoolYear === schoolYear);
    setState((prev) => ({ ...prev, schoolYear }));
    if (firstInYear) {
      setSelectedClassId(firstInYear.id);
    }
    setAdminView('classes');
  };

  const handleOpenAttendanceHistory = (classId: string) => {
    setSelectedClassId(classId);
    setAdminView('attendance_history');
  };

  const handleOpenAttendanceDetail = (classId: string, sessionId: string) => {
    setSelectedClassId(classId);
    setSelectedAttendanceId(sessionId);
    setAdminView('attendance_detail');
  };

  const handleOpenExamHistory = (classId: string) => {
    setSelectedClassId(classId);
    setAdminView('exam_history');
  };

  const handleOpenExamDetail = (classId: string, examId: string) => {
    setSelectedClassId(classId);
    setSelectedExamId(examId);
    setAdminView('exam_detail');
  };

  const createAttendanceForClass = (classId: string, dateTimeLocal: string) => {
    const targetClass = state.classes.find((c) => c.id === classId);
    if (!targetClass || !state.user) return;
    const formatted = formatDateTimeInputToDisplay(dateTimeLocal);
    const entries: Record<string, AttendanceEntry> = {};
    targetClass.studentIds.forEach((studentId) => {
      entries[studentId] = { studentId, status: 'x', note: '' };
    });

    const newSession: AttendanceSession = {
      id: `att-${targetClass.id}-${Date.now()}`,
      classId: targetClass.id,
      dateTimeDisplay: formatted.dateTimeDisplay,
      time24Display: formatted.time24Display,
      dateIso: formatted.dateIso,
      takenBy: state.user.displayName,
      entries,
    };

    setState((prev) => ({
      ...prev,
      attendanceSessions: [newSession, ...prev.attendanceSessions],
    }));
    setSelectedClassId(targetClass.id);
    setSelectedAttendanceId(newSession.id);
    setAdminView('attendance_detail');
  };

  const createManualExamForClass = (classId: string, dateIso: string) => {
    const targetClass = state.classes.find((c) => c.id === classId);
    if (!targetClass || !state.user) return;
    const entries: Record<string, ExamEntry> = {};
    targetClass.studentIds.forEach((studentId) => {
      entries[studentId] = { studentId, score: '', note: '' };
    });

    const newExam: ExamSession = {
      id: `exam-${targetClass.id}-${Date.now()}`,
      classId: targetClass.id,
      dateDisplay: formatDateInputToDisplay(dateIso),
      dateIso,
      enteredBy: state.user.displayName,
      source: 'manual',
      entries,
    };

    setState((prev) => ({
      ...prev,
      examSessions: [newExam, ...prev.examSessions],
    }));
    setSelectedClassId(targetClass.id);
    setSelectedExamId(newExam.id);
    setAdminView('exam_detail');
  };

  const handleUpdateAttendanceEntry = (
    studentId: string,
    patch: { status?: AttendanceStatus; note?: string }
  ) => {
    if (!activeAttendanceSession) return;
    const sessionId = activeAttendanceSession.id;

    setState((prev) => ({
      ...prev,
      attendanceSessions: prev.attendanceSessions.map((session) => {
        if (session.id !== sessionId) return session;
        const current = session.entries[studentId] ?? {
          studentId,
          status: 'x' as AttendanceStatus,
          note: '',
        };
        return {
          ...session,
          entries: {
            ...session.entries,
            [studentId]: {
              ...current,
              ...patch,
            },
          },
        };
      }),
    }));
  };

  const handleMarkAllPresent = () => {
    if (!activeAttendanceSession || !activeClass) return;
    const sessionId = activeAttendanceSession.id;

    setState((prev) => ({
      ...prev,
      attendanceSessions: prev.attendanceSessions.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedEntries: Record<string, AttendanceEntry> = { ...session.entries };
        activeClass.studentIds.forEach((studentId) => {
          const existing = updatedEntries[studentId];
          updatedEntries[studentId] = {
            studentId,
            status: 'x',
            note: existing?.note ?? '',
          };
        });
        return { ...session, entries: updatedEntries };
      }),
    }));
  };

  const handleCreateImportedExam = (
    dateIso: string,
    fileName: string,
    importedEntries: Record<string, { score: string; note: string }>
  ) => {
    if (!activeClass || !state.user) return;
    const entries: Record<string, ExamEntry> = {};
    activeClass.studentIds.forEach((studentId) => {
      const imp = importedEntries[studentId];
      entries[studentId] = {
        studentId,
        score: imp?.score ?? '',
        note: imp?.note ?? '',
      };
    });

    const newExam: ExamSession = {
      id: `exam-${activeClass.id}-${Date.now()}`,
      classId: activeClass.id,
      dateDisplay: formatDateInputToDisplay(dateIso),
      dateIso,
      enteredBy: state.user.displayName,
      source: 'excel',
      sourceFileName: fileName,
      entries,
    };

    setState((prev) => ({
      ...prev,
      examSessions: [newExam, ...prev.examSessions],
    }));
    setSelectedExamId(newExam.id);
    setAdminView('exam_detail');
  };

  const handleUpdateExamEntry = (
    studentId: string,
    patch: { score?: string; note?: string }
  ) => {
    if (!activeExamSession) return;
    const examId = activeExamSession.id;

    setState((prev) => ({
      ...prev,
      examSessions: prev.examSessions.map((exam) => {
        if (exam.id !== examId) return exam;
        const current = exam.entries[studentId] ?? {
          studentId,
          score: '',
          note: '',
        };
        return {
          ...exam,
          entries: {
            ...exam.entries,
            [studentId]: {
              ...current,
              ...patch,
            },
          },
        };
      }),
    }));
  };

  const handleBatchUpdateScores = (
    updates: Array<{ studentId: string; score: string }>
  ) => {
    if (!activeExamSession) return;
    const examId = activeExamSession.id;

    setState((prev) => ({
      ...prev,
      examSessions: prev.examSessions.map((exam) => {
        if (exam.id !== examId) return exam;
        const nextEntries = { ...exam.entries };
        updates.forEach(({ studentId, score }) => {
          const cur = nextEntries[studentId] ?? {
            studentId,
            score: '',
            note: '',
          };
          nextEntries[studentId] = { ...cur, score };
        });
        return { ...exam, entries: nextEntries };
      }),
    }));
  };

  const handleUpdateClassNote = (note: string) => {
    if (!activeClass) return;
    setState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === activeClass.id ? { ...c, note } : c
      ),
    }));
  };

  const handleResetDemoData = () => {
    const fresh = resetAppState();
    setState({ ...fresh, user: state.user });
    setSelectedClassId('9T0_1');
    setSelectedAttendanceId('att-9t01-1');
    setSelectedExamId('exam-9t01-1');
    setAdminView('classes');
  };

  if (!state.user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <AppShell
      user={state.user}
      schoolYear={state.schoolYear}
      onChangeSchoolYear={handleChangeSchoolYear}
      adminView={adminView}
      onSelectAdminNav={(target) => setAdminView(target)}
      selectedClassCode={activeClass?.code}
      onResetDemoData={handleResetDemoData}
      onLogout={handleLogout}
    >
      {adminView === 'classes' && (
        <ClassListView
          classes={state.classes}
          students={state.students}
          attendanceSessions={state.attendanceSessions}
          examSessions={state.examSessions}
          schoolYear={state.schoolYear}
          onOpenAttendanceHistory={handleOpenAttendanceHistory}
          onOpenAttendanceDetail={handleOpenAttendanceDetail}
          onQuickCreateAttendanceToday={(classId) =>
            createAttendanceForClass(classId, getTodayDateTimeLocal())
          }
          onOpenExamHistory={handleOpenExamHistory}
          onOpenExamDetail={handleOpenExamDetail}
          onQuickCreateExamToday={(classId) =>
            createManualExamForClass(classId, getTodayDateIso())
          }
        />
      )}

      {adminView === 'attendance_history' && activeClass && (
        <AttendanceHistoryView
          course={activeClass}
          allClasses={state.classes}
          schoolYear={state.schoolYear}
          sessions={state.attendanceSessions}
          onSwitchClass={(id) => setSelectedClassId(id)}
          onBackToClasses={() => setAdminView('classes')}
          onCreateSession={(dt) => createAttendanceForClass(activeClass.id, dt)}
          onOpenSessionDetail={(sessionId) => {
            setSelectedAttendanceId(sessionId);
            setAdminView('attendance_detail');
          }}
          onUpdateClassNote={handleUpdateClassNote}
        />
      )}

      {adminView === 'attendance_detail' &&
        activeClass &&
        activeAttendanceSession && (
          <AttendanceDetailView
            course={activeClass}
            session={activeAttendanceSession}
            students={state.students}
            onBackToClasses={() => setAdminView('classes')}
            onBackToHistory={() => setAdminView('attendance_history')}
            onUpdateEntry={handleUpdateAttendanceEntry}
            onMarkAllPresent={handleMarkAllPresent}
          />
        )}

      {adminView === 'exam_history' && activeClass && (
        <ExamHistoryView
          course={activeClass}
          allClasses={state.classes}
          students={state.students}
          schoolYear={state.schoolYear}
          sessions={state.examSessions}
          onSwitchClass={(id) => setSelectedClassId(id)}
          onBackToClasses={() => setAdminView('classes')}
          onCreateManualExam={(dateIso) =>
            createManualExamForClass(activeClass.id, dateIso)
          }
          onCreateImportedExam={handleCreateImportedExam}
          onOpenExamDetail={(examId) => {
            setSelectedExamId(examId);
            setAdminView('exam_detail');
          }}
          onUpdateClassNote={handleUpdateClassNote}
        />
      )}

      {adminView === 'exam_detail' && activeClass && activeExamSession && (
        <ExamDetailView
          course={activeClass}
          session={activeExamSession}
          students={state.students}
          onBackToClasses={() => setAdminView('classes')}
          onBackToHistory={() => setAdminView('exam_history')}
          onUpdateEntry={handleUpdateExamEntry}
          onBatchUpdateScores={handleBatchUpdateScores}
        />
      )}
    </AppShell>
  );
}

export default App;
