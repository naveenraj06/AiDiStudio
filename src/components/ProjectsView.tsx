import React, { useState, useEffect } from "react";
import { FolderKanban, Search, Plus, MoreVertical, LayoutDashboard, ToyBrick, Calendar, Sparkles, Trash2, Archive, ArchiveRestore, Check, Filter } from "lucide-react";
import { Project } from "../types";

interface ProjectsViewProps {
  onNavigateToDashboards: (projectId: string) => void;
}

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "marketing",
    name: "Marketing Analytics",
    description: "Analyze campaign conversions, user signups, CPA, ad spend performance, and user retention.",
    dashboardsCount: 5,
    widgetsCount: 15,
    updatedAt: "Updated 2 days ago",
    isArchived: false,
  },
  {
    id: "sales",
    name: "Sales Performance",
    description: "Track enterprise pipelines, monthly recurring revenue (MRR), quota achievements, and sales velocities.",
    dashboardsCount: 3,
    widgetsCount: 10,
    updatedAt: "Updated 1 day ago",
    isArchived: false,
  },
  {
    id: "success",
    name: "Customer Success",
    description: "Measure customer churn rate, active usage levels, helpdesk ticket volumes, and NPS scoreboards.",
    dashboardsCount: 2,
    widgetsCount: 6,
    updatedAt: "Updated 3 days ago",
    isArchived: false,
  },
  {
    id: "product",
    name: "Product Metrics",
    description: "Core product analytics, active feature triggers, API latency distributions, and user session records.",
    dashboardsCount: 4,
    widgetsCount: 12,
    updatedAt: "Updated 5 days ago",
    isArchived: false,
  },
  {
    id: "finance",
    name: "Finance Overview",
    description: "General cashflows, balance sheets, operational expenditure (OpEx), burn rates, and financial forecasts.",
    dashboardsCount: 1,
    widgetsCount: 4,
    updatedAt: "Updated 1 week ago",
    isArchived: false,
  },
];

export default function ProjectsView({ onNavigateToDashboards }: ProjectsViewProps) {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem("projects_store");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return DEFAULT_PROJECTS;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "archived">("active");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");

  // Persist projects to localStorage
  useEffect(() => {
    localStorage.setItem("projects_store", JSON.stringify(projects));
  }, [projects]);

  // Sync dashboard and widget counts dynamically per project
  useEffect(() => {
    setProjects((prev) =>
      prev.map((project) => {
        // Count dashboards
        const savedDashboards = localStorage.getItem(`dashboards_${project.id}`);
        let dCount = project.dashboardsCount;
        if (savedDashboards) {
          try {
            dCount = JSON.parse(savedDashboards).length;
          } catch (e) {}
        }
        
        // Count widgets
        const savedWidgets = localStorage.getItem("widgets_store");
        let wCount = project.widgetsCount;
        if (savedWidgets) {
          try {
            const allWidgets = JSON.parse(savedWidgets);
            // In a real project, we can link widgets to specific dashboards within this project.
            // Let's count widgets currently mapped in localStorage for this project or default.
            wCount = allWidgets.filter((w: any) => w.projectId === project.id).length || allWidgets.length;
          } catch (e) {}
        }

        return {
          ...project,
          dashboardsCount: dCount,
          widgetsCount: wCount,
        };
      })
    );
  }, []);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const generatedId = newProjectName.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const finalId = projects.some((p) => p.id === generatedId)
      ? `${generatedId}-${Date.now().toString().slice(-4)}`
      : generatedId;

    const newProj: Project = {
      id: finalId,
      name: newProjectName.trim(),
      description: newProjectDesc.trim() || "No description provided.",
      dashboardsCount: 0,
      widgetsCount: 0,
      updatedAt: "Created just now",
      isArchived: false,
    };

    setProjects([newProj, ...projects]);
    setNewProjectName("");
    setNewProjectDesc("");
    setShowCreateModal(false);
  };

  const handleToggleArchive = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    const isArchivedNow = !project.isArchived;
    setProjects(
      projects.map((p) =>
        p.id === project.id ? { ...p, isArchived: isArchivedNow, updatedAt: "Updated just now" } : p
      )
    );
    setOpenMenuId(null);
  };

  const handleDeleteProject = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you absolutely sure you want to delete this project? All associated dashboards, widgets, and API request logs will be removed permanently.")) {
      setProjects(projects.filter((p) => p.id !== projectId));
      // Cleanup localStorage for this project
      localStorage.removeItem(`dashboards_${projectId}`);
      localStorage.removeItem(`project_apis_${projectId}`);
    }
    setOpenMenuId(null);
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === "archived") {
      return matchesSearch && p.isArchived === true;
    } else {
      return matchesSearch && !p.isArchived;
    }
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#fafafa] tracking-tight flex items-center gap-2">
            <FolderKanban className="w-5.5 h-5.5 text-[#3b82f6]" />
            Projects Workspace
          </h2>
          <p className="text-sm text-[#71717a] mt-1">
            Organize your analytics dashboards, reusable widget templates, and user-owned API catalogs inside unified workspaces.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all self-start cursor-pointer shadow-lg shadow-blue-500/20"
          id="create-project-btn"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-[#09090b] border border-[#27272a] p-4 rounded-xl">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 pl-10 pr-4 text-sm text-[#fafafa] placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#3b82f6] focus:border-[#3b82f6] transition-colors"
            placeholder="Search projects by name or description..."
            id="projects-search-input"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 text-[#71717a] text-xs font-semibold uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" />
            Filter:
          </div>
          <div className="flex bg-[#18181b] border border-[#27272a] rounded-lg p-1">
            <button
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === "active" ? "bg-[#3b82f6] text-white" : "text-[#71717a] hover:text-white"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter("archived")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === "archived" ? "bg-amber-500/25 text-amber-400 border border-amber-500/30" : "text-[#71717a] hover:text-white"
              }`}
            >
              Archived
            </button>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="group relative bg-[#09090b] border border-[#27272a] hover:border-[#3b82f6]/30 p-6 rounded-xl transition-all flex flex-col justify-between hover:shadow-xl hover:shadow-blue-500/5 cursor-pointer"
            onClick={() => onNavigateToDashboards(project.id)}
            id={`project-card-${project.id}`}
          >
            {/* Top row */}
            <div>
              <div className="flex justify-between items-start gap-4 mb-3">
                <div className="w-10 h-10 rounded-lg bg-[#1e1b4b] text-[#3b82f6] flex items-center justify-center font-bold text-sm border border-blue-500/10">
                  {project.name.substring(0, 2).toUpperCase()}
                </div>
                
                {/* 3-dot Actions Popover */}
                <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === project.id ? null : project.id);
                    }}
                    className={`p-1 rounded text-[#71717a] hover:text-[#fafafa] hover:bg-[#18181b] border ${
                      openMenuId === project.id ? "bg-zinc-850 border-zinc-700" : "border-transparent"
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {openMenuId === project.id && (
                    <>
                      <div 
                        className="fixed inset-0 z-30 cursor-default" 
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(null);
                        }}
                      />
                      <div 
                        className="absolute right-0 mt-1.5 w-44 bg-[#0c101b] border border-zinc-800 rounded-lg shadow-2xl py-1 z-40 text-left"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={(e) => handleToggleArchive(project, e)}
                          className="w-full px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center gap-2 transition-colors cursor-pointer text-left"
                        >
                          {project.isArchived ? (
                            <>
                              <ArchiveRestore className="w-3.5 h-3.5 text-amber-400" />
                              Restore Project
                            </>
                          ) : (
                            <>
                              <Archive className="w-3.5 h-3.5 text-zinc-400" />
                              Archive Project
                            </>
                          )}
                        </button>
                        <div className="border-t border-zinc-900 my-1" />
                        <button
                          onClick={(e) => handleDeleteProject(project.id, e)}
                          className="w-full px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 flex items-center gap-2 transition-colors cursor-pointer text-left"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          Delete Project
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <h3 className="text-base font-bold text-[#fafafa] group-hover:text-[#3b82f6] transition-colors mb-2">
                {project.name}
              </h3>
              <p className="text-xs text-[#71717a] leading-relaxed line-clamp-3 mb-6">
                {project.description}
              </p>
            </div>

            {/* Bottom details row */}
            <div className="border-t border-[#27272a] pt-4 flex items-center justify-between text-xs text-[#71717a] font-medium">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1" title="Dashboards count">
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#3b82f6]" />
                  {project.dashboardsCount}
                </span>
                <span className="flex items-center gap-1" title="Widgets count">
                  <ToyBrick className="w-3.5 h-3.5 text-emerald-500" />
                  {project.widgetsCount}
                </span>
              </div>
              <span className="flex items-center gap-1 text-[11px] text-[#71717a] font-mono">
                <Calendar className="w-3 h-3" />
                {project.updatedAt}
              </span>
            </div>
          </div>
        ))}

        {/* Create Project Empty State Card */}
        {statusFilter === "active" && (
          <div
            onClick={() => setShowCreateModal(true)}
            className="border-2 border-dashed border-[#27272a] hover:border-[#3b82f6]/30 bg-transparent rounded-xl p-6 flex flex-col items-center justify-center text-center group cursor-pointer transition-all hover:bg-zinc-900/10 min-h-[220px]"
            id="create-project-card-trigger"
          >
            <div className="w-12 h-12 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5 text-[#71717a] group-hover:text-[#3b82f6]" />
            </div>
            <span className="text-sm font-semibold text-[#fafafa] group-hover:text-[#3b82f6] transition-colors">
              Create New Project
            </span>
            <span className="text-xs text-[#71717a] mt-1 max-w-xs leading-relaxed">
              Provision a new workspace environment to store separate analytics datasets.
            </span>
          </div>
        )}
      </div>

      {projects.length === 0 || filteredProjects.length === 0 ? (
        <div className="text-center py-12 text-[#71717a] bg-[#09090b] border border-[#27272a] rounded-xl">
          No projects found in this tab. Click "New Project" to create one.
        </div>
      ) : null}

      {/* Create Project Modal Dialog */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#09090b] border border-[#27272a] rounded-xl overflow-hidden shadow-2xl animate-scale-up">
            <div className="px-6 py-5 border-b border-[#27272a] flex items-center justify-between bg-[#18181b]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#3b82f6]" />
                Create New Project
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#71717a] hover:text-[#fafafa] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase tracking-wider mb-2">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g., Enterprise Billing Insights"
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2.5 px-3.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#3b82f6] focus:border-[#3b82f6] transition-colors"
                  id="new-project-name-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase tracking-wider mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="A brief description of what this project monitors..."
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#3b82f6] focus:border-[#3b82f6] transition-colors resize-none"
                  id="new-project-desc-textarea"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#71717a] hover:text-white transition-colors cursor-pointer"
                  id="modal-cancel-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  id="modal-submit-btn"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
