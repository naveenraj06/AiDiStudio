import React, { useState, useEffect } from "react";
import {
  FolderKanban,
  LayoutDashboard,
  ToyBrick,
  LogOut,
  ChevronDown,
  X,
  Terminal,
  ArrowLeft,
  Briefcase
} from "lucide-react";
import { ActiveTab } from "../types";

interface DashboardShellProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  selectedProjectId: string | null;
  onBackToProjects: () => void;
  children: React.ReactNode;
}

export default function DashboardShell({
  activeTab,
  onTabChange,
  selectedProjectId,
  onBackToProjects,
  children
}: DashboardShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [projectName, setProjectName] = useState("Active Project");

  // Sync active project name from localStorage when selectedProjectId changes
  useEffect(() => {
    if (selectedProjectId) {
      const savedProjects = localStorage.getItem("projects_store");
      if (savedProjects) {
        try {
          const projs = JSON.parse(savedProjects);
          const matched = projs.find((p: any) => p.id === selectedProjectId);
          if (matched) {
            setProjectName(matched.name);
          }
        } catch (e) {}
      }
    }
  }, [selectedProjectId]);

  const handleTabChange = (tab: ActiveTab) => {
    onTabChange(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] font-sans flex relative overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-900/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-900/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Backdrop for Mobile Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - responsive sliding drawer on mobile, fixed sidebar on desktop */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-[#09090b] border-r border-[#27272a] flex flex-col z-40 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex shrink-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-[#27272a] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#3b82f6] rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="font-mono font-bold text-base text-white">Σ</span>
            </div>
            <div>
              <span className="font-sans font-bold text-sm tracking-tight text-[#fafafa] block">AiDi Studio</span>
              <span className="text-[10px] text-[#71717a] font-medium">Enterprise Analytics</span>
            </div>
          </div>
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-[#71717a] hover:text-[#fafafa] hover:bg-[#18181b] lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {/* Back button to projects when inside a project */}
          {selectedProjectId ? (
            <div className="mb-4">
              <button
                onClick={onBackToProjects}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-[#3b82f6] hover:bg-[#3b82f6]/5 border border-transparent hover:border-[#3b82f6]/10 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Projects
              </button>
              
              <div className="mt-4 px-3 py-2 rounded-lg bg-zinc-950/60 border border-zinc-900 flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-emerald-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase font-bold text-[#71717a] tracking-widest leading-none">Active Project</p>
                  <p className="text-xs font-bold text-[#fafafa] truncate mt-0.5" title={projectName}>{projectName}</p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="text-[10px] font-bold text-[#71717a] uppercase tracking-widest px-3 pt-2 mb-2">
            {selectedProjectId ? "Project Modules" : "Workspace"}
          </div>

          {selectedProjectId ? (
            /* Inside a project scope, show ONLY the 3 required pages */
            <>
              {[
                { id: "dashboards", label: "Dashboards", icon: LayoutDashboard },
                { id: "widgets", label: "Widget Templates", icon: ToyBrick },
                { id: "apilib", label: "API Library", icon: Terminal },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabChange(item.id as ActiveTab)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#1e1b4b] text-[#3b82f6] border border-blue-500/20 shadow-sm"
                        : "text-[#71717a] hover:text-[#fafafa] hover:bg-[#18181b] border border-transparent"
                    }`}
                    id={`sidebar-link-${item.id}`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#3b82f6]" : "text-[#71717a]"}`} />
                    {item.label}
                  </button>
                );
              })}
            </>
          ) : (
            /* Root level scope: show only the projects tab */
            <button
              onClick={() => handleTabChange("projects")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                activeTab === "projects"
                  ? "bg-[#1e1b4b] text-[#3b82f6] border border-blue-500/20 shadow-sm"
                  : "text-[#71717a] hover:text-[#fafafa] hover:bg-[#18181b] border border-transparent"
              }`}
              id="sidebar-link-projects"
            >
              <FolderKanban className="w-4 h-4 text-[#3b82f6]" />
              Projects
            </button>
          )}
        </nav>

        {/* Active Session Info */}
        <div className="p-4 border-t border-[#27272a] bg-[#18181b]/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center font-bold text-xs text-[#3b82f6]">
                AM
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#09090b]" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-xs font-semibold text-[#fafafa] truncate">Alex Morgan</span>
              <span className="block text-[10px] text-[#71717a] truncate">alex.morgan@company.com</span>
            </div>
          </div>
          <button
            onClick={() => handleTabChange("landing")}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#71717a] hover:text-rose-400 hover:bg-rose-500/5 border border-transparent hover:border-rose-500/10 transition-all cursor-pointer"
            id="sidebar-logout-btn"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <header className="h-14 bg-[#09090b] border-b border-[#27272a] px-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            {/* Hamburger Toggle Button for mobile screens */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-1.5 -ml-1 rounded-lg text-[#71717a] hover:text-[#fafafa] hover:bg-[#18181b] lg:hidden cursor-pointer"
              aria-label="Open sidebar menu"
            >
              <Briefcase className="w-5 h-5 text-[#3b82f6]" />
            </button>
            <h1 className="text-sm font-semibold tracking-tight text-[#fafafa] capitalize">
              {activeTab === "apilib" 
                ? "API Library" 
                : activeTab === "widgets" 
                  ? "Widget Templates" 
                  : activeTab}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Access Actions / User Panel dropdown */}
            <div className="relative group">
              <button 
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] text-xs text-[#d4d4d8] hover:text-white hover:bg-[#27272a] transition-colors"
                id="header-user-dropdown-btn"
              >
                <div className="w-5 h-5 rounded-full bg-[#3b82f6] flex items-center justify-center text-[9px] font-bold text-white">
                  AM
                </div>
                <span className="hidden sm:inline">Alex Morgan</span>
                <ChevronDown className="w-3 h-3 text-[#71717a]" />
              </button>
              {/* Simple dropdown menu on hover */}
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#09090b] border border-[#27272a] rounded-lg shadow-xl py-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all text-xs text-[#71717a]">
                <button onClick={() => handleTabChange("landing")} className="w-full text-left px-4 py-2 hover:bg-rose-950/10 hover:text-rose-400 transition-colors">Sign Out</button>
              </div>
            </div>
          </div>
        </header>

        {/* Content Panel Scroll */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 relative bg-[#09090b]">
          {children}
        </main>
      </div>
    </div>
  );
}
