import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Send,
  Copy,
  Check,
  FileCode,
  Sparkles,
  LayoutDashboard,
  ToyBrick,
  Terminal,
  FolderOpen,
  Info,
  Layers,
  HelpCircle,
  Database,
  ArrowRight,
  RefreshCw,
  Search,
  ExternalLink,
  Code
} from "lucide-react";
import { Widget, Dashboard } from "../types";

interface ApiRequest {
  id: string;
  name: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  url: string;
  headers: { key: string; value: string }[];
  params: { key: string; value: string }[];
  body: string;
  mockResponse: string;
  category: string;
  description: string;
}

const DEFAULT_REQUESTS: ApiRequest[] = [
  {
    id: "get-sales",
    name: "Get Sales Analytics",
    method: "GET",
    url: "/api/analytics/sales",
    headers: [
      { key: "Authorization", value: "Bearer token123" },
      { key: "Accept", value: "application/json" }
    ],
    params: [
      { key: "period", value: "30d" },
      { key: "interval", value: "daily" }
    ],
    body: "",
    mockResponse: JSON.stringify([
      { "name": "Mon", "sales": 4000, "revenue": 2400 },
      { "name": "Tue", "sales": 3000, "revenue": 1398 },
      { "name": "Wed", "sales": 2000, "revenue": 9800 },
      { "name": "Thu", "sales": 2780, "revenue": 3908 },
      { "name": "Fri", "sales": 1890, "revenue": 4800 },
      { "name": "Sat", "sales": 2390, "revenue": 3800 },
      { "name": "Sun", "sales": 3490, "revenue": 4300 }
    ], null, 2),
    category: "Analytics",
    description: "Returns aggregated revenue and transaction volumes for active storefronts."
  },
  {
    id: "get-metrics",
    name: "Fetch Stripe KPIs",
    method: "GET",
    url: "/api/stripe/metrics",
    headers: [
      { key: "Content-Type", value: "application/json" }
    ],
    params: [],
    body: "",
    mockResponse: JSON.stringify({
      "amount": "$104,250",
      "trend": "+12.8%",
      "text": "Gross Volume Month-to-Date"
    }, null, 2),
    category: "Billing",
    description: "Fetches live Stripe payload containing total gross, user churn rate, and month-over-month growth."
  },
  {
    id: "post-product-volumes",
    name: "Query Product Sales",
    method: "POST",
    url: "/api/products/volumes",
    headers: [
      { key: "Content-Type", value: "application/json" }
    ],
    params: [],
    body: JSON.stringify({
      "categoryFilter": "all",
      "limit": 10
    }, null, 2),
    mockResponse: JSON.stringify([
      { "name": "Alpha Serum", "count": 1200 },
      { "name": "Beta Glow", "count": 940 },
      { "name": "Omega Hydration", "count": 620 },
      { "name": "Gamma Cream", "count": 480 },
      { "name": "Zeta Mask", "count": 310 }
    ], null, 2),
    category: "Inventory",
    description: "Retrieves breakdown of unit volumes sold by specific categories using advanced filtering."
  },
  {
    id: "get-geo",
    name: "User Country Split",
    method: "GET",
    url: "/api/geo/countries",
    headers: [],
    params: [],
    body: "",
    mockResponse: JSON.stringify([
      { "country": "United States", "percentage": 55 },
      { "country": "Germany", "percentage": 22 },
      { "country": "United Kingdom", "percentage": 13 },
      { "country": "Japan", "percentage": 10 }
    ], null, 2),
    category: "Demographics",
    description: "Compiles geographic IP logs into a neat percentage distribution list."
  },
  {
    id: "get-customers",
    name: "CRM Customers",
    method: "GET",
    url: "/api/crm/customers",
    headers: [],
    params: [],
    body: "",
    mockResponse: JSON.stringify([
      { "name": "Acme Corp", "industry": "SaaS", "status": "Active", "ltv": "$12,400" },
      { "name": "Globex Inc", "industry": "Finance", "status": "Active", "ltv": "$9,800" },
      { "name": "Intech Solutions", "industry": "Consulting", "status": "Pending", "ltv": "$6,500" },
      { "name": "Soylent Tech", "industry": "Hardware", "status": "Inactive", "ltv": "$4,200" }
    ], null, 2),
    category: "CRM",
    description: "Lists active B2B accounts currently tracked inside the enterprise pipeline."
  }
];

interface ApiLibViewProps {
  projectId?: string;
}

export default function ApiLibView({ projectId = "marketing" }: ApiLibViewProps) {
  // Store collection
  const [requests, setRequests] = useState<ApiRequest[]>(() => {
    const saved = localStorage.getItem("apilib_requests");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_REQUESTS;
  });

  const [activeReqId, setActiveReqId] = useState<string>(() => {
    return requests[0]?.id || "";
  });

  const activeReq = requests.find(r => r.id === activeReqId);

  // Form configurations
  const [reqName, setReqName] = useState("");
  const [reqMethod, setReqMethod] = useState<ApiRequest["method"]>("GET");
  const [reqUrl, setReqUrl] = useState("");
  const [headers, setHeaders] = useState<{ key: string; value: string }[]>([]);
  const [params, setParams] = useState<{ key: string; value: string }[]>([]);
  const [reqBody, setReqBody] = useState("");
  const [reqMock, setReqMock] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqCategory, setReqCategory] = useState("");

  // UI state
  const [activeConfigTab, setActiveConfigTab] = useState<"params" | "headers" | "body" | "mock">("params");
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<{
    status: number;
    statusText: string;
    timeMs: number;
    sizeKb: number;
    data: any;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);

  // Promoting to Dashboard state
  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [widgetTitle, setWidgetTitle] = useState("");
  const [widgetType, setWidgetType] = useState<Widget["type"]>("line");
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [selectedDashboardId, setSelectedDashboardId] = useState<string>("");
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Load Dashboards for prompt modal
  useEffect(() => {
    const saved = localStorage.getItem(`dashboards_${projectId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDashboards(parsed);
        if (parsed.length > 0) {
          setSelectedDashboardId(parsed[0].id);
        }
      } catch (e) {}
    } else {
      const savedGlobal = localStorage.getItem("dashboards_store");
      if (savedGlobal) {
        try {
          const parsed = JSON.parse(savedGlobal);
          setDashboards(parsed);
          if (parsed.length > 0) {
            setSelectedDashboardId(parsed[0].id);
          }
        } catch (e) {}
      }
    }
  }, [projectId]);

  // Save requests to localStorage whenever updated and sync with custom project APIs
  useEffect(() => {
    localStorage.setItem("apilib_requests", JSON.stringify(requests));
    
    // Convert to project_apis expected format
    const customApisFormat = requests.map(r => ({
      id: r.id,
      name: r.name,
      endpoint: r.url,
      method: r.method,
      description: r.description || "",
      sampleResponse: r.mockResponse // JSON string
    }));
    localStorage.setItem(`project_apis_${projectId}`, JSON.stringify(customApisFormat));
  }, [requests, projectId]);

  // Sync state whenever active request switches
  useEffect(() => {
    if (activeReq) {
      setReqName(activeReq.name);
      setReqMethod(activeReq.method);
      setReqUrl(activeReq.url);
      setHeaders(activeReq.headers || []);
      setParams(activeReq.params || []);
      setReqBody(activeReq.body || "");
      setReqMock(activeReq.mockResponse || "{}");
      setReqDesc(activeReq.description || "");
      setReqCategory(activeReq.category || "General");
      setSendResult(null);
      setErrorText(null);
    }
  }, [activeReqId]);

  // Add / Remove key-values
  const handleAddHeader = () => {
    setHeaders([...headers, { key: "", value: "" }]);
  };

  const handleUpdateHeader = (index: number, key: string, value: string) => {
    const updated = [...headers];
    updated[index] = { key, value };
    setHeaders(updated);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const handleAddParam = () => {
    setParams([...params, { key: "", value: "" }]);
  };

  const handleUpdateParam = (index: number, key: string, value: string) => {
    const updated = [...params];
    updated[index] = { key, value };
    setParams(updated);
  };

  const handleRemoveParam = (index: number) => {
    setParams(params.filter((_, i) => i !== index));
  };

  // Save changes to current request
  const handleSaveRequest = () => {
    if (!activeReqId) return;
    setRequests(prev =>
      prev.map(r => {
        if (r.id === activeReqId) {
          return {
            ...r,
            name: reqName,
            method: reqMethod,
            url: reqUrl,
            headers,
            params,
            body: reqBody,
            mockResponse: reqMock,
            description: reqDesc,
            category: reqCategory
          };
        }
        return r;
      })
    );
    triggerSuccessNotification("API configurations saved successfully!");
  };

  const triggerSuccessNotification = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 3000);
  };

  // Create new blank request
  const handleCreateNew = () => {
    const newId = `api-req-${Date.now()}`;
    const newReq: ApiRequest = {
      id: newId,
      name: "Untitled Request",
      method: "GET",
      url: "/api/new-endpoint",
      headers: [{ key: "Content-Type", value: "application/json" }],
      params: [],
      body: "",
      mockResponse: JSON.stringify({ status: "success", data: [] }, null, 2),
      category: "General",
      description: "Quick API request setup template."
    };

    setRequests([newReq, ...requests]);
    setActiveReqId(newId);
    triggerSuccessNotification("New draft API request created!");
  };

  // Delete request
  const handleDeleteRequest = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = requests.filter(r => r.id !== id);
    setRequests(remaining);
    if (activeReqId === id && remaining.length > 0) {
      setActiveReqId(remaining[0].id);
    } else if (remaining.length === 0) {
      setActiveReqId("");
    }
    triggerSuccessNotification("API configuration removed from library.");
  };

  // Clone active request
  const handleCloneRequest = (target: ApiRequest, e: React.MouseEvent) => {
    e.stopPropagation();
    const cloneId = `api-req-clone-${Date.now()}`;
    const cloned: ApiRequest = {
      ...target,
      id: cloneId,
      name: `${target.name} (Copy)`
    };
    setRequests([cloned, ...requests]);
    setActiveReqId(cloneId);
    triggerSuccessNotification("Request cloned successfully!");
  };

  // Send request with actual execution or simulated fallback
  const handleSendRequest = async () => {
    setIsSending(true);
    setSendResult(null);
    setErrorText(null);

    const isAbsolute = reqUrl.startsWith("http://") || reqUrl.startsWith("https://");
    const targetUrl = isAbsolute ? reqUrl : `${window.location.origin}${reqUrl.startsWith('/') ? '' : '/'}${reqUrl}`;

    try {
      // If POST/PUT/PATCH, validate request body JSON first to prevent malformed submits
      if (["POST", "PUT", "PATCH"].includes(reqMethod) && reqBody) {
        try {
          JSON.parse(reqBody);
        } catch (e: any) {
          throw new Error(`Request Body is invalid JSON: ${e.message}`);
        }
      }

      // Make the actual call via our secure backend proxy route
      const response = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: targetUrl,
          method: reqMethod,
          headers: headers,
          body: reqBody ? JSON.parse(reqBody) : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`Proxy status: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();

      if (result.error) {
        // If it's a relative path starting with /api that doesn't exist yet, we fall back to mock
        if (!isAbsolute && reqUrl.startsWith("/api/")) {
          throw new Error("Local custom path not registered on server yet. Simulating mock.");
        }
        setSendResult({
          status: result.status || 502,
          statusText: "Proxy Gateway Error",
          timeMs: result.timeMs || 150,
          sizeKb: result.sizeKb || 0.1,
          data: result,
        });
      } else {
        setSendResult({
          status: result.status,
          statusText: result.statusText || "OK",
          timeMs: result.timeMs,
          sizeKb: result.sizeKb,
          data: result.data,
        });
        
        // If live data was returned successfully, auto-refresh mock field with real-time response data!
        if (result.data) {
          setReqMock(JSON.stringify(result.data, null, 2));
        }
      }
    } catch (err: any) {
      console.warn("Live route call failed, falling back to mock sandbox:", err.message);

      // FALLBACK: Simulate mock latency response
      const mockLatency = Math.floor(Math.random() * 120) + 40;
      const responsePayload = reqMock || "{}";
      const byteSize = new Blob([responsePayload]).size;
      const sizeKb = parseFloat((byteSize / 1024).toFixed(2));

      setTimeout(() => {
        try {
          const parsedMock = JSON.parse(responsePayload);
          setSendResult({
            status: 200,
            statusText: "200 OK (Simulated Response)",
            timeMs: mockLatency,
            sizeKb: sizeKb || 0.25,
            data: parsedMock
          });
        } catch (subErr: any) {
          setSendResult({
            status: 400,
            statusText: "400 Bad Request / JSON Syntax Error",
            timeMs: mockLatency,
            sizeKb: 0.1,
            data: {
              error: "Failed to parse Request Body JSON or Mock Response JSON correctly.",
              details: subErr.message,
              reason: err.message
            }
          });
          setErrorText(subErr.message || "Invalid JSON syntax");
        } finally {
          setIsSending(false);
        }
      }, mockLatency + 250);
      return;
    }

    setIsSending(false);
  };

  // Trigger Promotion flow (promote API into a real workspace widget)
  const handleOpenPromote = () => {
    setWidgetTitle(reqName);
    // Auto-select type based on mock payload shape
    let defaultType: Widget["type"] = "kpi";
    try {
      const parsed = JSON.parse(reqMock);
      if (Array.isArray(parsed)) {
        if (parsed.length > 0 && typeof parsed[0] === "object" && ("sales" in parsed[0] || "revenue" in parsed[0] || "count" in parsed[0])) {
          defaultType = "line";
        } else {
          defaultType = "table";
        }
      } else if (typeof parsed === "object" && parsed !== null) {
        if ("amount" in parsed || "value" in parsed) {
          defaultType = "kpi";
        }
      }
    } catch (e) {}
    setWidgetType(defaultType);
    setShowPromoteModal(true);
  };

  const handleConfirmPromote = () => {
    if (!widgetTitle.trim()) return;

    try {
      const parsedData = JSON.parse(reqMock);

      // Construct a valid Widget record with projectId association
      const newWidget: Widget = {
        id: `widget-${Date.now()}`,
        name: widgetTitle,
        type: widgetType,
        dataSource: "API Library Pipeline",
        queryType: `${reqMethod} ${reqUrl}`,
        data: parsedData,
        updatedAt: "Updated just now",
        apiEndpoint: reqUrl,
        apiMethod: reqMethod,
        headers: headers.filter(h => h.key.trim() !== ""),
        requestPayload: reqBody,
        responseSchema: JSON.stringify({
          type: Array.isArray(parsedData) ? "array" : "object",
          description: "Auto-generated from Postman API Library"
        }, null, 2),
        assignedDashboards: selectedDashboardId ? [selectedDashboardId] : ["all"],
        projectId: projectId
      };

      // Retrieve existing widgets, save new widget
      const savedWidgetsStr = localStorage.getItem("widgets_store");
      let existingWidgets: Widget[] = [];
      if (savedWidgetsStr) {
        try {
          existingWidgets = JSON.parse(savedWidgetsStr);
        } catch (e) {}
      }

      existingWidgets.push(newWidget);
      localStorage.setItem("widgets_store", JSON.stringify(existingWidgets));

      // Update dashboard widgetCount in the correct project storage space
      const dashKey = `dashboards_${projectId}`;
      const savedDashboardsStr = localStorage.getItem(dashKey) || localStorage.getItem("dashboards_store");
      if (savedDashboardsStr) {
        try {
          const storedDashes = JSON.parse(savedDashboardsStr);
          const updatedDashes = storedDashes.map((d: any) => {
            if (d.id === selectedDashboardId || selectedDashboardId === "all") {
              return { ...d, widgetsCount: (d.widgetsCount || 0) + 1 };
            }
            return d;
          });
          localStorage.setItem(dashKey, JSON.stringify(updatedDashes));
          localStorage.setItem("dashboards_store", JSON.stringify(updatedDashes)); // global sync fallback
        } catch (e) {}
      }

      setShowPromoteModal(false);
      triggerSuccessNotification(`Successfully templated widget "${widgetTitle}" and linked to dashboard!`);
    } catch (err: any) {
      alert(`Could not compile mock payload into widget: ${err.message}`);
    }
  };

  // Copy to clipboard helpers
  const handleCopyUrl = () => {
    navigator.clipboard.writeText(reqUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyJson = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  // Filter requests
  const filteredRequests = requests.filter(r => {
    const q = searchQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.url.toLowerCase().includes(q) ||
      r.method.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Banner with description of API Lib */}
      <div className="p-6 bg-[#18181b]/40 rounded-xl border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-amber-500/10 text-amber-400 text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded border border-amber-500/20">
              API Sandbox
            </span>
            <span className="text-[#a1a1aa] text-xs font-semibold">•</span>
            <span className="text-zinc-500 text-xs">Simulated live backend connections</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">API Library & Postman Client</h2>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            Configure REST endpoints, manage client HTTP headers, test live payloads, and transform any returned JSON scheme directly into premium interactive widgets inside your live dashboards instantly.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all self-start md:self-auto cursor-pointer shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          New Request Template
        </button>
      </div>

      {/* Dual Panel Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Collections Directory */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden shadow-sm">
            {/* Directory Header */}
            <div className="p-4 bg-[#121214] border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Collections</span>
              </div>
              <span className="text-[10px] font-mono bg-zinc-950 px-2 py-0.5 border border-zinc-800 rounded text-zinc-400">
                {requests.length} Active
              </span>
            </div>

            {/* Directory Search */}
            <div className="p-3 border-b border-zinc-800 bg-[#121214]/40">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#09090b] border border-zinc-800 rounded-lg py-1.5 pl-8 pr-4 text-[11px] text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Filter requests..."
                />
              </div>
            </div>

            {/* Directory List */}
            <div className="max-h-[500px] overflow-y-auto divide-y divide-zinc-900">
              {filteredRequests.length === 0 ? (
                <div className="p-6 text-center text-zinc-500 text-xs">
                  No matching endpoints in directory.
                </div>
              ) : (
                filteredRequests.map(r => {
                  const isActive = r.id === activeReqId;
                  const isGet = r.method === "GET";
                  const isPost = r.method === "POST";
                  
                  return (
                    <div
                      key={r.id}
                      onClick={() => setActiveReqId(r.id)}
                      className={`p-3 text-left transition-colors cursor-pointer flex items-center justify-between group ${
                        isActive ? "bg-zinc-900 border-l-2 border-blue-500" : "hover:bg-[#121214]"
                      }`}
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-mono font-black uppercase tracking-tight px-1.5 py-0.5 rounded shrink-0 ${
                            isGet 
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" 
                              : isPost 
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/10" 
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/10"
                          }`}>
                            {r.method}
                          </span>
                          <span className="text-xs font-semibold text-zinc-200 truncate block group-hover:text-white transition-colors">
                            {r.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-500 font-mono block truncate mt-1">
                          {r.url}
                        </span>
                      </div>

                      {/* Hover action bar */}
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button
                          onClick={(e) => handleCloneRequest(r, e)}
                          title="Clone Request"
                          className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteRequest(r.id, e)}
                          title="Delete Request"
                          className="p-1 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-400 rounded transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Info card */}
          <div className="bg-[#121214]/40 border border-zinc-800 p-4 rounded-xl space-y-2 text-left">
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              API to Widget Workflow
            </h4>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Define target routes, specify mock payload data matching your actual schema, run standard request stress testing, then tap "Templatize Widget" to bind output streams directly into fully animated layout dashboards.
            </p>
          </div>
        </div>

        {/* Right column: Main Client Playground */}
        <div className="lg:col-span-9 space-y-6 text-left">
          {activeReq ? (
            <div className="bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
              {/* Request Header */}
              <div className="p-4 sm:p-5 bg-[#121214] border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <input
                      type="text"
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      className="bg-transparent border border-transparent hover:border-zinc-800 focus:border-zinc-700 rounded px-2 py-0.5 text-sm font-bold text-white tracking-tight focus:outline-none focus:bg-zinc-950/80 transition-all flex-1 sm:max-w-xs"
                      placeholder="Request Title"
                    />
                    <input
                      type="text"
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value)}
                      className="bg-zinc-900/60 border border-zinc-800 rounded px-2 py-0.5 text-[10px] text-zinc-400 font-bold uppercase tracking-widest focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Category e.g., Billing"
                    />
                  </div>
                  <input
                    type="text"
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    className="bg-transparent border border-transparent text-[11px] text-zinc-400 focus:outline-none w-full truncate"
                    placeholder="Provide a small helpful description for this endpoint template..."
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleSaveRequest}
                    className="px-3 py-1.5 bg-[#18181b] hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700 hover:border-zinc-600 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    onClick={handleOpenPromote}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs rounded-lg flex items-center gap-1 transition-colors cursor-pointer hover:shadow-lg hover:shadow-amber-500/10"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Promote to Widget
                  </button>
                </div>
              </div>

              {/* URL Address Bar */}
              <div className="p-4 border-b border-zinc-800 bg-[#121214]/20 flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex bg-[#09090b] border border-zinc-800 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500 transition-shadow">
                  {/* Method dropdown */}
                  <select
                    value={reqMethod}
                    onChange={(e) => setReqMethod(e.target.value as ApiRequest["method"])}
                    className="bg-zinc-900 border-r border-zinc-800 px-3 text-xs font-bold text-white focus:outline-none cursor-pointer h-full py-2.5"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                  </select>

                  {/* URL Input */}
                  <div className="flex-1 flex items-center px-3 relative">
                    <input
                      type="text"
                      value={reqUrl}
                      onChange={(e) => setReqUrl(e.target.value)}
                      className="w-full bg-transparent border-none text-xs font-mono text-white focus:outline-none py-1.5"
                      placeholder="https://api.example.com/endpoint or /api/endpoint"
                    />
                    <button
                      onClick={handleCopyUrl}
                      className="text-zinc-500 hover:text-white transition-colors p-1"
                      title="Copy URL endpoint"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Send Button */}
                <button
                  onClick={handleSendRequest}
                  disabled={isSending}
                  className="px-6 py-2.5 bg-[#3b82f6] hover:bg-blue-600 disabled:bg-blue-800/50 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-500/10 shrink-0"
                >
                  {isSending ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Send Request
                    </>
                  )}
                </button>
              </div>

              {/* Options Tabs */}
              <div className="px-4 border-b border-zinc-800 bg-[#121214]/10 flex items-center justify-between">
                <div className="flex gap-4">
                  {[
                    { id: "params", label: "Query Params", badge: params.length },
                    { id: "headers", label: "Headers", badge: headers.length },
                    { id: "body", label: "Body (JSON)", badge: reqBody ? 1 : null },
                    { id: "mock", label: "Mock Response Set", badge: null }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveConfigTab(tab.id as any)}
                      className={`py-3 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all relative ${
                        activeConfigTab === tab.id
                          ? "border-blue-500 text-blue-400"
                          : "border-transparent text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {tab.label}
                      {tab.badge !== null && tab.badge > 0 && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-[9px] font-mono border border-zinc-700">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Target DB icon marker */}
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-500 font-mono">
                  <Database className="w-3.5 h-3.5 text-zinc-600" />
                  REST Endpoint
                </div>
              </div>

              {/* Tab Content Panels */}
              <div className="p-4 bg-zinc-950/20">
                {/* 1. Query Params Tab */}
                {activeConfigTab === "params" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#71717a]">
                        URL Query Parameters
                      </span>
                      <button
                        onClick={handleAddParam}
                        className="px-2 py-1 text-[10px] font-bold text-blue-400 hover:text-blue-300 hover:bg-blue-500/5 border border-blue-500/20 hover:border-transparent rounded-md flex items-center gap-1 transition-all"
                      >
                        <Plus className="w-3 h-3" /> Add Param
                      </button>
                    </div>

                    {params.length === 0 ? (
                      <div className="py-4 text-center border border-dashed border-zinc-800 rounded-lg text-zinc-500 text-xs italic">
                        No custom query parameters mapped. Parameters are appended as ?key=value to the API call.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {params.map((param, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={param.key}
                              onChange={(e) => handleUpdateParam(idx, e.target.value, param.value)}
                              className="w-1/3 bg-[#09090b] border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 font-mono focus:outline-none focus:border-zinc-700"
                              placeholder="Parameter Key"
                            />
                            <span className="text-zinc-600 font-mono text-xs">=</span>
                            <input
                              type="text"
                              value={param.value}
                              onChange={(e) => handleUpdateParam(idx, param.key, e.target.value)}
                              className="flex-1 bg-[#09090b] border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 font-mono focus:outline-none focus:border-zinc-700"
                              placeholder="Value"
                            />
                            <button
                              onClick={() => handleRemoveParam(idx)}
                              className="p-2 hover:bg-rose-950/20 text-zinc-500 hover:text-rose-400 rounded-lg transition-colors"
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Headers Tab */}
                {activeConfigTab === "headers" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#71717a]">
                        HTTP Client Request Headers
                      </span>
                      <button
                        onClick={handleAddHeader}
                        className="px-2 py-1 text-[10px] font-bold text-blue-400 hover:text-blue-300 hover:bg-blue-500/5 border border-blue-500/20 hover:border-transparent rounded-md flex items-center gap-1 transition-all"
                      >
                        <Plus className="w-3 h-3" /> Add Header
                      </button>
                    </div>

                    {headers.length === 0 ? (
                      <div className="py-4 text-center border border-dashed border-zinc-800 rounded-lg text-zinc-500 text-xs italic">
                        No custom HTTP client headers defined.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {headers.map((hdr, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={hdr.key}
                              onChange={(e) => handleUpdateHeader(idx, e.target.value, hdr.value)}
                              className="w-1/3 bg-[#09090b] border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 font-mono focus:outline-none focus:border-zinc-700"
                              placeholder="Header e.g., Authorization"
                            />
                            <span className="text-zinc-600 font-mono text-xs">:</span>
                            <input
                              type="text"
                              value={hdr.value}
                              onChange={(e) => handleUpdateHeader(idx, hdr.key, e.target.value)}
                              className="flex-1 bg-[#09090b] border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 font-mono focus:outline-none focus:border-zinc-700"
                              placeholder="Value e.g., Bearer token..."
                            />
                            <button
                              onClick={() => handleRemoveHeader(idx)}
                              className="p-2 hover:bg-rose-950/20 text-zinc-500 hover:text-rose-400 rounded-lg transition-colors"
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. JSON Request Body Tab */}
                {activeConfigTab === "body" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#71717a]">
                        Raw JSON Payload
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                        application/json
                      </span>
                    </div>

                    <div className="relative">
                      <textarea
                        value={reqBody}
                        onChange={(e) => setReqBody(e.target.value)}
                        className="w-full h-36 bg-[#09090b] border border-zinc-800 rounded-xl p-3.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-700 placeholder-zinc-600 resize-none leading-relaxed"
                        placeholder={`{\n  "query": "sales",\n  "aggregation": "daily"\n}`}
                      />
                    </div>
                  </div>
                )}

                {/* 4. Mock Setup Tab */}
                {activeConfigTab === "mock" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400">
                          Simulated Response Body JSON
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                      <button
                        onClick={() => {
                          setReqMock(JSON.stringify({ status: "success", timestamp: Date.now(), items: [] }, null, 2));
                        }}
                        className="text-[10px] text-zinc-400 hover:text-white transition-colors underline cursor-pointer"
                      >
                        Reset with Sample Shape
                      </button>
                    </div>

                    <div className="relative">
                      <textarea
                        value={reqMock}
                        onChange={(e) => setReqMock(e.target.value)}
                        className="w-full h-44 bg-[#09090b] border border-zinc-800 rounded-xl p-3.5 text-xs font-mono text-emerald-400 focus:outline-none focus:border-zinc-700 placeholder-zinc-600 resize-none leading-relaxed"
                        placeholder={`[\n  { "name": "Metric", "value": 120 }\n]`}
                      />
                      {errorText && (
                        <div className="absolute bottom-3 left-3 right-3 p-2 bg-rose-950/80 border border-rose-500/20 text-[10px] font-mono text-rose-400 rounded-md">
                          JSON Syntax Error: {errorText}
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-normal">
                      The sandbox client reads this mock payload directly when testing. The layout widgets will parse and visualize this data layout structure automatically.
                    </p>
                  </div>
                )}
              </div>

              {/* Console response output panel */}
              <div className="border-t border-zinc-800 bg-[#0c0c0e]">
                <div className="px-4 py-3 border-b border-zinc-800/80 flex items-center justify-between bg-[#121214]/50">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Client Console Log</span>
                  </div>

                  {sendResult && (
                    <div className="flex items-center gap-3.5 text-[11px] font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="text-zinc-500">Status:</span>
                        <span className={`font-bold ${sendResult.status === 200 ? "text-emerald-400" : "text-rose-400"}`}>
                          {sendResult.status} {sendResult.statusText}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-zinc-500">Latency:</span>
                        <span className="text-blue-400 font-bold">{sendResult.timeMs}ms</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-zinc-500">Payload Size:</span>
                        <span className="text-zinc-300 font-bold">{sendResult.sizeKb} KB</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  {sendResult ? (
                    <div className="relative">
                      <div className="absolute right-3 top-3 z-10">
                        <button
                          onClick={() => handleCopyJson(JSON.stringify(sendResult.data, null, 2))}
                          className="px-2 py-1 text-[10px] font-bold bg-[#18181b] hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-700 rounded-md flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedJson ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy Raw Response
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="p-4 bg-[#09090b] border border-zinc-900 rounded-xl max-h-[300px] overflow-y-auto text-xs font-mono text-[#a1a1aa] leading-relaxed select-all scrollbar-thin">
                        <code>{JSON.stringify(sendResult.data, null, 2)}</code>
                      </pre>
                    </div>
                  ) : (
                    <div className="py-12 text-center border border-dashed border-zinc-900 rounded-xl bg-zinc-950/20 text-zinc-500 text-xs">
                      {isSending ? (
                        <div className="flex flex-col items-center gap-2">
                          <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                          <span className="font-semibold text-zinc-300">Firing API request parameters to endpoint sandbox...</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p>Ready to dispatch request.</p>
                          <p className="text-[10px] text-zinc-600">Click "Send Request" to simulate real-time API server query execution.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-[#09090b] border border-zinc-800 rounded-xl text-zinc-500 text-xs">
              No API request templates in directory. Tap "New Request Template" to create one.
            </div>
          )}
        </div>
      </div>

      {/* Success notification toast banner */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#09090b] border border-emerald-500/30 text-white px-4 py-3 rounded-lg shadow-2xl animate-scale-up">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <p className="text-xs font-bold font-mono tracking-tight">{successToast}</p>
        </div>
      )}

      {/* Promotion / Widget Converter Dialog */}
      {showPromoteModal && activeReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl text-left animate-scale-up">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#121214]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Promote API To Widget</h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Template dynamic JSON structures instantly</p>
                </div>
              </div>
              <button
                onClick={() => setShowPromoteModal(false)}
                className="text-zinc-500 hover:text-white rounded-md cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-lg text-[11px] text-amber-300 leading-relaxed flex gap-2">
                <Info className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  This workflow will convert the returned JSON response template into an interactive chart widget inside AiDi Studio.
                </span>
              </div>

              {/* Form Title */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Widget Display Name</label>
                <input
                  type="text"
                  value={widgetTitle}
                  onChange={(e) => setWidgetTitle(e.target.value)}
                  className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g. Sales Metrics Chart"
                />
              </div>

              {/* Vis Type selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Visualization Style</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "line", label: "Line Chart" },
                    { id: "bar", label: "Bar Chart" },
                    { id: "donut", label: "Donut Chart" },
                    { id: "table", label: "Data Table" },
                    { id: "kpi", label: "KPI Indicator" },
                    { id: "map", label: "Demographic Map" }
                  ].map(v => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setWidgetType(v.id as Widget["type"])}
                      className={`px-3 py-2 text-left rounded-lg border text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                        widgetType === v.id
                          ? "bg-[#1e1b4b] border-blue-500 text-blue-400 shadow-lg"
                          : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                      }`}
                    >
                      <span>{v.label}</span>
                      {widgetType === v.id && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Destination Dashboard */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Target Dashboard Layout</label>
                <select
                  value={selectedDashboardId}
                  onChange={(e) => setSelectedDashboardId(e.target.value)}
                  className="w-full bg-[#18181b] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="all">Publish to All Dashboard Templates</option>
                  {dashboards.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.visibility})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-zinc-900 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-zinc-400">Method:</span>
                  <span className="text-amber-400 uppercase font-black">{reqMethod}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-zinc-400">Route:</span>
                  <span className="text-zinc-300">{reqUrl}</span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#121214] border-t border-zinc-800 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setShowPromoteModal(false)}
                className="px-4 py-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleConfirmPromote}
                className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                Create Widget Template
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
