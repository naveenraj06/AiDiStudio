import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ActiveTab } from "./types";
import LandingPage from "./components/LandingPage";
import SignIn from "./components/SignIn";
import DashboardShell from "./components/DashboardShell";
import ProjectsView from "./components/ProjectsView";
import DashboardsView from "./components/DashboardsView";
import WidgetsView from "./components/WidgetsView";
import ApiLibView from "./components/ApiLibView";

// Initialize Tanstack React Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("landing");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedDashboardId, setSelectedDashboardId] = useState<string>("executive");

  const handleNavigateToDashboards = (projectId: string) => {
    setSelectedProjectId(projectId);
    setActiveTab("dashboards");
  };

  const handleNavigateToWidgets = (dashboardId: string) => {
    setSelectedDashboardId(dashboardId);
    setActiveTab("widgets");
  };

  const handleBackToProjects = () => {
    setSelectedProjectId(null);
    setActiveTab("projects");
  };

  // Render core views depending on navigation state
  const renderTabContent = () => {
    switch (activeTab) {
      case "projects":
        return <ProjectsView onNavigateToDashboards={handleNavigateToDashboards} />;
      case "dashboards":
        return (
          <DashboardsView
            projectId={selectedProjectId || "marketing"}
            onBackToProjects={handleBackToProjects}
            onNavigateToWidgets={handleNavigateToWidgets}
          />
        );
      case "widgets":
        return (
          <WidgetsView
            projectId={selectedProjectId || "marketing"}
            onBackToDashboards={() => setActiveTab("dashboards")}
          />
        );
      case "apilib":
        return <ApiLibView projectId={selectedProjectId || "marketing"} />;
      default:
        return <ProjectsView onNavigateToDashboards={handleNavigateToDashboards} />;
    }
  };

  if (activeTab === "landing") {
    return <LandingPage onNavigate={setActiveTab} />;
  }

  if (activeTab === "signin") {
    return <SignIn onNavigate={setActiveTab} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <DashboardShell 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        selectedProjectId={selectedProjectId}
        onBackToProjects={handleBackToProjects}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (selectedProjectId || "root")}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="w-full h-full"
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </DashboardShell>
    </QueryClientProvider>
  );
}
