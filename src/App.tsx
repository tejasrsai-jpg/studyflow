import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { SessionModal } from './components/SessionModal';
import { TaskModal } from './components/TaskModal';
import { StudyFlowProvider, useStudyFlow } from './context/StudyFlowContext';
import { CompletedTasksView } from './views/CompletedTasksView';
import { DashboardView } from './views/DashboardView';
import { MyTasksView } from './views/MyTasksView';
import { SettingsView } from './views/SettingsView';
import { StudyScheduleView } from './views/StudyScheduleView';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard — StudyFlow',
  tasks: 'My Tasks — StudyFlow',
  schedule: 'Study Schedule — StudyFlow',
  completed: 'Completed Tasks — StudyFlow',
  settings: 'Settings — StudyFlow',
};

function StudyFlowAppContent() {
  const { activePage } = useStudyFlow();

  useEffect(() => {
    document.title = PAGE_TITLES[activePage] || 'StudyFlow';
  }, [activePage]);

  return (
    <AppShell>
      {activePage === 'dashboard' && <DashboardView />}
      {activePage === 'tasks' && <MyTasksView />}
      {activePage === 'schedule' && <StudyScheduleView />}
      {activePage === 'completed' && <CompletedTasksView />}
      {activePage === 'settings' && <SettingsView />}
      <TaskModal />
      <SessionModal />
    </AppShell>
  );
}

export default function App() {
  return (
    <StudyFlowProvider>
      <StudyFlowAppContent />
    </StudyFlowProvider>
  );
}
