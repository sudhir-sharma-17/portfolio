import React, { useState } from 'react';
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Cpu,
  Award,
  Briefcase,
  GraduationCap,
  Share2,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Database,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { isSupabaseConfigured } from '../services/supabase';

export type AdminTab =
  | 'dashboard'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'experience'
  | 'education'
  | 'social-links';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => void;
  onViewSite: () => void;
  userEmail?: string;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeTab,
  onSelectTab,
  onLogout,
  onViewSite,
  userEmail,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const supabaseConnected = isSupabaseConfigured();

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects & Case Studies', icon: <FolderGit2 className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills', icon: <Cpu className="w-4 h-4" /> },
    { id: 'certifications', label: 'Certifications', icon: <Award className="w-4 h-4" /> },
    { id: 'experience', label: 'Experience', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'education', label: 'Education', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'social-links', label: 'Social Links', icon: <Share2 className="w-4 h-4" /> },
  ];

  const handleNavClick = (tab: AdminTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-primary flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between p-4 bg-surface border-b border-border sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-accent/20 border border-accent/40 flex items-center justify-center text-accent-light font-bold text-xs">
            SS
          </div>
          <div>
            <span className="text-sm font-bold tracking-wider text-white">SUDHIR CMS</span>
            <span className="text-[10px] font-mono text-primary-dim block">ADMIN DASHBOARD</span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded bg-surface-elevated border border-border text-primary-muted hover:text-white"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 md:static ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/40 flex items-center justify-center text-accent-light font-bold text-sm">
                SS
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-wider text-white uppercase">
                  SUDHIR CMS
                </h1>
                <span className="text-[10px] font-mono text-primary-dim uppercase tracking-widest">
                  PORTFOLIO ADMIN
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-primary-muted hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Connection Status Indicator */}
          <div className="px-6 py-3 border-b border-border/50 bg-background/50 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-primary-dim" />
              <span className="text-primary-dim text-[11px]">Backend:</span>
            </div>
            {supabaseConnected ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                <CheckCircle2 className="w-3 h-3" /> Live DB
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-400" title="Using local mock/storage mode. Configure .env with Supabase credentials for live sync.">
                <AlertCircle className="w-3 h-3" /> Fallback Mode
              </span>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5" aria-label="Admin Navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wider transition-all uppercase ${
                    active
                      ? 'bg-accent/20 text-white border border-accent/40 shadow-sm'
                      : 'text-primary-muted hover:text-white hover:bg-surface-elevated'
                  }`}
                >
                  <span className={active ? 'text-accent-light' : 'text-primary-dim'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer & Actions */}
        <div className="p-4 border-t border-border space-y-3 bg-surface-subtle">
          <button
            onClick={onViewSite}
            className="w-full flex items-center justify-between px-3 py-2 rounded bg-surface border border-border text-xs font-mono text-primary-muted hover:text-white hover:border-primary-dim transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <span>VIEW WEBSITE</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-accent-light" />
          </button>

          <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
            <div className="truncate pr-2">
              <span className="text-[10px] font-mono text-primary-dim block uppercase">Logged in as</span>
              <span className="text-xs font-mono text-white truncate block max-w-[140px]">
                {userEmail || 'Admin'}
              </span>
            </div>

            <button
              onClick={onLogout}
              className="p-2 rounded bg-red-950/40 border border-red-800/40 text-red-400 hover:bg-red-900/60 hover:text-red-200 transition-colors"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop on mobile */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-sm"
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header for Desktop */}
        <div className="hidden md:flex items-center justify-between px-8 py-4 bg-surface/50 border-b border-border backdrop-blur-md sticky top-0 z-30">
          <div>
            <span className="text-xs font-mono text-accent-light uppercase tracking-widest">
              CMS DASHBOARD / {activeTab.toUpperCase().replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onViewSite}
              className="inline-flex items-center gap-1.5 text-xs font-mono tracking-wider text-primary hover:text-white bg-surface hover:bg-surface-elevated border border-border px-3 py-1.5 rounded-md transition-colors"
            >
              <span>OPEN PUBLIC SITE</span>
              <ExternalLink className="w-3 h-3 text-accent-light" />
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
