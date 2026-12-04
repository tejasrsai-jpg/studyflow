import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  ListChecks,
  Menu,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import { useStudyFlow } from '../context/StudyFlowContext';
import { NavPage } from '../types';
import { StudyFlowLogo } from './StudyFlowLogo';

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activePage,
    setActivePage,
    pendingCount,
    completedCount,
    settings,
    openCreateTaskModal,
    openCreateSessionModal,
  } = useStudyFlow();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'My Tasks', icon: ListChecks, badge: pendingCount },
    { id: 'schedule', label: 'Study Schedule', icon: CalendarDays },
    { id: 'completed', label: 'Completed Tasks', icon: CheckCircle2, badge: completedCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const initials =
    settings.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SF';

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-gutter-md py-3 bg-light-surface-container-low border-b border-light-outline-variant sticky top-0 z-20">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <StudyFlowLogo size={28} />
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap shrink-0">
              StudyFlow
            </span>
          </button>
        </div>

        {activePage === 'schedule' ? (
          <button
            type="button"
            onClick={() => openCreateSessionModal()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-md">New Session</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openCreateTaskModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-md">New Task</span>
          </button>
        )}
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-light-surface-container-low border-r border-light-outline-variant min-h-screen p-gutter-lg justify-between sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-xl">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-3 px-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <StudyFlowLogo size={32} />
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface leading-tight whitespace-nowrap">
                StudyFlow
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                Study Planner
              </span>
            </div>
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = activePage === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-lg whitespace-nowrap truncate">
                      {item.label}
                    </span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full tabular-nums shrink-0 ${
                        active
                          ? 'bg-light-surface-container-lowest text-light-on-primary-container'
                          : 'bg-light-surface-container-high text-light-on-surface-variant'
                      }`}
                    >
                      <span className="font-label text-label-sm">{item.badge}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => handleNavigate('settings')}
          className="pt-gutter-md border-t border-light-outline-variant flex items-center gap-3 text-left hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
            <span className="font-label text-label-md">{initials}</span>
          </div>
          <div className="min-w-0">
            <p className="font-title text-title-sm text-light-on-surface truncate">
              {settings.fullName}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              {settings.program}
            </p>
          </div>
        </button>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0">{children}</main>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-light-on-surface/40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-nav-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
        >
          <div className="h-full w-72 bg-light-surface-container-low border-r border-light-outline-variant p-gutter-lg flex flex-col justify-between">
            <div>
              <header className="flex items-center justify-between mb-gutter-lg">
                <span id="mobile-nav-title" className="font-headline text-title-lg text-light-on-surface">
                  StudyFlow
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation"
                  className="w-9 h-9 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>

              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const active = activePage === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'text-light-on-surface-variant hover:bg-light-surface-container'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                        <span className="font-label text-label-lg whitespace-nowrap">
                          {item.label}
                        </span>
                      </span>
                      {item.badge !== undefined && (
                        <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant tabular-nums">
                          <span className="font-label text-label-sm">{item.badge}</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <span className="font-label text-label-md">{initials}</span>
              </div>
              <div className="min-w-0">
                <p className="font-title text-title-sm text-light-on-surface truncate">
                  {settings.fullName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {settings.program}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
