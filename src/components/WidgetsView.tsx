import React, { useState, useEffect } from "react";
import {
  ToyBrick,
  Plus,
  Trash2,
  LineChart as LineIcon,
  BarChart as BarIcon,
  PieChart as DonutIcon,
  Table as TableIcon,
  ArrowLeft,
  Sparkles,
  Sliders,
  Database,
  Check,
  X,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Eye,
  Link as LinkIcon,
  HelpCircle,
  FileJson,
  Code
} from "lucide-react";
import { Widget } from "../types";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface WidgetsViewProps {
  projectId: string;
  onBackToDashboards: () => void;
}

interface TemplateApi {
  id: string;
  name: string;
  endpoint: string;
  method: "GET" | "POST";
  description: string;
  sampleResponse: any;
}

// Pre-seeded high-quality mock REST API templates for mapping
const SIMULATED_APIS: TemplateApi[] = [
  {
    id: "stripe-mrr",
    name: "Stripe Subscriptions Metric (Stripe Webhook)",
    endpoint: "/api/v1/stripe/mrr-stats",
    method: "GET",
    description: "Returns MRR metrics, subscriber growth percentages, and customer counts.",
    sampleResponse: {
      mrr: "$128,450",
      growth: "+14.8%",
      activeSubs: 842,
      lastSync: "2 minutes ago",
      trend: "up"
    }
  },
  {
    id: "sales-history",
    name: "Monthly Revenue History (REST API Pipeline)",
    endpoint: "/api/v1/sales/history",
    method: "GET",
    description: "Returns monthly recurring revenue, client signups, and churn records over time.",
    sampleResponse: [
      { month: "Jan", revenue: 12400, signups: 110, churn: 2 },
      { month: "Feb", revenue: 14500, signups: 140, churn: 1 },
      { month: "Mar", revenue: 18200, signups: 185, churn: 5 },
      { month: "Apr", revenue: 16100, signups: 155, churn: 3 },
      { month: "May", revenue: 21000, signups: 220, churn: 4 },
      { month: "Jun", revenue: 24500, signups: 265, churn: 2 }
    ]
  },
  {
    id: "ad-channels",
    name: "Marketing Acquisition Channels (Analytics Ingestion)",
    endpoint: "/api/v1/marketing/channels",
    method: "GET",
    description: "Segmented customer distribution by organic search, social ads, referral, and email.",
    sampleResponse: [
      { channel: "Organic Search", conversionValue: 480, spend: 0, color: "#4f46e5" },
      { channel: "Social Ads", conversionValue: 310, spend: 2400, color: "#3b82f6" },
      { channel: "Email Newsletter", conversionValue: 190, spend: 150, color: "#0d9488" },
      { channel: "Referral Program", conversionValue: 120, spend: 50, color: "#a855f7" }
    ]
  },
  {
    id: "enterprise-leads",
    name: "High Density Customer Ledger (CRM DB)",
    endpoint: "/api/v1/crm/leads",
    method: "GET",
    description: "Enterprise user profiles, industry categorization, LTV, and pipeline status.",
    sampleResponse: [
      { company: "Acme Corp", industry: "SaaS", status: "Active", ltv: 12400, country: "United States" },
      { company: "Globex Inc", industry: "Finance", status: "Active", ltv: 9800, country: "Germany" },
      { company: "Initech Solutions", industry: "Consulting", status: "Pending", ltv: 6500, country: "Japan" },
      { company: "Soylent Industries", industry: "Hardware", status: "Inactive", ltv: 4200, country: "Canada" },
      { company: "Umbrella Corp", industry: "Biotech", status: "Active", ltv: 18500, country: "United Kingdom" }
    ]
  }
];

// Helper to extract keys from any JSON payload
const extractKeys = (data: any): string[] => {
  if (!data) return [];
  if (Array.isArray(data)) {
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }
  return Object.keys(data);
};

export default function WidgetsView({ projectId, onBackToDashboards }: WidgetsViewProps) {
  // Load templates from localStorage
  const [widgets, setWidgets] = useState<Widget[]>(() => {
    const saved = localStorage.getItem("widgets_store");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure legacy widgets don't break, map them to current project if they don't have projectId
        return parsed.map((w: any) => ({
          ...w,
          projectId: w.projectId || projectId
        }));
      } catch (e) {}
    }

    // Default widgets populated in catalog
    return [
      {
        id: "default-mrr-card",
        name: "Stripe Revenue KPI",
        type: "kpi",
        dataSource: "Stripe MRR API",
        queryType: "GET /api/v1/stripe/mrr-stats",
        data: SIMULATED_APIS[0].sampleResponse,
        updatedAt: "Updated just now",
        apiEndpoint: "/api/v1/stripe/mrr-stats",
        apiMethod: "GET",
        projectId: projectId,
        config: {
          kpiValueKey: "mrr",
          kpiTrendKey: "growth",
          kpiTextKey: "activeSubs",
          accentColor: "indigo"
        },
        assignedDashboards: ["executive"]
      },
      {
        id: "default-sales-history",
        name: "Sales Over Time Chart",
        type: "line",
        dataSource: "REST Revenue Pipe",
        queryType: "GET /api/v1/sales/history",
        data: SIMULATED_APIS[1].sampleResponse,
        updatedAt: "Updated just now",
        apiEndpoint: "/api/v1/sales/history",
        apiMethod: "GET",
        projectId: projectId,
        config: {
          xAxisKey: "month",
          yAxisKey: "revenue",
          accentColor: "emerald"
        },
        assignedDashboards: ["executive", "sales"]
      },
      {
        id: "default-channels-donut",
        name: "Acquisitions Segment",
        type: "donut",
        dataSource: "Channels API",
        queryType: "GET /api/v1/marketing/channels",
        data: SIMULATED_APIS[2].sampleResponse,
        updatedAt: "Updated just now",
        apiEndpoint: "/api/v1/marketing/channels",
        apiMethod: "GET",
        projectId: projectId,
        config: {
          xAxisKey: "channel",
          yAxisKey: "conversionValue",
          accentColor: "violet"
        },
        assignedDashboards: ["marketing"]
      }
    ];
  });

  // Filter widgets for the current project
  const projectWidgets = widgets.filter(w => w.projectId === projectId);

  // Active link context if navigated from a Dashboard's Add button
  const [linkingDashboardId, setLinkingDashboardId] = useState<string | null>(null);
  const [linkingDashboardName, setLinkingDashboardName] = useState<string | null>(null);

  useEffect(() => {
    const dashId = localStorage.getItem("open_widget_library_for_dashboard");
    if (dashId) {
      setLinkingDashboardId(dashId);
      // Read dashboard title to show helpful alert
      const savedDashboards = localStorage.getItem(`dashboards_${projectId}`);
      if (savedDashboards) {
        try {
          const parsed = JSON.parse(savedDashboards);
          const matched = parsed.find((d: any) => d.id === dashId);
          if (matched) {
            setLinkingDashboardName(matched.name);
          }
        } catch (e) {}
      }
    }
  }, [projectId]);

  // Persist templates to localStorage
  useEffect(() => {
    localStorage.setItem("widgets_store", JSON.stringify(widgets));
  }, [widgets]);

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  // Wizard Designer states
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);

  // Wizard working fields
  const [wizardName, setWizardName] = useState("");
  const [selectedApiId, setSelectedApiId] = useState("");
  const [customApiEndpoint, setCustomApiEndpoint] = useState("");
  const [apiPayload, setApiPayload] = useState("");
  const [selectedType, setSelectedType] = useState<Widget["type"]>("line");
  
  // Suggested layouts from AI
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiNotes, setAiNotes] = useState("");

  // Selected API's parsed data & available keys
  const [activeApiData, setActiveApiData] = useState<any>(null);
  const [availableKeys, setAvailableKeys] = useState<string[]>([]);

  // Config mapping slots
  const [xAxisKey, setXAxisKey] = useState("");
  const [yAxisKey, setYAxisKey] = useState("");
  const [kpiValueKey, setKpiValueKey] = useState("");
  const [kpiTrendKey, setKpiTrendKey] = useState("");
  const [kpiTextKey, setKpiTextKey] = useState("");
  const [tableCols, setTableCols] = useState<{ key: string; label: string; checked: boolean }[]>([]);
  const [accentColor, setAccentColor] = useState<string>("indigo");

  // Load registered APIs from API Library
  const [customApis, setCustomApis] = useState<any[]>([]);
  useEffect(() => {
    const stored = localStorage.getItem(`project_apis_${projectId}`);
    if (stored) {
      try {
        setCustomApis(JSON.parse(stored));
      } catch (e) {}
    }
  }, [projectId, showWizard]);

  // Load specific API response when selected
  useEffect(() => {
    if (!selectedApiId) {
      setActiveApiData(null);
      setAvailableKeys([]);
      return;
    }

    // Check if it matches a template API
    const matchedTemplate = SIMULATED_APIS.find(a => a.id === selectedApiId);
    if (matchedTemplate) {
      setActiveApiData(matchedTemplate.sampleResponse);
      const keys = extractKeys(matchedTemplate.sampleResponse);
      setAvailableKeys(keys);
      // Auto-populate mapping defaults
      if (keys.length > 0) {
        setXAxisKey(keys[0] || "");
        setYAxisKey(keys[1] || keys[0] || "");
        setKpiValueKey(keys[0] || "");
        setKpiTrendKey(keys[1] || "");
        setKpiTextKey(keys[2] || "");
        setTableCols(keys.map(k => ({ key: k, label: k.charAt(0).toUpperCase() + k.slice(1), checked: true })));
      }
    } else {
      // Check in custom APIs
      const matchedCustom = customApis.find(a => a.id === selectedApiId);
      if (matchedCustom) {
        try {
          const sample = matchedCustom.sampleResponse ? JSON.parse(matchedCustom.sampleResponse) : {};
          setActiveApiData(sample);
          const keys = extractKeys(sample);
          setAvailableKeys(keys);
          setXAxisKey(keys[0] || "");
          setYAxisKey(keys[1] || keys[0] || "");
          setKpiValueKey(keys[0] || "");
          setKpiTrendKey(keys[1] || "");
          setKpiTextKey(keys[2] || "");
          setTableCols(keys.map(k => ({ key: k, label: k.charAt(0).toUpperCase() + k.slice(1), checked: true })));
        } catch (e) {
          // If custom API has invalid response
          const defaultSample = { status: "success", data: [] };
          setActiveApiData(defaultSample);
          setAvailableKeys(["status"]);
        }
      }
    }
  }, [selectedApiId, customApis]);

  // Step 1: Proceed to Component Suggestion
  const handleProceedToStep2 = async () => {
    if (!selectedApiId) return;
    setWizardStep(2);
    setIsAiLoading(true);
    setAiSuggestions([]);

    const selectedApi = SIMULATED_APIS.find(a => a.id === selectedApiId) || customApis.find(a => a.id === selectedApiId);
    const endpointUrl = selectedApi ? selectedApi.endpoint : "/api/custom-endpoint";

    try {
      // Call standard Gemini Endpoint or trigger simulation with robust fallback
      const response = await fetch("/api/widget/ai-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          widgetGoal: `Build modular reusable UI templates from endpoint response schema for ${wizardName || "custom widget"}.`,
          apiEndpoint: endpointUrl,
          apiMethod: "GET",
          requestPayload: ""
        })
      });

      if (response.ok) {
        const resJson = await response.json();
        const suggestedType = resJson.componentSuggestion || "line";
        const reasoning = resJson.explanation || "Analyzed endpoint response array structures.";
        
        // Output suggestions list
        setAiSuggestions([
          {
            type: suggestedType,
            title: `${suggestedType.toUpperCase()} Visual Chart`,
            reasoning: reasoning,
            isAiPreferred: true
          },
          {
            type: "table",
            title: "Dense Data Table",
            reasoning: "Ideal for tabular exploration, custom sorting, and multi-key ledger representation.",
            isAiPreferred: false
          },
          {
            type: "kpi",
            title: "Single Value KPI Card",
            reasoning: "Best for highlighting summary stats, progress updates, or dynamic total figures.",
            isAiPreferred: false
          }
        ]);
        setAiNotes(reasoning);
        setSelectedType(suggestedType);
      } else {
        throw new Error("API suggests offline simulation");
      }
    } catch (e) {
      // Smart local static rules for layout suggestion
      const isArray = Array.isArray(activeApiData);
      const suggestions = [];

      if (isArray) {
        suggestions.push({
          type: "line",
          title: "Trend Line Chart",
          reasoning: "Excellent for visualizing metrics (revenue, signup logs) dynamically over continuous dimensions.",
          isAiPreferred: true
        });
        suggestions.push({
          type: "bar",
          title: "Categorical Bar Chart",
          reasoning: "Perfect for discrete acquisitions, conversions, or comparison distributions.",
          isAiPreferred: false
        });
        suggestions.push({
          type: "table",
          title: "Tabular Metrics Ledger",
          reasoning: "Optimal for dense list representation, enabling quick audit-ability of all JSON attributes.",
          isAiPreferred: false
        });
      } else {
        suggestions.push({
          type: "kpi",
          title: "Single Value KPI Card",
          reasoning: "Perfect fit! The API returns a single aggregated object containing scalar values suitable for massive display.",
          isAiPreferred: true
        });
        suggestions.push({
          type: "table",
          title: "Single Object Table",
          reasoning: "Best fallback to inspect individual fields as a flat key-value matrix.",
          isAiPreferred: false
        });
      }
      setAiSuggestions(suggestions);
      setSelectedType(suggestions[0].type as any);
      setAiNotes("Offline AI Analyzer matched key signatures and array payloads to identify suggestions.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Step 2: Proceed to Mapping
  const handleProceedToStep3 = (type: Widget["type"]) => {
    setSelectedType(type);
    setWizardStep(3);
  };

  // Step 3: Proceed to Live Preview
  const handleProceedToStep4 = () => {
    setWizardStep(4);
  };

  // Save/Create Widget Template
  const handleSaveTemplate = () => {
    if (!wizardName.trim()) {
      alert("Please provide a widget template name.");
      return;
    }

    const selectedApiObj = SIMULATED_APIS.find(a => a.id === selectedApiId) || customApis.find(a => a.id === selectedApiId);
    const endpointName = selectedApiObj ? selectedApiObj.endpoint : "/api/v1/unknown";

    const savedWidget: Widget = {
      id: editingWidgetId || `widget-${Date.now()}`,
      name: wizardName.trim(),
      type: selectedType,
      dataSource: selectedApiObj ? selectedApiObj.name : "Custom Database",
      queryType: `GET ${endpointName}`,
      data: activeApiData,
      updatedAt: "Updated just now",
      apiEndpoint: endpointName,
      apiMethod: "GET",
      projectId: projectId,
      config: {
        xAxisKey,
        yAxisKey,
        kpiValueKey,
        kpiTrendKey,
        kpiTextKey,
        tableCols: tableCols.filter(c => c.checked),
        accentColor
      },
      assignedDashboards: editingWidgetId ? (widgets.find(w => w.id === editingWidgetId)?.assignedDashboards || []) : []
    };

    if (editingWidgetId) {
      setWidgets(widgets.map(w => w.id === editingWidgetId ? savedWidget : w));
    } else {
      setWidgets([...widgets, savedWidget]);
    }

    // Reset and return
    setShowWizard(false);
    resetWizard();
  };

  const resetWizard = () => {
    setWizardStep(1);
    setEditingWidgetId(null);
    setWizardName("");
    setSelectedApiId("");
    setSelectedType("line");
    setAiSuggestions([]);
    setActiveApiData(null);
    setAvailableKeys([]);
    setXAxisKey("");
    setYAxisKey("");
    setKpiValueKey("");
    setKpiTrendKey("");
    setKpiTextKey("");
    setTableCols([]);
    setAccentColor("indigo");
  };

  // Edit Template Launcher
  const handleEditTemplate = (widget: Widget) => {
    setEditingWidgetId(widget.id);
    setWizardName(widget.name);
    // Find matching API ID by matching endpoint
    const matchedApi = SIMULATED_APIS.find(a => a.endpoint === widget.apiEndpoint) || customApis.find(a => a.endpoint === widget.apiEndpoint);
    setSelectedApiId(matchedApi ? matchedApi.id : "");
    setSelectedType(widget.type);
    
    // Config values
    if (widget.config) {
      setXAxisKey(widget.config.xAxisKey || "");
      setYAxisKey(widget.config.yAxisKey || "");
      setKpiValueKey(widget.config.kpiValueKey || "");
      setKpiTrendKey(widget.config.kpiTrendKey || "");
      setKpiTextKey(widget.config.kpiTextKey || "");
      setAccentColor(widget.config.accentColor || "indigo");
      
      if (widget.config.tableCols) {
        setTableCols(widget.config.tableCols);
      }
    }
    
    setShowWizard(true);
    setWizardStep(3); // Skip directly to mapping edit
  };

  // Delete Template
  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this widget template? It will be removed from all linked dashboards.")) {
      setWidgets(widgets.filter(w => w.id !== id));
    }
  };

  // Link / Assign Template directly from ingress
  const handleAssignToDashboard = (widget: Widget, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!linkingDashboardId) return;

    // Add dashboard ID to the widget's assignedDashboards list
    const currentAssigned = widget.assignedDashboards || [];
    if (!currentAssigned.includes(linkingDashboardId)) {
      const updatedWidgets = widgets.map(w => {
        if (w.id === widget.id) {
          return {
            ...w,
            assignedDashboards: [...currentAssigned, linkingDashboardId]
          };
        }
        return w;
      });
      setWidgets(updatedWidgets);
      localStorage.setItem("widgets_store", JSON.stringify(updatedWidgets));
    }

    // Clean linking state & navigate back
    localStorage.removeItem("open_widget_library_for_dashboard");
    onBackToDashboards();
  };

  // Color mapper for preview style blocks
  const ACCENT_MAP: Record<string, { hex: string; bg: string; border: string; text: string }> = {
    indigo: { hex: "#4f46e5", bg: "bg-indigo-500/10", border: "border-indigo-500/20", text: "text-indigo-400" },
    emerald: { hex: "#10b981", bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400" },
    violet: { hex: "#8b5cf6", bg: "bg-violet-500/10", border: "border-violet-500/20", text: "text-violet-400" },
    amber: { hex: "#f59e0b", bg: "bg-amber-500/10", border: "border-amber-500/20", text: "text-amber-400" },
    rose: { hex: "#f43f5e", bg: "bg-rose-500/10", border: "border-rose-500/20", text: "text-rose-400" },
    cyan: { hex: "#06b6d4", bg: "bg-cyan-500/10", border: "border-cyan-500/20", text: "text-cyan-400" }
  };

  // Dynamic visual layout rendering for previews
  const renderMappedComponent = (type: Widget["type"], data: any, config: any, colorId: string) => {
    const actColor = ACCENT_MAP[colorId] || ACCENT_MAP.indigo;
    const isArray = Array.isArray(data);

    if (!data) {
      return (
        <div className="flex flex-col items-center justify-center p-6 bg-zinc-950/40 rounded-lg border border-zinc-800 text-zinc-500">
          <AlertCircle className="w-8 h-8 text-zinc-600 mb-2" />
          <span className="text-xs">No active API data to plot. Check Step 1.</span>
        </div>
      );
    }

    switch (type) {
      case "line": {
        const xKey = config.xAxisKey || availableKeys[0] || "month";
        const yKey = config.yAxisKey || availableKeys[1] || "revenue";
        const chartData = isArray ? data : [];

        return (
          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey={xKey} stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  labelStyle={{ color: "#71717a", fontSize: "10px" }}
                  itemStyle={{ color: "#fafafa", fontSize: "11px" }}
                />
                <Line type="monotone" dataKey={yKey} stroke={actColor.hex} strokeWidth={2.5} dot={{ r: 3, fill: actColor.hex }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      }
      case "bar": {
        const xKey = config.xAxisKey || availableKeys[0] || "month";
        const yKey = config.yAxisKey || availableKeys[1] || "revenue";
        const chartData = isArray ? data : [];

        return (
          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey={xKey} stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                  labelStyle={{ color: "#71717a", fontSize: "10px" }}
                  itemStyle={{ color: "#fafafa", fontSize: "11px" }}
                />
                <Bar dataKey={yKey} fill={actColor.hex} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );
      }
      case "donut": {
        const xKey = config.xAxisKey || availableKeys[0] || "channel";
        const yKey = config.yAxisKey || availableKeys[1] || "conversionValue";
        const pieData = isArray ? data : [];
        const themeColors = [
          actColor.hex,
          `${actColor.hex}dd`,
          `${actColor.hex}aa`,
          `${actColor.hex}77`,
          `${actColor.hex}44`
        ];

        return (
          <div className="h-44 w-full flex items-center justify-center pt-2">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey={yKey} nameKey={xKey} cx="50%" cy="50%" innerRadius={28} outerRadius={42}>
                    {pieData.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={themeColors[index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 text-[10px] text-[#71717a] space-y-1 overflow-y-auto max-h-full">
              {pieData.slice(0, 4).map((entry: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center pr-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: themeColors[idx % 5] }} />
                    <span className="truncate">{entry[xKey] || "N/A"}</span>
                  </span>
                  <span className="font-semibold text-[#fafafa]">{entry[yKey] || 0}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }
      case "kpi": {
        const valKey = config.kpiValueKey || "mrr";
        const trend = config.kpiTrendKey || "growth";
        const textK = config.kpiTextKey || "activeSubs";

        const val = !isArray ? (data[valKey] || "$0") : "$0";
        const trendVal = !isArray ? (data[trend] || "+0%") : "+0%";
        const textVal = !isArray ? (data[textK] || "Metric Details") : "Aggregate Metric";

        const isPositive = String(trendVal).startsWith("+");

        return (
          <div className="h-44 flex flex-col justify-center bg-[#18181b]/20 px-6 rounded-xl border border-[#27272a]/30">
            <span className="text-3xl font-bold font-mono tracking-tight" style={{ color: actColor.hex }}>
              {String(val)}
            </span>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isPositive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                {String(trendVal)}
              </span>
              <span className="text-[10px] text-zinc-400 truncate">
                {String(textVal)}
              </span>
            </div>
          </div>
        );
      }
      case "table": {
        const cols = config.tableCols || [];
        const tableData = isArray ? data.slice(0, 4) : [data];

        if (cols.length === 0) {
          return (
            <div className="h-44 flex items-center justify-center text-[10px] text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
              No columns selected in mapping.
            </div>
          );
        }

        return (
          <div className="h-44 overflow-y-auto border border-zinc-900 rounded-lg bg-[#0a0a0c]">
            <table className="w-full text-left text-[10px]">
              <thead className="bg-[#141416] text-[#71717a] font-bold uppercase tracking-wider sticky top-0">
                <tr>
                  {cols.map((c: any) => (
                    <th key={c.key} className="px-3 py-2 border-b border-zinc-800">{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-zinc-300">
                {tableData.map((row: any, rIdx: number) => (
                  <tr key={rIdx} className="hover:bg-zinc-950/40">
                    {cols.map((c: any) => (
                      <td key={c.key} className="px-3 py-1.5 truncate max-w-[120px]">{String(row[c.key] !== undefined ? row[c.key] : "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      default:
        return <div className="text-xs text-zinc-400">Map a visualization element</div>;
    }
  };

  // Filter lists by search query
  const filteredTemplates = projectWidgets.filter(w =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.queryType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Dashboard link notification ingress */}
      {linkingDashboardId && (
        <div className="bg-[#1e1b4b]/50 border border-blue-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1e1b4b] border border-blue-500/30 flex items-center justify-center text-[#3b82f6]">
              <LinkIcon className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Ingress: Linking Reusable Component to Dashboard</p>
              <p className="text-[11px] text-zinc-400">
                You came from <span className="text-white font-semibold">"{linkingDashboardName}"</span>. Select any template below to add it instantly.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                localStorage.removeItem("open_widget_library_for_dashboard");
                setLinkingDashboardId(null);
                setLinkingDashboardName(null);
              }}
              className="px-3 py-1.5 text-[10px] font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg cursor-pointer transition-colors"
            >
              Cancel Link
            </button>
          </div>
        </div>
      )}

      {/* Main Catalog View (If not in wizard) */}
      {!showWizard ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <ToyBrick className="w-6 h-6 text-[#3b82f6]" />
                Reusable Widget Templates
              </h2>
              <p className="text-sm text-[#71717a] mt-1">
                Design custom visual cards and charts, perform interactive API schema-mapping, and save them to reuse anywhere.
              </p>
            </div>
            <button
              onClick={() => {
                resetWizard();
                setShowWizard(true);
              }}
              className="bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all self-start cursor-pointer shadow-lg shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              New Widget Template
            </button>
          </div>

          {/* Search bar */}
          <div className="bg-[#09090b] border border-[#27272a] p-4 rounded-xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-4 text-sm text-white placeholder-[#71717a] focus:outline-none focus:ring-1 focus:ring-[#3b82f6] focus:border-[#3b82f6] transition-colors"
              placeholder="Search component templates by title, API paths..."
            />
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((widget) => {
              const accentCol = widget.config?.accentColor || "indigo";
              return (
                <div
                  key={widget.id}
                  className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700/80 transition-all group hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#3b82f6] bg-[#1e1b4b]/40 border border-blue-500/15 px-2 py-0.5 rounded">
                        {widget.type} component
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleEditTemplate(widget)}
                          className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                          title="Edit Schema Mapping"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteTemplate(widget.id, e)}
                          className="p-1 rounded text-rose-400/80 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                          title="Delete Template"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-white group-hover:text-[#3b82f6] transition-colors mb-1 truncate">
                      {widget.name}
                    </h3>
                    
                    <div className="flex items-center gap-1.5 text-[10px] text-[#71717a] font-mono truncate mb-4">
                      <Database className="w-3 h-3 text-zinc-600" />
                      {widget.queryType}
                    </div>

                    {/* Live Preview Block inside catalog! */}
                    <div className="my-2 bg-[#141416]/40 p-3 rounded-lg border border-zinc-900/50">
                      {renderMappedComponent(widget.type, widget.data, widget.config || {}, accentCol)}
                    </div>
                  </div>

                  {/* Add action row */}
                  <div className="mt-4 pt-4 border-t border-zinc-900 flex items-center justify-between text-[11px] text-[#71717a]">
                    <span>Saved {widget.updatedAt}</span>
                    
                    {linkingDashboardId ? (
                      <button
                        onClick={(e) => handleAssignToDashboard(widget, e)}
                        className="px-2.5 py-1 text-xs font-bold bg-[#3b82f6]/10 text-[#3b82f6] hover:bg-[#3b82f6] hover:text-white border border-[#3b82f6]/20 hover:border-transparent rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Link to Dashboard
                      </button>
                    ) : (
                      <div className="text-[10px] text-zinc-600 italic">
                        {widget.assignedDashboards?.length || 0} active links
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Empty state launch trigger */}
            <div
              onClick={() => {
                resetWizard();
                setShowWizard(true);
              }}
              className="border-2 border-dashed border-[#27272a] hover:border-[#3b82f6]/30 bg-transparent rounded-xl p-6 flex flex-col items-center justify-center text-center group cursor-pointer transition-all hover:bg-zinc-900/10 min-h-[300px]"
            >
              <div className="w-10 h-10 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Plus className="w-4 h-4 text-[#71717a] group-hover:text-[#3b82f6]" />
              </div>
              <span className="text-xs font-semibold text-white group-hover:text-[#3b82f6] transition-colors">
                Create Modular Template
              </span>
              <span className="text-[10px] text-[#71717a] mt-1 max-w-[200px] leading-relaxed">
                Connect your custom APIs to visual chart components via clean schemas.
              </span>
            </div>
          </div>
        </>
      ) : (
        /* Dynamic Multi-Step Wizard Designer Screen */
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowWizard(false)}
                className="p-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {editingWidgetId ? `Modify Mapping: ${wizardName}` : "Widget Template Designer"}
                </h2>
                <p className="text-xs text-[#71717a] mt-0.5">
                  Follow the step-by-step assistant to bind your custom API schemas to visual layouts.
                </p>
              </div>
            </div>
            
            {/* Step indicators */}
            <div className="flex items-center gap-1 sm:gap-2">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                      wizardStep === step
                        ? "bg-[#3b82f6] border-[#3b82f6] text-white"
                        : wizardStep > step
                        ? "bg-emerald-950 border-emerald-500/30 text-emerald-400"
                        : "bg-zinc-900 border-zinc-800 text-zinc-500"
                    }`}
                  >
                    {wizardStep > step ? <Check className="w-3 h-3" /> : step}
                  </div>
                  {step < 4 && <div className={`w-3 sm:w-6 h-[1px] ${wizardStep > step ? "bg-emerald-500/20" : "bg-zinc-850"}`} />}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN: ACTIVE STEP PANEL */}
            <div className="lg:col-span-7 bg-[#09090b] border border-[#27272a] rounded-xl p-6 space-y-6">
              
              {/* STEP 1: SELECT API SOURCE */}
              {wizardStep === 1 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-[#3b82f6]" />
                      Step 1: Choose Source API
                    </h3>
                    <p className="text-xs text-[#71717a] mt-0.5">
                      Identify which JSON data pipeline provides the raw metrics for this component.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Template Name (For Catalog)
                    </label>
                    <input
                      type="text"
                      value={wizardName}
                      onChange={(e) => setWizardName(e.target.value)}
                      placeholder="e.g. Active Subscriber Growth"
                      className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3b82f6]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Select From Connected Data Sources
                    </label>
                    <select
                      value={selectedApiId}
                      onChange={(e) => setSelectedApiId(e.target.value)}
                      className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3b82f6] cursor-pointer"
                    >
                      <option value="">-- Choose Data Pipeline --</option>
                      {/* Custom APIs from API Lib */}
                      {customApis.length > 0 && (
                        <optgroup label="Custom API Library (User Saved)">
                          {customApis.map(a => (
                            <option key={a.id} value={a.id}>{a.name} ({a.endpoint})</option>
                          ))}
                        </optgroup>
                      )}
                      {/* Preseeded Sandbox APIs */}
                      <optgroup label="Simulated Sandbox Endpoints (Mock Templates)">
                        {SIMULATED_APIS.map(a => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  {/* Dynamic payload and Response visualizer */}
                  {selectedApiId && (
                    <div className="space-y-2 animate-fade-in pt-2">
                      <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        <span>Live Endpoint JSON schema payload preview</span>
                        <span className="text-[#3b82f6]">GET {(SIMULATED_APIS.find(a => a.id === selectedApiId) || customApis.find(a => a.id === selectedApiId))?.endpoint}</span>
                      </div>
                      
                      <div className="bg-[#141416] border border-zinc-900 rounded-lg p-3 max-h-40 overflow-y-auto text-[10px] font-mono text-zinc-300">
                        <pre>{JSON.stringify(activeApiData, null, 2)}</pre>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-zinc-900 flex justify-end">
                    <button
                      onClick={handleProceedToStep2}
                      disabled={!selectedApiId || !wizardName.trim()}
                      className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-30 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                    >
                      Analyze Schema with AI
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: AI COMPONENT RECOMMENDER */}
              {wizardStep === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Step 2: AI Component Suggestions
                    </h3>
                    <p className="text-xs text-[#71717a] mt-0.5">
                      The AI analyzed your API endpoint response payload. Select a layout suggestion:
                    </p>
                  </div>

                  {isAiLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center space-y-4">
                      <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
                      <div className="text-center">
                        <p className="text-xs font-semibold text-white">AI Agent Parsing Endpoint Payload...</p>
                        <p className="text-[10px] text-zinc-500 mt-1">Interpreting structural contracts and identifying plot coordinates</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3.5">
                        {aiSuggestions.map((s, idx) => {
                          const Icon = s.type === "line" ? LineIcon : s.type === "bar" ? BarIcon : s.type === "donut" ? DonutIcon : s.type === "kpi" ? Sliders : TableIcon;
                          return (
                            <div
                              key={idx}
                              onClick={() => handleProceedToStep3(s.type)}
                              className={`p-4 rounded-xl border text-left cursor-pointer transition-all hover:-translate-y-0.5 flex items-start gap-4 ${
                                s.isAiPreferred
                                  ? "bg-[#1e1b4b]/20 border-blue-500/30 hover:border-blue-500/60"
                                  : "bg-[#141416]/40 border-zinc-850 hover:border-zinc-700"
                              }`}
                            >
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                s.isAiPreferred ? "bg-[#1e1b4b] text-[#3b82f6]" : "bg-zinc-900 text-zinc-400"
                              }`}>
                                <Icon className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-bold text-white">{s.title}</h4>
                                  {s.isAiPreferred && (
                                    <span className="text-[8px] uppercase tracking-wider font-extrabold bg-blue-500 text-white px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                                      <Sparkles className="w-2 h-2 fill-white" />
                                      AI Preferred
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">{s.reasoning}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* AI notes summary box */}
                      <div className="p-3.5 bg-zinc-950/60 border border-zinc-900 rounded-lg flex gap-2.5 items-start">
                        <Code className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                        <div className="min-w-0 text-[10px] text-zinc-400 font-mono leading-relaxed">
                          <p className="text-zinc-300 font-bold uppercase text-[9px] mb-1">Analyzer Telemetry:</p>
                          {aiNotes}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-zinc-900 flex justify-between">
                        <button
                          onClick={() => setWizardStep(1)}
                          className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: DYNAMIC SCHEMA MAPPING */}
              {wizardStep === 3 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-emerald-400" />
                      Step 3: Interactive Schema Mapping
                    </h3>
                    <p className="text-xs text-[#71717a] mt-0.5">
                      Map the keys returned by your API schema directly onto the visual slots of your selected component.
                    </p>
                  </div>

                  {/* Rendering specific mapping selectors depending on component selection */}
                  {(selectedType === "line" || selectedType === "bar" || selectedType === "donut") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                          Dimension Key (X-Axis / Labels)
                        </label>
                        <select
                          value={xAxisKey}
                          onChange={(e) => setXAxisKey(e.target.value)}
                          className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Choose Key --</option>
                          {availableKeys.map(k => (
                            <option key={k} value={k}>{k}</option>
                          ))}
                        </select>
                        <p className="text-[10px] text-zinc-500 mt-1">Accepts string categories (e.g. "month", "channel").</p>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                          Metric Value Key (Y-Axis)
                        </label>
                        <select
                          value={yAxisKey}
                          onChange={(e) => setYAxisKey(e.target.value)}
                          className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Choose Key --</option>
                          {availableKeys.map(k => (
                            <option key={k} value={k}>{k}</option>
                          ))}
                        </select>
                        <p className="text-[10px] text-zinc-500 mt-1">Accepts plot numbers (e.g. "revenue", "count").</p>
                      </div>
                    </div>
                  )}

                  {selectedType === "kpi" && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                          Main Metric Value
                        </label>
                        <select
                          value={kpiValueKey}
                          onChange={(e) => setKpiValueKey(e.target.value)}
                          className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Choose Key --</option>
                          {availableKeys.map(k => (
                            <option key={k} value={k}>{k}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                          Trend indicator key
                        </label>
                        <select
                          value={kpiTrendKey}
                          onChange={(e) => setKpiTrendKey(e.target.value)}
                          className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Choose Key --</option>
                          {availableKeys.map(k => (
                            <option key={k} value={k}>{k}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                          Secondary details/sync
                        </label>
                        <select
                          value={kpiTextKey}
                          onChange={(e) => setKpiTextKey(e.target.value)}
                          className="w-full bg-[#18181b] border border-[#27272a] rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Choose Key --</option>
                          {availableKeys.map(k => (
                            <option key={k} value={k}>{k}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {selectedType === "table" && (
                    <div className="space-y-4">
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Configure Table Columns & Header Labels
                      </label>
                      
                      <div className="border border-zinc-900 rounded-lg overflow-hidden bg-[#0c0c0e]">
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-[#141416] text-[#71717a] font-bold">
                            <tr className="border-b border-zinc-850">
                              <th className="px-4 py-2 w-16 text-center">Include</th>
                              <th className="px-4 py-2">Response Key</th>
                              <th className="px-4 py-2">Column Display Label</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-900 text-zinc-300">
                            {tableCols.map((col, idx) => (
                              <tr key={col.key} className="hover:bg-zinc-900/30">
                                <td className="px-4 py-2 text-center">
                                  <input
                                    type="checkbox"
                                    checked={col.checked}
                                    onChange={(e) => {
                                      const updated = [...tableCols];
                                      updated[idx].checked = e.target.checked;
                                      setTableCols(updated);
                                    }}
                                    className="rounded border-zinc-800 bg-[#18181b] text-[#3b82f6] focus:ring-0 cursor-pointer w-3.5 h-3.5"
                                  />
                                </td>
                                <td className="px-4 py-2 font-mono text-zinc-400">{col.key}</td>
                                <td className="px-4 py-2">
                                  <input
                                    type="text"
                                    value={col.label}
                                    onChange={(e) => {
                                      const updated = [...tableCols];
                                      updated[idx].label = e.target.value;
                                      setTableCols(updated);
                                    }}
                                    className="bg-[#141416] border border-zinc-800 rounded px-2 py-0.5 text-[11px] w-full text-white focus:outline-none"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-zinc-900 flex justify-between">
                    <button
                      onClick={() => setWizardStep(2)}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleProceedToStep4}
                      className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                    >
                      Configure Layout & Accent
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: SAVE OPTIONS & ACCENTS */}
              {wizardStep === 4 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-violet-400" />
                      Step 4: Layout & Accent Theme
                    </h3>
                    <p className="text-xs text-[#71717a] mt-0.5">
                      Personalize the component's color palette and complete setup.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2.5">
                      Pick Visual Neon Accent Color
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {Object.keys(ACCENT_MAP).map((colorKey) => {
                        const style = ACCENT_MAP[colorKey];
                        const isSelected = accentColor === colorKey;
                        return (
                          <button
                            key={colorKey}
                            type="button"
                            onClick={() => setAccentColor(colorKey)}
                            className={`p-2 rounded-lg border text-[10px] font-bold capitalize flex items-center justify-between transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#1e1b4b] border-blue-500 text-white"
                                : "bg-[#18181b] border-zinc-850 text-zinc-400 hover:border-zinc-700"
                            }`}
                          >
                            <span className="truncate">{colorKey}</span>
                            <span className={`w-2 h-2 rounded-full shrink-0`} style={{ backgroundColor: style.hex }} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-zinc-900 flex justify-between">
                    <button
                      onClick={() => setWizardStep(3)}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSaveTemplate}
                      className="px-4.5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      Save & Register Widget
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: DYNAMIC LIVE PREVIEW */}
            <div className="lg:col-span-5 bg-[#09090b]/80 border border-[#27272a]/60 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-blue-500" />
                    Dynamic Live Preview
                  </h3>
                  <span className="text-[10px] text-zinc-500 font-mono">accent: {accentColor}</span>
                </div>

                {/* Simulated mapped layout */}
                <div className="bg-[#141416] rounded-xl p-5 border border-zinc-850/80 hover:shadow-2xl transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-[#3b82f6] bg-[#1e1b4b]/50 border border-blue-500/20 px-2 py-0.5 rounded-md">
                      {selectedType} preview
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">Mapped</span>
                  </div>

                  <h4 className="text-xs font-bold text-white mb-2 truncate">
                    {wizardName || "Widget Title Placeholder"}
                  </h4>

                  {/* Render mapping preview */}
                  <div className="mt-2">
                    {renderMappedComponent(
                      selectedType,
                      activeApiData,
                      {
                        xAxisKey,
                        yAxisKey,
                        kpiValueKey,
                        kpiTrendKey,
                        kpiTextKey,
                        tableCols: tableCols.filter(c => c.checked)
                      },
                      accentColor
                    )}
                  </div>
                </div>
              </div>

              {/* Helpful tips card */}
              <div className="mt-6 p-4 bg-zinc-950/40 border border-zinc-900 rounded-lg flex items-start gap-2.5">
                <HelpCircle className="w-4.5 h-4.5 text-zinc-500 shrink-0 mt-0.5" />
                <div className="text-[10px] text-zinc-400 leading-relaxed space-y-1">
                  <p className="text-zinc-300 font-bold uppercase text-[9px]">Binding tips:</p>
                  <p>• Chart mapping requires categorical keys for dimensions and numeric fields for values.</p>
                  <p>• KPI Cards are mapped against scalar keys on single object responses.</p>
                  <p>• Saved Widget Templates will instantly appear inside your dashboard selector.</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline minimalist chevron right icon
function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
