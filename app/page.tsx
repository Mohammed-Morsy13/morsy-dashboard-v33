"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ClientWorkspace,
  AdChannel,
  CreativeAsset,
  CreativeTest,
  GENERAL_METADATA_SPEC,
} from "./mockData";
import { WINDSOR_ACCOUNTS } from "../lib/windsorAccounts";
import {
  Sparkles,
  LayoutDashboard,
  Library,
  Brain,
  RefreshCw,
  TrendingUp,
  Sliders,
  Plus,
  Upload,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  AlertCircle,
  FileText,
  Settings,
  Shield,
  ChevronDown,
  Download,
  Check,
  Send,
  Layers,
  HelpCircle,
  ArrowRight,
  Share2,
  Eye,
  Briefcase,
  Users,
  Database,
  Lock,
  Globe,
  Bell,
} from "lucide-react";

export default function Home() {
  // Navigation & Workspace State
  const [activeTab, setActiveTab] = useState<"dashboard" | "library" | "ai" | "testing" | "spec" | "datavault">("dashboard");
  const [selectedClientId, setSelectedClientId] = useState<string>("oudh-co");
  const [viewingSpecSection, setViewingSpecSection] = useState<string>("all");
  const [searchSpecQuery, setSearchSpecQuery] = useState<string>("");

  // Loaded Workspaces State (Mutable array tracking is fully pure and React-compliant)
  const [workspacesList, setWorkspacesList] = useState<ClientWorkspace[]>([]);
  const mountRef = useRef<boolean>(false);

  // Load workspaces on mount from localStorage to prevent SSR mismatch
  useEffect(() => {
    mountRef.current = true;
    const saved = localStorage.getItem("ARABY_REAL_WORKSPACES");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTimeout(() => {
            setWorkspacesList(parsed);
            setSelectedClientId(parsed[0].id);
          }, 0);
        }
      } catch (e) {
        console.error("Failed to load saved workspaces", e);
      }
    }
  }, []);

  // Sync state to localStorage whenever spaces change
  useEffect(() => {
    if (mountRef.current) {
      localStorage.setItem("ARABY_REAL_WORKSPACES", JSON.stringify(workspacesList));
    }
  }, [workspacesList]);

  const workspace = workspacesList.find((w) => w.id === selectedClientId) || workspacesList[0];

  // Creative Library Filters
  const [libFormatFilter, setLibFormatFilter] = useState<string>("all");
  const [libFunnelFilter, setLibFunnelFilter] = useState<string>("all");
  const [libStatusFilter, setLibStatusFilter] = useState<string>("all");
  const [libSearchQuery, setLibSearchQuery] = useState<string>("");

  // Detailed Modal for selected creative asset
  const [selectedCreativeDetail, setSelectedCreativeDetail] = useState<CreativeAsset | null>(null);
  const [newCommentText, setNewCommentText] = useState<string>("");

  // Custom Creative Upload Simulator State
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    type: "video",
    platform: "Meta Ads",
    objective: "Conversions / Purchase",
    format: "Reels Vertical (9:16)",
    language: "Arabic",
    market: "GCC Wide",
    funnelStage: "TOFU",
    creativeAngle: "",
    hook: "",
    cta: "",
  });

  // KPI Sliders / Date Controls for Interactive Playground
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "ytd">("30d");
  const [spendMultiplier, setSpendMultiplier] = useState<number>(1.0); // interactive slider
  const [hookRateThreshold, setHookRateThreshold] = useState<number>(30); // interactively filter creatives by hook rate

  // Gemini AI insights State
  const [aiResponse, setAiResponse] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");
  const [customAiPrompt, setCustomAiPrompt] = useState<string>("");

  // Notifications Alert simulated board
  const [alerts, setAlerts] = useState<Array<{ id: string; type: "critical" | "warning" | "success" | "info"; msg: string; time: string }>>([
    {
      id: "alert-1",
      type: "critical" as const,
      msg: "Oudh & Co.: CPA increased by 22% on YouTube/TikTok during the last 24hr loop.",
      time: "5m ago",
    },
    {
      id: "alert-2",
      type: "success" as const,
      msg: "Oudh & Co.: High Hook Rate (64.8%) detected on new Reels cinematic variant. Ready to scale.",
      time: "15m ago",
    },
    {
      id: "alert-3",
      type: "warning" as const,
      msg: "Oudh & Co.: Creative fatigue warning! AdSet 'BOFU Lookalike' frequency exceeds 6.2. Action recommended.",
      time: "1m ago",
    }
  ]);

  // ==================== CAMPAIGN DATA VAULT CONTROLLER STATES ====================
  const [editingChannelName, setEditingChannelName] = useState<string | null>(null);
  const [channelForm, setChannelForm] = useState<Partial<AdChannel>>({});
  
  const [newWorkspaceForm, setNewWorkspaceForm] = useState({
    name: "",
    industry: "",
    targetRoas: 4.0,
    targetCpa: 40,
    monthlyBudget: "$50,000",
  });
  const [showWorkspaceCreator, setShowWorkspaceCreator] = useState<boolean>(false);
  
  const [bulkTextInput, setBulkTextInput] = useState<string>("");
  const [bulkInputType, setBulkInputType] = useState<"json" | "csv">("json");
  const [bulkStatusMsg, setBulkStatusMsg] = useState<{ type: "success" | "error" | null; text: string }>({ type: null, text: "" });

  // DIRECT PLATFORM API CONNECTIONS STATE
  const [connections, setConnections] = useState<Record<string, any>>({
    meta: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", accountId: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" },
    tiktok: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", advertiserId: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" },
    google: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", customerId: "", developerToken: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" },
    snapchat: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", adAccountId: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" }
  });

  // Load connection parameters per workspace to prevent credential leaks between brands
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedConns = localStorage.getItem(`ARABY_AD_CONNS_${selectedClientId}`);
      if (savedConns) {
        try {
          const parsed = JSON.parse(savedConns);
          setTimeout(() => {
            setConnections(prev => ({
              ...prev,
              ...parsed,
              // Ensure runtime running status starts false
              meta: { ...prev.meta, ...parsed.meta, isSyncing: false },
              tiktok: { ...prev.tiktok, ...parsed.tiktok, isSyncing: false },
              google: { ...prev.google, ...parsed.google, isSyncing: false },
              snapchat: { ...prev.snapchat, ...parsed.snapchat, isSyncing: false }
            }));
          }, 0);
        } catch (e) {
          console.error("Failed to parse saved connections", e);
        }
      } else {
        setTimeout(() => {
          setConnections({
            meta: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", accountId: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" },
            tiktok: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", advertiserId: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" },
            google: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", customerId: "", developerToken: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" },
            snapchat: { mode: "windsor", windsorAccountId: "", datePreset: "this_month", adAccountId: "", accessToken: "", isSyncing: false, status: "Disconnected", message: "" }
          });
        }, 0);
      }
    }
  }, [selectedClientId]);

  const updateConnection = (platformKey: string, updates: any) => {
    setConnections(prev => {
      const updated = {
        ...prev,
        [platformKey]: {
          ...prev[platformKey],
          ...updates
        }
      };
      if (typeof window !== "undefined") {
        localStorage.setItem(`ARABY_AD_CONNS_${selectedClientId}`, JSON.stringify(updated));
      }
      return updated;
    });
  };

  const handleSyncPlatform = async (platformKey: string) => {
    const conn = connections[platformKey];
    const isDirect = conn.mode === "direct";

    // Validate inputs
    if (!isDirect && !conn.windsorAccountId) {
      updateConnection(platformKey, { status: "Error", message: "Please select an ad account from the dropdown." });
      return;
    }
    if (isDirect && platformKey === "meta" && (!conn.accountId || !conn.accessToken)) {
      updateConnection(platformKey, { status: "Error", message: "Ad Account ID and Access Token are required for direct mode." });
      return;
    }

    updateConnection(platformKey, { isSyncing: true, status: isDirect ? "Syncing (Direct API)..." : "Syncing via Windsor...", message: "" });

    try {
      let response: Response;
      if (isDirect) {
        // Use direct platform API route
        const platformLabelsMap: Record<string, string> = { meta: "Meta Ads", tiktok: "TikTok Ads", google: "Google Ads", snapchat: "Snapchat Ads" };
        response = await fetch("/api/ads/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: platformLabelsMap[platformKey],
            credentials: {
              accountId: conn.accountId,
              accessToken: conn.accessToken,
              advertiserId: conn.advertiserId,
              customerId: conn.customerId,
              developerToken: conn.developerToken,
              adAccountId: conn.adAccountId,
            },
          }),
        });
      } else {
        // Use Windsor route
        response = await fetch("/api/windsor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: platformKey,
            accountId: conn.windsorAccountId,
            datePreset: conn.datePreset || "this_month",
          }),
        });
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || "Windsor sync failed.");
      }

      const syncData = result.data;
      const platformLabels: Record<string, string> = {
        meta: "Meta Ads", tiktok: "TikTok Ads", google: "Google Ads", snapchat: "Snapchat Ads",
      };
      const targetPlatformName = platformLabels[platformKey];

      const updatedList = workspacesList.map((w) => {
        if (w.id === selectedClientId) {
          const newChannels = w.channels.map(c => {
            const cNameLower = c.name.toLowerCase();
            const matchKey = platformKey === "snapchat" ? "snapchat"
              : platformKey === "google" ? "google"
              : platformKey === "tiktok" ? "tiktok"
              : "meta";
            if (cNameLower.includes(matchKey)) {
              return {
                ...c,
                connected: true,
                spend: syncData.spend,
                impressions: syncData.impressions,
                clicks: syncData.clicks,
                conversions: syncData.conversions,
                revenue: syncData.revenue,
                ctr: syncData.ctr,
                cpc: syncData.cpc,
                cpm: syncData.cpm,
                cpa: syncData.cpa,
                roas: syncData.roas,
                hookRate: syncData.hookRate || c.hookRate,
                thumbStopRate: syncData.thumbStopRate || c.thumbStopRate,
                watchRate25: syncData.watchRate25 || c.watchRate25 || 0,
                watchRate50: syncData.watchRate50 || c.watchRate50 || 0,
                watchRate75: syncData.watchRate75 || c.watchRate75 || 0,
                watchRate95: syncData.watchRate95 || c.watchRate95 || 0,
              };
            }
            return c;
          });
          return { ...w, channels: newChannels };
        }
        return w;
      });

      setWorkspacesList(updatedList);

      // Find account name for the notification
      const accountList = WINDSOR_ACCOUNTS[platformKey as keyof typeof WINDSOR_ACCOUNTS] || [];
      const selectedAccount = accountList.find(a => a.id === conn.windsorAccountId);
      const accountLabel = selectedAccount ? selectedAccount.name : conn.windsorAccountId;

      const newAlert = {
        id: `alert-sync-${Date.now()}`,
        type: "success" as const,
        msg: `${workspace?.name || "Workspace"}: Live data synced from ${targetPlatformName} (${accountLabel}). Spend: $${syncData.spend.toLocaleString()} · ROAS: ${syncData.roas}x · via Windsor.ai`,
        time: "Just now",
      };
      setAlerts(prev => [newAlert, ...prev]);

      updateConnection(platformKey, {
        isSyncing: false,
        status: "Connected",
        message: result.message || `Synced at ${new Date().toLocaleTimeString()} via ${isDirect ? "Direct API" : "Windsor.ai"}`,
      });

    } catch (err: any) {
      console.error(err);
      updateConnection(platformKey, {
        isSyncing: false,
        status: "Error",
        message: err.message || "Windsor sync failed. Check your WINDSOR_API_KEY in .env.local.",
      });
    }
  };

  const handleClearAndResetToLive = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ARABY_REAL_WORKSPACES");
      workspacesList.forEach(w => {
        localStorage.removeItem(`ARABY_AD_CONNS_${w.id}`);
      });
      // also wipe general storage connection overrides
      localStorage.removeItem(`ARABY_AD_CONNS_${selectedClientId}`);
      
      setWorkspacesList([]);
      setSelectedClientId("");
      
      const newAlert = {
        id: `alert-reset-${Date.now()}`,
        type: "info" as const,
        msg: "All local caches cleared. Ad platform connectors reset, and workspaces are ready for live API integration.",
        time: "Just now"
      };
      setAlerts(prev => [newAlert, ...prev]);
    }
  };

  const handleBulkIngest = () => {
    setBulkStatusMsg({ type: null, text: "" });
    if (!bulkTextInput.trim()) {
      setBulkStatusMsg({ type: "error", text: "Ingestion queue is empty. Please enter your campaign data above." });
      return;
    }

    if (bulkInputType === "json") {
      try {
        const parsed = JSON.parse(bulkTextInput.trim());
        
        // Scenario A: Array of workspaces
        if (Array.isArray(parsed)) {
          if (parsed.length === 0 || !parsed[0].name) {
            throw new Error("Format invalid. Array must contain objects with 'name' property.");
          }
          const validated = parsed.map((item: any, idx: number) => ({
            id: item.id || `brand-${idx}-${Date.now()}`,
            name: item.name || `Client Brand ${idx + 1}`,
            industry: item.industry || "Cosmetics & Retail",
            logo: item.logo || "✦",
            targetRoas: typeof item.targetRoas === "number" ? item.targetRoas : 4.0,
            monthlyBudget: item.monthlyBudget || "$50,000",
            targetCpa: typeof item.targetCpa === "number" ? item.targetCpa : 35,
            team: Array.isArray(item.team) ? item.team : ["Layla Salem (Lead Sr.)"],
            channels: Array.isArray(item.channels) ? item.channels : [],
            creatives: Array.isArray(item.creatives) ? item.creatives : [],
            tests: Array.isArray(item.tests) ? item.tests : [],
          }));
          setWorkspacesList(validated);
          if (validated.length > 0) {
            setSelectedClientId(validated[0].id);
          }
          setBulkStatusMsg({ type: "success", text: `Loaded ${validated.length} brand workspaces. Performance commander charts have updated with your absolute campaign statistics.` });
        } 
        // Scenario B: Single workspace object
        else if (typeof parsed === "object" && parsed !== null) {
          if (!parsed.name) {
            throw new Error("Workspace object is missing required 'name' field.");
          }
          const brandId = parsed.id || `brand-${Date.now()}`;
          const newWorkspace: ClientWorkspace = {
            id: brandId,
            name: parsed.name,
            industry: parsed.industry || "Cosmetics & Retail",
            logo: parsed.logo || "✦",
            targetRoas: typeof parsed.targetRoas === "number" ? parsed.targetRoas : 4.0,
            monthlyBudget: parsed.monthlyBudget || "$50,000",
            targetCpa: typeof parsed.targetCpa === "number" ? parsed.targetCpa : 35,
            team: Array.isArray(parsed.team) ? parsed.team : ["Layla Salem (Lead Sr.)"],
            channels: Array.isArray(parsed.channels) ? parsed.channels : [],
            creatives: Array.isArray(parsed.creatives) ? parsed.creatives : [],
            tests: Array.isArray(parsed.tests) ? parsed.tests : [],
          };
          
          const existsIdx = workspacesList.findIndex(w => w.id === brandId || w.name.toLowerCase() === newWorkspace.name.toLowerCase());
          let newList: ClientWorkspace[] = [];
          if (existsIdx >= 0) {
            newList = [...workspacesList];
            newList[existsIdx] = newWorkspace;
          } else {
            newList = [...workspacesList, newWorkspace];
          }
          setWorkspacesList(newList);
          setSelectedClientId(brandId);
          setBulkStatusMsg({ type: "success", text: `Brand workspace '${newWorkspace.name}' successfully connected and selected.` });
        } else {
          throw new Error("Ingestion payload must be a JSON array of workspaces or a single brand workspace object.");
        }
      } catch (e: any) {
        setBulkStatusMsg({ type: "error", text: `JSON validation failed: ${e.message || "Failed to decode input format."}` });
      }
    } else {
      // Scenario C: CSV parser for Creative Assets
      try {
        const lines = bulkTextInput.trim().split("\n");
        if (lines.length < 2) {
          throw new Error("CSV ingestion list must contain a header row and at least one campaign data row.");
        }
        
        const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
        const createdAssets: CreativeAsset[] = [];
        
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;
          const cols = lines[i].split(",").map(c => c.trim().replace(/^["']|["']$/g, ""));
          
          const rowData: Record<string, string> = {};
          headers.forEach((h, hIdx) => {
            rowData[h] = cols[hIdx] || "";
          });
          
          const aTitle = rowData.title || rowData.name || `Active Asset #${i}`;
          const aType = (["video", "image", "carousel", "ugc", "screenshot"].includes(rowData.type?.toLowerCase()) ? rowData.type.toLowerCase() : "video") as any;
          const aPlatform = rowData.platform || "Meta Ads";
          const aSpend = parseFloat(rowData.spend || "0") || 0;
          const aRoas = parseFloat(rowData.roas || "0") || 0;
          const aCtr = parseFloat(rowData.ctr || "0") || 0;
          const aConversions = parseInt(rowData.conversions || rowData.convs || "0") || 0;
          
          createdAssets.push({
            id: `csv-asset-${i}-${Date.now()}`,
            title: aTitle,
            type: aType,
            url: rowData.url || `https://picsum.photos/seed/csvingest${i}/1080/1080`,
            client: workspace.name,
            campaign: rowData.campaign || "Custom CSV Uploaded Wave",
            platform: aPlatform,
            objective: rowData.objective || "Conversions",
            format: rowData.format || "Vertical Ads (9:16)",
            language: (rowData.language || "Arabic") as any,
            market: rowData.market || "GCC Region",
            funnelStage: (["TOFU", "MOFU", "BOFU"].includes(rowData.funnelstage?.toUpperCase()) ? rowData.funnelstage.toUpperCase() : "TOFU") as any,
            creativeAngle: rowData.angle || "Custom brand direct proposition",
            hook: rowData.hook || "First 3s product signature showcase",
            cta: rowData.cta || "Shop Elite Collection",
            launchDate: rowData.date || new Date().toISOString().split("T")[0],
            status: "Active",
            owner: "Agency Partner",
            version: "v1.0",
            approvalStatus: "Live",
            spend: aSpend,
            roas: aRoas,
            cpa: aSpend && aConversions ? aSpend / aConversions : 0,
            conversions: aConversions,
            hookRate: parseFloat(rowData.hookrate || "45"),
            thumbStopRate: parseFloat(rowData.thumbstop || "50"),
            ctr: aCtr,
            comments: [],
          });
        }
        
        const updatedWorkspacesList = workspacesList.map((w) => {
          if (w.id === selectedClientId) {
            return {
              ...w,
              creatives: [...createdAssets, ...w.creatives],
            };
          }
          return w;
        });
        
        setWorkspacesList(updatedWorkspacesList);
        setBulkStatusMsg({ type: "success", text: `Pristine ingestion complete: Successfully annexed ${createdAssets.length} active creative assets from CSV statistics to ${workspace.name}.` });
      } catch (e: any) {
        setBulkStatusMsg({ type: "error", text: `CSV parsing failed: ${e.message}` });
      }
    }
  };

  // Aggregate Workspace Metrics
  const aggregateMetrics = () => {
    let totalSpend = 0;
    let totalImpressions = 0;
    let totalClicks = 0;
    let totalConversions = 0;
    let totalRevenue = 0;

    workspace.channels.forEach((chan) => {
      totalSpend += chan.spend;
      totalImpressions += chan.impressions;
      totalClicks += chan.clicks;
      totalConversions += chan.conversions;
      totalRevenue += chan.revenue;
    });

    // apply interactive slider multipliers simulate scaling spend live
    totalSpend = totalSpend * spendMultiplier;
    totalRevenue = totalRevenue * spendMultiplier * (1 + (spendMultiplier - 1) * 0.05); // slight efficiency curvature log
    totalConversions = Math.round(totalConversions * spendMultiplier);
    totalClicks = Math.round(totalClicks * spendMultiplier);
    totalImpressions = Math.round(totalImpressions * spendMultiplier);

    const averageCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const averageCpc = totalClicks > 0 ? totalSpend / totalClicks : 0;
    const overallRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const averageCpa = totalConversions > 0 ? totalSpend / totalConversions : 0;

    return {
      spend: totalSpend,
      impressions: totalImpressions,
      clicks: totalClicks,
      ctr: averageCtr,
      cpc: averageCpc,
      conversions: totalConversions,
      roas: overallRoas,
      revenue: totalRevenue,
      cpa: averageCpa,
    };
  };

  const metrics = aggregateMetrics();

  // Call Server-Side Gemini API
  const generateAiInsights = async (userPrompt = "") => {
    setIsAiLoading(true);
    setAiError("");
    setAiResponse("");

    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientData: workspace,
          contextPrompt: userPrompt,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to sync with generative endpoint.");
      }

      setAiResponse(data.text);
    } catch (err: any) {
      setAiError(err.message || "Unknown communication failure. Verify environment setup.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Trigger default insights on workspace changes smoothly
  const handleQuickInsight = (type: string) => {
    let prompt = "";
    if (type === "scaling") {
      prompt = "Analyze current channel performance spend. Identify which ad channels or creatives have the highest margin. Draft a structured budget scaling proposal to scale spend by 35% without exceeding CPL ceilings.";
    } else if (type === "fatigue") {
      prompt = "Review all creatives. Identify creative assets experiencing click-through-rate (CTR) decay or high frequency loops. Suggest 3 specific creative design iterations (New Hooks, CTA layouts, copy) to bypass fatigue.";
    } else {
      prompt = "Design a high-tempo creative A/B testing matrix for this specific client profile. Propose audience cohorts, testing budgets, specific hook designs, and critical winning criteria.";
    }
    setCustomAiPrompt(prompt);
    generateAiInsights(prompt);
  };

  // Comment Posting Simulator (Persisted inside active render memory)
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCreativeDetail || !newCommentText.trim()) return;

    const newComment = {
      id: `comment-new-${selectedCreativeDetail.comments.length + 1}`,
      user: "Layla Salem (Lead Strategist)",
      role: "Creative Team A",
      text: newCommentText,
      timestamp: "2026-06-06 18:01",
    };

    const updatedCreative = {
      ...selectedCreativeDetail,
      comments: [newComment, ...selectedCreativeDetail.comments],
    };

    // Update state purely across client workspaces list
    const updatedWorkspacesList = workspacesList.map((w) => {
      if (w.id === selectedClientId) {
        return {
          ...w,
          creatives: w.creatives.map((c) =>
            c.id === selectedCreativeDetail.id ? updatedCreative : c
          ),
        };
      }
      return w;
    });

    setWorkspacesList(updatedWorkspacesList);
    setSelectedCreativeDetail(updatedCreative);
    setNewCommentText("");
  };

  // Update creative approval milestones
  const handleChangeApprovalStatus = (newStage: CreativeAsset["approvalStatus"]) => {
    if (!selectedCreativeDetail) return;

    // Append automated timeline comment dynamically
    const auditComment = {
      id: `comment-audit-${selectedCreativeDetail.comments.length + 1}`,
      user: "System Gatekeeper",
      role: "Platform Automation Log",
      text: `Creative transition: approval state promoted to [${newStage.toUpperCase()}] by lead architect.`,
      timestamp: "2026-06-06 18:01",
    };

    const updatedCreative = {
      ...selectedCreativeDetail,
      approvalStatus: newStage,
      comments: [auditComment, ...selectedCreativeDetail.comments],
    };

    const updatedWorkspacesList = workspacesList.map((w) => {
      if (w.id === selectedClientId) {
        return {
          ...w,
          creatives: w.creatives.map((c) =>
            c.id === selectedCreativeDetail.id ? updatedCreative : c
          ),
        };
      }
      return w;
    });

    setWorkspacesList(updatedWorkspacesList);
    setSelectedCreativeDetail(updatedCreative);
  };

  // Simulated Drag & Drop Event Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setIsUploading(true);

    // Simulate short network delay
    setTimeout(() => {
      const mockNewId = workspace.creatives.length + 1;
      const mockNewCreative: CreativeAsset = {
        id: `uploaded-${mockNewId}`,
        title: uploadForm.title || "Custom UGC Drop Product Reel",
        type: (uploadForm.type as any) || "ugc",
        url: "https://picsum.photos/seed/uploaded/1920/1080",
        client: workspace.name,
        campaign: "Synergistic Campaign Launch Campaign",
        platform: uploadForm.platform,
        objective: uploadForm.objective,
        format: uploadForm.format,
        language: uploadForm.language as any,
        market: uploadForm.market,
        funnelStage: uploadForm.funnelStage as any,
        creativeAngle: uploadForm.creativeAngle || "Direct experiential unboxing with energetic macro ingredients",
        hook: uploadForm.hook || "Shattering product shell reveal in first 3 seconds",
        cta: uploadForm.cta || "Sign Up to Claim Exclusive Early Discount code",
        launchDate: "2026-06-06",
        status: "Under Review",
        owner: "Layla Al-Salem (Creative Lead)",
        version: "v1.0-RAW",
        approvalStatus: "Internal Review",
        spend: 0,
        roas: 0,
        cpa: 0,
        conversions: 0,
        hookRate: 0,
        thumbStopRate: 0,
        ctr: 0,
        comments: [
          {
            id: `comm-init-${mockNewId}`,
            user: "Layout Automation Engine",
            role: "Security Audit",
            text: "Asset ingested securely. Resolution formats verified compatible for cross-channel aspect scaling.",
            timestamp: "2026-06-06 18:01",
          }
        ],
      };

      // Purely update memory array for workspace list
      const updatedWorkspacesList = workspacesList.map((w) => {
        if (w.id === selectedClientId) {
          return {
            ...w,
            creatives: [mockNewCreative, ...w.creatives],
          };
        }
        return w;
      });

      setWorkspacesList(updatedWorkspacesList);
      setIsUploading(false);

      // Reset form options
      setUploadForm({
        title: "",
        type: "video",
        platform: "Meta Ads",
        objective: "Conversions / Purchase",
        format: "Reels Vertical (9:16)",
        language: "Arabic",
        market: "GCC Wide",
        funnelStage: "TOFU",
        creativeAngle: "",
        hook: "",
        cta: "",
      });

      // push automated success notification
      setAlerts((prev) => [
        {
          id: `new-upload-success-${mockNewId}`,
          type: "success",
          msg: `Asset "${mockNewCreative.title}" uploaded, meta-tagged, and funneled to [Internal Review].`,
          time: "Just now",
        },
        ...prev,
      ]);
    }, 1200);
  };

  // Simple Manual File Submission
  const handleManualUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleDrop(e as any);
  };

  // Spec list containing all requested specification files beautifully typeset
  const SPEC_DATA = [
    {
      id: "prod-overview",
      title: "1. Product Overview & Architecture",
      subTitle: "Command-Center Scale for 50+ Enterprise Clients",
      icon: Layers,
      content: `The Araby Brand Creative Hub acts as an elite, high-performance command center to serve over 50+ clients concurrently. It serves as a unified SaaS repository where millions of ad dollars spent over massive multi-channel networks (Meta, TikTok, Snapchat, Google Ads) are routed, monitored, and automated in real-time. By connecting creative asset files directly to campaign delivery pipelines, this platform bridges the gaps between copywriting angles, video directors, and algorithmic media buyers.`,
      bullets: [
        "**Multi-Client Isolation**: Strict database isolation using secure middleware filters ensures complete privacy of programmatic budgets across active accounts.",
        "**Real-Time Sync Infrastructure**: Direct Graph API webhooks update real-time performance parameters every 5 minutes.",
        "**Asset Mapping**: Combines raw digital asset vaults to running campaign structures (campaign -> ad group -> ad ID) automatically.",
      ]
    },
    {
      id: "roles",
      title: "2. Role-Based Access Matrix",
      subTitle: "6 Specific Security Identities",
      icon: Users,
      content: `Granular security protocols control page modules, private client telemetry, data streams, and approvals.`,
      table: [
        { role: "Admin / Owner", scopes: "Unlimited read/write access. Global financial charts across all 50+ client workspaces, configure APIs, modify roles." },
        { role: "Media Buying Team", scopes: "Read and write ad campaigns mapping datasets. Re-allocate budgets. Launch testing. Read creative libraries." },
        { role: "Creative Team", scopes: "Upload raw assets, tag angles, hook iterations. Build copy variations. Cannot edit client financial limits." },
        { role: "Account Manager", scopes: "Write reports. Configure alerts thresholds. Transition approval states. Standard view permissions." },
        { role: "Client Viewer", scopes: "ReadOnly workspace dashboard, view and download auto-generated final reports, signoff brand assets." },
        { role: "Data Analyst", scopes: "Unrestricted workspace query logs, trigger ETL loops, download clean datasets in CSV, integrate BI connectors." }
      ]
    },
    {
      id: "channels",
      title: "3. Multi-Channel API Connectors",
      subTitle: "Unified SDK Architecture schemas",
      icon: Globe,
      content: `Integration architectures pull raw telemetry from multiple Graph APIs. Below is a detailed plan explaining custom OAuth and API handshake workflows:`,
      bullets: [
        "**Meta Marketing API**: Handshaked through OAuth 2.0 with User Token upgrade flows, fetching insights at the Ad-Level filtered by \`act_123456\` parameters.",
        "**TikTok Marketing SDK**: Real-time webhook registration maps instant pixel conversions, triggering automated CPA warnings.",
        "**Snapchat Developer API**: Webhook-based server-to-server triggers mapping vertical stories conversions directly in regional KSA and UAE targets.",
        "**Google Ads API (gRPC)**: Low-latency calls mapping YouTube video duration milestones and Google Search CTR tables."
      ]
    },
    {
      id: "db-schema",
      title: "4. Production Database Schema (Drizzle-equivalent DDL)",
      subTitle: "Relational Mapping with PostgreSQL",
      icon: Database,
      content: `A structured relational database setup guarantees seamless performance calculations, secure keys retention, and strict ACID isolation.`,
      code: `
-- 1. Users & Profiles table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'media_buyer', 'creative', 'account_manager', 'client_viewer', 'analyst')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Client Workspaces table
CREATE TABLE clients (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  industry VARCHAR(255),
  target_roas NUMERIC(4,2) DEFAULT 3.0,
  monthly_budget NUMERIC(12,2) DEFAULT 0.00,
  target_cpa NUMERIC(10,2) DEFAULT 50.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Ad Accounts mapping
CREATE TABLE ad_accounts (
  id VARCHAR(255) PRIMARY KEY,
  client_id VARCHAR(100) REFERENCES clients(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  token_expiry TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'connected'
);

-- 4. Creative Assets database
CREATE TABLE creatives (
  id VARCHAR(255) PRIMARY KEY,
  client_id VARCHAR(100) REFERENCES clients(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  url TEXT NOT NULL,
  campaign_mapped VARCHAR(255),
  platform_mapped VARCHAR(100),
  format VARCHAR(100),
  language VARCHAR(50),
  funnel_stage VARCHAR(50),
  creative_angle TEXT,
  hook TEXT,
  cta TEXT,
  approval_status VARCHAR(50) DEFAULT 'Draft',
  version VARCHAR(50) DEFAULT 'v1.0',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Real-Time Ad Performance metrics
CREATE TABLE performance_metrics (
  id BIGSERIAL PRIMARY KEY,
  client_id VARCHAR(100) REFERENCES clients(id) ON DELETE CASCADE,
  ad_id VARCHAR(255) NOT NULL,
  platform VARCHAR(50) NOT NULL,
  spend NUMERIC(12,2) DEFAULT 0.00,
  impressions INT DEFAULT 0,
  clicks INT DEFAULT 0,
  conversions INT DEFAULT 0,
  revenue NUMERIC(12,2) DEFAULT 0.00,
  hook_rate_percentage NUMERIC(5,2),
  thumb_stop_rate_percentage NUMERIC(5,2),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`
    },
    {
      id: "api-design",
      title: "5. Next.js API Routes / Endpoint Specifications",
      subTitle: "Standard REST JSON Payloads",
      icon: Briefcase,
      content: `Highly scalable routes designed to interface with core frontend state managers and scheduled background CRON workers sync routines.`,
      apiRefs: [
        {
          route: "POST /api/creatives/upload",
          desc: "Ingests structural metadata and uploaded file binary urls into PostgreSQL.",
          payload: `{ "title": "Amber Pour High contrast", "type": "video", "funnelStage": "TOFU", "hook": "Liquid Amber spilling close-up" }`,
          response: `{ "success": true, "creativeId": "uploaded-12345", "status": "Internal Review" }`
        },
        {
          route: "GET /api/performance/sync",
          desc: "Manages backend trigger to sync ad accounts with snapchat / tiktok / meta analytics.",
          payload: `No payload (Triggers backend ETL background pipeline)`,
          response: `{ "success": true, "recordsSynced": 1420, "elapsed": "412ms" }`
        },
        {
          route: "POST /api/insights/gemini",
          desc: "Direct JSON proxy calling Gemini-3.5-flash to formulate tactical campaign adjustments.",
          payload: `{ "clientId": "oudh-co", "focus": "scaling" }`,
          response: `{ "insights": "The Meta adset (ID:9921) shows an unprecedented 5.1x ROAS. Scale spend..." }`
        }
      ]
    },
    {
      id: "security",
      title: "6. Security & Compliance Blueprints",
      subTitle: "OAuth Secrets Protections, Separation of Multi-Client Schemas",
      icon: Lock,
      content: `To host security-sensitive API keys representing million-dollar monthly platforms, we implement strict compliance parameters:`,
      bullets: [
        "**Secure OAuth Integration**: Access tokens are encrypted inside PostgreSQL tables using dynamic \`AES-256-GCM\` with system keys rotation.",
        "**Strict Multi-Tenant Row Level Security (RLS)**: Row level policies on Supabase/Postgre SQL limit query filters to user scopes dynamically. Users only load data tagged strictly to their specific workspace ID.",
        "**GDPR-Compliant Analytics Logs**: Performance metadata contains no PII, protecting targeted consumer anonymity parameters across GCC zones.",
        "**Audit Timestamps Log**: Any status transitions, critical alerts pauses, or changes to platform connections log the specific Actor UUID, IP, and action parameters to prevent internal fraud.",
      ]
    }
  ];

  // Filtering Spec Sections
  const filteredSpecs = SPEC_DATA.filter((s) => {
    const matchesSection = viewingSpecSection === "all" || s.id === viewingSpecSection;
    const matchesSearch =
      s.title.toLowerCase().includes(searchSpecQuery.toLowerCase()) ||
      s.content.toLowerCase().includes(searchSpecQuery.toLowerCase()) ||
      s.subTitle.toLowerCase().includes(searchSpecQuery.toLowerCase());
    return matchesSection && matchesSearch;
  });

  return (
    <div id="araby-creative-hub" className="min-h-screen bg-[#0A0A0A] text-slate-100 font-sans antialiased selection:bg-[#E5A93C] selection:text-[#0A0A0A]">
      
      {/* GLOBAL TELEMETRY BAR & ALERTING TICKER */}
      <div className="bg-[#121212] border-b border-[#222] py-1.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-1 md:space-y-0 text-slate-400 font-mono">
          <div className="flex items-center space-x-3">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SYSTEM STATUS: CONNECTED</span>
            <span className="text-[#222]">|</span>
            <span>DATA LOCK: ROW-LEVEL SCHEMAS SECURED</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>PLATFORM: {GENERAL_METADATA_SPEC.agency}</span>
            <span className="text-[#222]">|</span>
            <span>CLIENTS COUNT: {GENERAL_METADATA_SPEC.clientsCount}</span>
          </div>
        </div>
      </div>

      {/* HEADER COMMAND BRAND SYSTEM */}
      <header className="sticky top-0 z-50 bg-[#121212]/95 backdrop-blur-md border-b border-[#222] py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-stretch lg:items-center space-y-4 lg:space-y-0">
          
          {/* Logo & Headline */}
          <div className="flex items-center space-x-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#E5A93C] via-[#9F7A26] to-[#604E1F] shadow-lg shadow-[#E5A93C]/10 border border-[#E5A93C]/20 transition-transform duration-300 hover:rotate-45">
              <span className="text-xl font-bold text-[#0A0A0A] font-serif">✦</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold uppercase tracking-wider text-white font-sans">
                  ARABY BRAND
                </h1>
                <span className="text-[10px] bg-[#E5A93C]/10 text-[#E5A93C] border border-[#E5A93C]/20 px-2 py-0.5 rounded-full font-mono uppercase tracking-widest font-semibold">
                  Creative Command
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Performance Operations & Omni-Channel Creative Intelligence Hub
              </p>
            </div>
          </div>

          {/* Controls: Workspaces Dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            
            {/* Interactive Workspace Loader */}
            <div className="relative">
              <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-widest mb-1">
                Client Workspace (50+ active)
              </label>
              <div className="relative flex items-center bg-[#1A1A1A] border border-[#222] rounded-lg pl-3 pr-8 py-2.5 min-w-[260px] cursor-pointer hover:border-[#E5A93C]/40 transition group">
                <Briefcase className="w-4 h-4 mr-2 text-[#E5A93C] group-hover:scale-110 transition duration-300" />
                <span className="text-sm font-semibold text-white truncate max-w-[180px]">
                  {workspace.name} ({workspace.industry})
                </span>
                <ChevronDown className="absolute right-3 w-4 h-4 text-slate-400 select-none pointer-events-none group-hover:translate-y-0.5 transition duration-300" />
                <select
                  aria-label="Select Client Workspace"
                  value={selectedClientId}
                  onChange={(e) => {
                    setSelectedClientId(e.target.value);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full text-black h-full"
                >
                  {workspacesList.map((w) => (
                     <option key={w.id} value={w.id}>
                      {w.name} - {w.industry}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Picker simulator */}
            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-widest mb-1">
                Time Interval
              </label>
              <div className="flex bg-[#1A1A1A] border border-[#222] rounded-lg p-1 space-x-1">
                <button
                  onClick={() => setDateRange("7d")}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
                    dateRange === "7d"
                      ? "bg-[#E5A93C] text-[#0A0A0A] font-extrabold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  7D
                </button>
                <button
                  onClick={() => setDateRange("30d")}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
                    dateRange === "30d"
                      ? "bg-[#E5A93C] text-[#0A0A0A] font-extrabold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  30D
                </button>
                <button
                  onClick={() => setDateRange("ytd")}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
                    dateRange === "ytd"
                      ? "bg-[#E5A93C] text-[#0A0A0A] font-extrabold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  YTD
                </button>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* TABS SELECTOR NAVIGATION */}
      <nav aria-label="Main Navigation" className="border-b border-[#222] bg-[#121212] px-6">
        <div className="max-w-7xl mx-auto flex overflow-x-auto h-12 scrollbar-none items-stretch space-x-8">
          
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center space-x-2 px-1 border-b-2 font-medium text-sm transition font-sans whitespace-nowrap ${
              activeTab === "dashboard"
                ? "border-[#E5A93C] text-[#E5A93C]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Performance Commander</span>
          </button>

          <button
            onClick={() => setActiveTab("library")}
            className={`flex items-center space-x-2 px-1 border-b-2 font-medium text-sm transition font-sans whitespace-nowrap ${
              activeTab === "library"
                ? "border-[#E5A93C] text-[#E5A93C]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Library className="w-4 h-4" />
            <span>Creative Library Suite</span>
            {workspace.creatives.length > 0 && (
              <span className="px-1.5 py-0.2 bg-[#E5A93C]/10 text-[#E5A93C] border border-[#E5A93C]/20 text-[10px] rounded-full font-mono">
                {workspace.creatives.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("ai")}
            className={`flex items-center space-x-2 px-1 border-b-2 font-medium text-sm transition font-sans whitespace-nowrap ${
              activeTab === "ai"
                ? "border-[#E5A93C] text-[#E5A93C]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Brain className="w-4 h-4 text-[#E5A93C]" />
            <span>Gemini AI Insights Room</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          </button>

          <button
            onClick={() => setActiveTab("testing")}
            className={`flex items-center space-x-2 px-1 border-b-2 font-medium text-sm transition font-sans whitespace-nowrap ${
              activeTab === "testing"
                ? "border-[#E5A93C] text-[#E5A93C]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Testing & Approval Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab("datavault")}
            className={`flex items-center space-x-2 px-1 border-b-2 font-medium text-sm transition font-sans whitespace-nowrap ${
              activeTab === "datavault"
                ? "border-[#E5A93C] text-[#E5A93C]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Database className="w-4 h-4 text-[#E5A93C]" />
            <span>Campaign Data Vault</span>
            <span className="px-1.5 py-0.2 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 text-[9px] rounded-full font-mono uppercase font-semibold">
              Live DB
            </span>
          </button>

          <button
            onClick={() => setActiveTab("spec")}
            className={`flex items-center space-x-2 px-1 border-b-2 font-medium text-sm transition font-sans whitespace-nowrap ${
              activeTab === "spec"
                ? "border-[#E5A93C] text-[#E5A93C]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>System Spec Document</span>
          </button>

        </div>
      </nav>

      {/* MAIN LAYOUT CANVAS */}
      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-4 md:space-y-6">

        {/* NOTIFICATION LOG TRAY */}
        {alerts.length > 0 && (
          <div className="bg-[#181818]/80 border border-[#222] rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0 space-x-0 md:space-x-4">
            <div className="flex items-center space-x-3 truncate">
              <span className="flex-shrink-0 flex items-center justify-center p-1.5 rounded-md bg-amber-400/10 text-[#E5A93C]">
                <Bell className="w-4 h-4" />
              </span>
              <p className="text-xs text-slate-400 truncate">
                <span className="text-[#E5A93C] font-mono font-semibold uppercase mr-2">[Real-Time Telemetry]:</span>
                {alerts[0].msg}
              </p>
            </div>
            <div className="flex items-center space-x-4 flex-shrink-0 text-[10px] font-mono text-slate-500">
              <span>{alerts[0].time}</span>
              <button
                onClick={() => setAlerts([])}
                className="text-slate-400 hover:text-[#E5A93C] underline uppercase tracking-wider"
              >
                Clear Feed
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB 1: PERFORMANCE COMMANDER ==================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* Bento Grid Header Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 md:space-y-0">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white font-sans">
                  WORKSPACE MONITOR
                </h2>
                <p className="text-xs text-slate-400">
                  Calculated using unified APIs routing for <span className="text-white font-semibold">{workspace.name}</span> over {workspace.channels.filter(c => c.connected).length} active connections
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-6 w-full md:w-auto">
                
                {/* Simulated ROI Scaler Slider */}
                <div className="flex items-center space-x-3 bg-[#1A1A1A] border border-[#222] px-4 py-2.5 rounded-xl">
                  <div className="font-mono text-xs">
                    <span className="text-slate-500 uppercase block leading-3 text-[9px]">Simulated Media scale</span>
                    <span className="text-[#E5A93C] font-bold">{(spendMultiplier * 100).toFixed(0)}% Budget</span>
                  </div>
                  <input
                    aria-label="Adjust Spend Multiplier Slider"
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.1"
                    value={spendMultiplier}
                    onChange={(e) => setSpendMultiplier(parseFloat(e.target.value))}
                    className="accent-[#E5A93C] w-24 h-1 bg-[#222] rounded-lg cursor-pointer"
                  />
                  <button
                    onClick={() => setSpendMultiplier(1.0)}
                    title="Reset to 100%"
                    className="p-1 hover:text-[#E5A93C] transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Filter creatives slider */}
                <div className="flex items-center space-x-3 bg-[#1A1A1A] border border-[#222] px-4 py-2.5 rounded-xl">
                  <div className="font-mono text-xs">
                    <span className="text-slate-500 uppercase block leading-3 text-[9px]">Filter Hook Rate</span>
                    <span className="text-emerald-400 font-bold">&gt; {hookRateThreshold}%</span>
                  </div>
                  <input
                    aria-label="Adjust Hook Rate Threshold Slider"
                    type="range"
                    min="10"
                    max="65"
                    step="5"
                    value={hookRateThreshold}
                    onChange={(e) => setHookRateThreshold(parseInt(e.target.value))}
                    className="accent-emerald-400 w-24 h-1 bg-[#222] rounded-lg cursor-pointer"
                  />
                </div>

              </div>
            </div>

            {/* HIGH-FIDELITY BENTO METRICS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Metric Card 1: Total Spend */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-5 relative overflow-hidden group hover:border-[#E5A93C]/30 transition duration-300">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-mono text-slate-500 tracking-widest uppercase block mb-1 font-bold">
                    TOTAL SPENT
                  </span>
                  <span className="text-[10px] bg-amber-400/10 text-[#E5A93C] px-2 py-0.5 rounded font-mono font-bold">
                    CONNECTED
                  </span>
                </div>
                <div className="mt-2 flex items-baseline space-x-2">
                  <h3 className="text-3xl font-extrabold tracking-tight text-white font-mono">
                    ${metrics.spend.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </h3>
                  <span className="text-xs text-slate-500">USD</span>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400 font-mono">
                  <TrendingUp className="w-4 h-4 text-emerald-400 mr-1.5" />
                  <span>Target max: {workspace.monthlyBudget}</span>
                </div>
                {/* Design texture lines representing premium luxury card backing */}
                <div className="absolute right-0 bottom-0 top-0 w-24 opacity-5 pointer-events-none bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-[#E5A93C] to-transparent"></div>
              </div>

              {/* Metric Card 2: Combined ROAS */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-5 relative overflow-hidden group hover:border-emerald-500/30 transition duration-300">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-mono text-slate-500 tracking-widest uppercase block mb-1 font-bold">
                    AGGREGATE ROAS
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                    metrics.roas >= workspace.targetRoas
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}>
                    {metrics.roas >= workspace.targetRoas ? "MET TARGET" : "UNDER TARGET"}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline space-x-2">
                  <h3 className="text-3xl font-extrabold tracking-tight text-white font-mono text-[#E5A93C]">
                    {metrics.roas.toFixed(2)}x
                  </h3>
                  <span className="text-xs text-slate-500">Return</span>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400 font-mono">
                  <span className="font-semibold block mr-2 text-slate-500">GOAL:</span>
                  <span className="text-slate-300">{workspace.targetRoas}x Target ROAS</span>
                </div>
                {/* Simulated color bar on the bottom showing healthy delta color status */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 transition-all duration-300 ${
                  metrics.roas >= workspace.targetRoas ? "bg-emerald-500" : "bg-amber-500"
                }`}></div>
              </div>

              {/* Metric Card 3: Target vs Actual CPA */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-5 relative overflow-hidden group hover:border-[#E5A93C]/30 transition duration-300">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-mono text-slate-500 tracking-widest uppercase block mb-1 font-bold">
                    AVERAGE CPA
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                    metrics.cpa <= workspace.targetCpa
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}>
                    {metrics.cpa <= workspace.targetCpa ? "HEALTHY" : "CRITICAL"}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline space-x-2">
                  <h3 className="text-3xl font-extrabold tracking-tight text-white font-mono">
                    ${metrics.cpa.toFixed(2)}
                  </h3>
                  <span className="text-xs text-slate-500">USD</span>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400 font-mono">
                  <span className="font-semibold block mr-2 text-slate-400">CEILING:</span>
                  <span className="text-rose-400 font-semibold">${workspace.targetCpa} Math</span>
                </div>
              </div>

              {/* Metric Card 4: Total Revenue */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-5 relative overflow-hidden group hover:border-emerald-500/30 transition duration-300">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-mono text-slate-500 tracking-widest uppercase block mb-1 font-bold">
                    TRACKED REVENUE
                  </span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold">
                    RECORDS VERIFIED
                  </span>
                </div>
                <div className="mt-2 flex items-baseline space-x-2">
                  <h3 className="text-3xl font-extrabold tracking-tight text-emerald-400 font-mono">
                    ${metrics.revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </h3>
                  <span className="text-xs text-slate-500">USD</span>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400 font-mono">
                  <span className="text-emerald-400 mr-1.5 font-bold font-serif">✦</span>
                  <span>Conversions Count: {metrics.conversions} purchases</span>
                </div>
              </div>

            </div>

            {/* PERFORMANCE VISUALIZER: CUSTOM AREA TREND CHART */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Grid: Revenue vs Spend Trend Chart (Dual-Axis Custom Vector SVG) */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 lg:col-span-2 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                      MEDIA EFFICIENCY CURVE (REVENUE vs SPEND)
                    </h4>
                    <p className="text-xs text-slate-400">
                      Calculated on {dateRange === "7d" ? "7 Days interval" : dateRange === "30d" ? "30 Days interval" : "Year to Date"}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4 mt-2 sm:mt-0 font-mono text-xs">
                    <div className="flex items-center space-x-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#E5A93C]"></span>
                      <span className="text-slate-400">Tracked Revenue</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="h-2 w-1 bg-slate-500 rounded-full"></span>
                      <span className="text-slate-400">Ad Spend</span>
                    </div>
                  </div>
                </div>

                {/* Highly Responsive Custom SVG Area Graph mapping Workspace data dynamically */}
                <div className="relative pt-2 h-64 bg-[#1A1A1A] border border-[#222] rounded-xl flex items-center justify-center overflow-hidden">
                  
                  {/* Grid Lines background */}
                  <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none py-6 px-12 opacity-15">
                    <div className="border-b border-[#222] w-full"></div>
                    <div className="border-b border-[#222] w-full"></div>
                    <div className="border-b border-[#222] w-full"></div>
                    <div className="border-b border-[#222] w-full"></div>
                    <div className="border-b border-[#222] w-full"></div>
                  </div>

                  {/* Dynamic drawing containing curves for spend & revenue */}
                  <svg className="w-full h-full p-4" viewBox="0 0 500 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="goldGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E5A93C" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#E5A93C" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="greyGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8A94A6" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#8A94A6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Spend Area and Stroke */}
                    <path
                      d={`M 10 180 Q 125 ${180 - 40 * spendMultiplier} 250 ${180 - 80 * spendMultiplier} T 490 ${180 - 110 * spendMultiplier} L 490 195 L 10 195 Z`}
                      fill="url(#greyGlow)"
                    />
                    <path
                      d={`M 10 180 Q 125 ${180 - 40 * spendMultiplier} 250 ${180 - 80 * spendMultiplier} T 490 ${180 - 110 * spendMultiplier}`}
                      fill="none"
                      stroke="#818CF8"
                      strokeWidth="2"
                    />

                    {/* Revenue Area and Stroke */}
                    <path
                      d={`M 10 170 Q 125 ${170 - 80 * spendMultiplier} 250 ${170 - 130 * spendMultiplier} T 490 ${170 - 158 * spendMultiplier} L 490 195 L 10 195 Z`}
                      fill="url(#goldGlow)"
                    />
                    <path
                      d={`M 10 170 Q 125 ${170 - 80 * spendMultiplier} 250 ${170 - 130 * spendMultiplier} T 490 ${170 - 158 * spendMultiplier}`}
                      fill="none"
                      stroke="#E5A93C"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />

                    {/* Dynamic Data Labels inside SVG */}
                    <circle cx="250" cy={170 - 130 * spendMultiplier} r="4" fill="#E5A93C" />
                    <circle cx="490" cy={170 - 158 * spendMultiplier} r="4" fill="#E5A93C" />
                  </svg>

                  {/* Absolute Labels */}
                  <div className="absolute top-4 left-4 text-[9px] font-mono text-slate-500 leading-normal">
                    MAX: ${(metrics.revenue * 1.2).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </div>
                  <div className="absolute bottom-4 left-4 text-[9px] font-mono text-slate-500">
                    BASE: $0
                  </div>
                  <div className="absolute bottom-1 right-4 text-[9px] font-mono text-slate-500 uppercase">
                    Launch Timeline
                  </div>
                </div>
              </div>

              {/* Right Grid: Platform Spends Distribution */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                    CHANNEL ALLOCATION
                  </h4>
                  <p className="text-xs text-slate-400">
                    Calculated on dynamic actual values
                  </p>
                </div>

                {/* Display connected platforms and comparative spend graphs */}
                <div className="space-y-4 py-2 flex-grow">
                  {workspace.channels.map((chan) => {
                    const isConnected = chan.connected;
                    const calculatedSpend = chan.spend * spendMultiplier;
                    const percentOfTotal = metrics.spend > 0 ? (calculatedSpend / metrics.spend) * 100 : 0;

                    return (
                      <div key={chan.name} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <div className="flex items-center space-x-2">
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              isConnected ? "bg-[#E5A93C]" : "bg-slate-600"
                            }`}></span>
                            <span className="text-white font-semibold">{chan.name}</span>
                          </div>
                          <div className="text-slate-400">
                            {isConnected ? (
                              <span>
                                ${calculatedSpend.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                <span className="text-slate-500 text-[10px] ml-1">({percentOfTotal.toFixed(0)}%)</span>
                              </span>
                            ) : (
                              <span className="text-slate-600 lowercase italic">Not Connected</span>
                            )}
                          </div>
                        </div>

                        {/* Comparative horizontal charts indicator */}
                        <div className="h-2 w-full bg-[#1A1A1A] border border-[#222] rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] h-full duration-500 transition-all rounded-full"
                            style={{ width: `${isConnected ? percentOfTotal : 0}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[#222] pt-4 flex justify-between items-center text-xs font-mono text-slate-500">
                  <span>API Telemetry: OK</span>
                  <span>TLS: ESTABLISHED</span>
                </div>

              </div>
            </div>

            {/* CREATIVE CLASSIFICATION ROOM: BEST vs UNDERPERFORMING IN REAL TIME */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Left Column: Top Winning Ads */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-mono">
                    WINNERS
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Top Performing Ad Creatives
                  </h3>
                </div>

                <div className="space-y-4">
                  {workspace.creatives
                    .filter((c) => c.approvalStatus === "Live" && c.roas >= workspace.targetRoas && c.hookRate >= hookRateThreshold)
                    .map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedCreativeDetail(c);
                          setActiveTab("library");
                        }}
                        className="flex items-center space-x-4 bg-[#1A1A1A] border border-[#222] p-4 rounded-xl cursor-pointer hover:border-[#E5A93C]/40 group transition"
                      >
                        <div className="relative h-14 w-14 bg-[#121212] rounded-lg overflow-hidden border border-[#222] flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={c.url}
                            alt={c.title}
                            className="object-cover h-full w-full opacity-65 group-hover:scale-105 transition"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute right-1 bottom-1 text-[8px] bg-[#E5A93C] text-[#0A0A0A] font-extrabold px-1 py-0.2 rounded font-mono">
                            {c.type.toUpperCase()}
                          </div>
                        </div>
                        <div className="flex-grow min-w-0">
                          <h4 className="text-xs font-semibold text-white truncate leading-tight group-hover:text-[#E5A93C] transition">
                            {c.title}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-mono tracking-wide">{c.platform} • {c.format}</span>
                          
                          {/* Micro Performance Badges within card */}
                          <div className="flex items-center space-x-3 mt-1.5">
                            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                              {c.roas.toFixed(2)}x ROAS
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              Hook: {c.hookRate}%
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              Conv: {c.conversions}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-[#E5A93C] group-hover:translate-x-1 transition flex-shrink-0" />
                      </div>
                    ))}
                  
                  {workspace.creatives.filter((c) => c.approvalStatus === "Live" && c.roas >= workspace.targetRoas && c.hookRate >= hookRateThreshold).length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-500 font-mono italic">
                      No active creatives are exceeding the current filter parameters. Lower filters to show candidates.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Creative Fatigue Alert Log */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1 px-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-mono">
                    FATIGUE AUDIT
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Underperforming or Fatigued Candidates
                  </h3>
                </div>

                <div className="space-y-4">
                  {workspace.creatives
                    .filter((c) => c.approvalStatus === "Live" && (c.roas < workspace.targetRoas || c.ctr < 2.5))
                    .map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setSelectedCreativeDetail(c);
                          setActiveTab("library");
                        }}
                        className="flex items-center space-x-4 bg-[#1A1A1A] border border-[#222] p-4 rounded-xl cursor-pointer hover:border-[#E5A93C]/40 group transition"
                      >
                        <div className="relative h-14 w-14 bg-[#121212] rounded-lg overflow-hidden border border-[#222] flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={c.url}
                            alt={c.title}
                            className="object-cover h-full w-full opacity-65 group-hover:scale-105 transition"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute right-1 bottom-1 text-[8px] bg-slate-700 text-slate-200 font-mono px-1 py-0.2 rounded">
                            {c.type.toUpperCase()}
                          </div>
                        </div>
                        <div className="flex-grow min-w-0">
                          <h4 className="text-xs font-semibold text-white truncate leading-tight group-hover:text-amber-500 transition">
                            {c.title}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-mono tracking-wide">{c.platform} • {c.format}</span>
                          
                          {/* Micro Performance Badges */}
                          <div className="flex items-center space-x-3 mt-1.5">
                            <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.2 rounded">
                              {c.roas.toFixed(2)}x ROAS
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              CTR: {c.ctr}%
                            </span>
                            <span className="text-[10px] font-mono text-rose-300">
                              CPA: ${c.cpa}
                            </span>
                          </div>
                        </div>
                        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 animate-pulse" />
                      </div>
                    ))}

                  {workspace.creatives.filter((c) => c.approvalStatus === "Live" && (c.roas < workspace.targetRoas || c.ctr < 2.5)).length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-500 font-mono italic">
                      Amazing! All active creatives are exceeding performance target thresholds.
                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>
        )}


        {/* ==================== TAB 2: CREATIVE LIBRARY SUITE ==================== */}
        {activeTab === "library" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Lihrary control rail Left (3 cols) */}
            <div className="lg:col-span-3 space-y-6">
                     {/* Asset Ingest Simulator Form */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-5 space-y-4">
                <div className="flex items-center space-x-2">
                  <Upload className="w-4 h-4 text-[#E5A93C]" />
                  <h3 className="text-xs font-mono uppercase tracking-widest text-white leading-none">
                    Asset Ingestion Tube
                  </h3>
                </div>

                <form onSubmit={handleManualUploadSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">
                      Creative Title
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Royal Pouring macro cut"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-[#222] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">
                      Form Factor
                    </label>
                    <select
                      value={uploadForm.type}
                      onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-[#222] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                    >
                      <option value="video">Cinematic Video</option>
                      <option value="ugc">Raw UGC Creator</option>
                      <option value="image">Static High-Contrast Post</option>
                      <option value="carousel">Multi-panel Carousel</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">
                      Platform Channel
                    </label>
                    <select
                      value={uploadForm.platform}
                      onChange={(e) => setUploadForm({ ...uploadForm, platform: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-[#222] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                    >
                      <option value="Meta Ads">Meta Ads (FB/IG)</option>
                      <option value="TikTok Ads">TikTok Ads</option>
                      <option value="Snapchat Ads">Snapchat Ads</option>
                      <option value="Google Ads">Google Ads Suite</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">
                      Funnel Stage
                    </label>
                    <select
                      value={uploadForm.funnelStage}
                      onChange={(e) => setUploadForm({ ...uploadForm, funnelStage: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-[#222] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                    >
                      <option value="TOFU">TOFU (Cold Audience Hooking)</option>
                      <option value="MOFU">MOFU (Value & Consideration)</option>
                      <option value="BOFU">BOFU (Price discount / Retargeting)</option>
                    </select>
                  </div>

                  {/* Drag-And-Drop Sim Core Box */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`mt-4 border border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                      isDragOver
                        ? "border-[#E5A93C] bg-[#E5A93C]/5"
                        : "border-[#222] hover:border-slate-500 bg-[#1A1A1A]"
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="p-2 rounded-full bg-slate-800/50 text-[#E5A93C]">
                        {isUploading ? (
                          <RefreshCw className="w-5 h-5 animate-spin" />
                        ) : (
                          <Upload className="w-5 h-5" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider font-semibold">
                        {isUploading ? "INGESTING GRAPH ASSETS..." : "DRAG FILES HERE TO SIMULATE"}
                      </p>
                      <span className="text-[9px] text-slate-500 leading-normal block">
                        Accepts raw video elements or static PNGs instantly
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0A0A0A] text-xs font-extrabold uppercase py-2.5 rounded-lg tracking-wider hover:opacity-90 transition mt-2"
                  >
                    DEPLOY TO WORKSPACE PIPELINE
                  </button>
                </form>

              </div>

              {/* Filtering Suite Sidebar */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-5 space-y-5">
                <div className="flex justify-between items-center border-b border-[#222] pb-3">
                  <div className="flex items-center space-x-2">
                    <Filter className="w-4 h-4 text-[#E5A93C]" />
                    <h3 className="text-xs font-mono uppercase tracking-widest text-white leading-none">
                      Filter Stack
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setLibFormatFilter("all");
                      setLibFunnelFilter("all");
                      setLibStatusFilter("all");
                      setLibSearchQuery("");
                    }}
                    className="text-[9px] text-slate-500 underline font-mono hover:text-[#E5A93C] uppercase tracking-wider"
                  >
                    Reset all
                  </button>
                </div>

                {/* Text search input */}
                <div>
                  <label htmlFor="lib-search" className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">
                    Search details
                  </label>
                  <input
                    id="lib-search"
                    type="text"
                    placeholder="Search titles, hooks, angles..."
                    value={libSearchQuery}
                    onChange={(e) => setLibSearchQuery(e.target.value)}
                    className="w-full bg-[#1A1A1A] border border-[#222] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                  />
                </div>

                {/* Format Factor */}
                <div className="space-y-1.5">
                  <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Format Shape
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {["all", "video", "ugc", "image", "carousel"].map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setLibFormatFilter(fmt)}
                        className={`px-2 py-1 rounded text-2xs font-mono border uppercase tracking-wider transition ${
                          libFormatFilter === fmt
                            ? "bg-[#E5A93C] text-[#0A0A0A] border-[#E5A93C] font-extrabold"
                            : "bg-[#1A1A1A] text-slate-400 border-[#222] hover:text-white"
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Funnel Objective */}
                <div className="space-y-1.5">
                  <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Funnel segment target
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {["all", "TOFU", "MOFU", "BOFU"].map((fun) => (
                      <button
                        key={fun}
                        onClick={() => setLibFunnelFilter(fun)}
                        className={`px-2 py-1 rounded text-2xs font-mono border uppercase tracking-wider transition ${
                          libFunnelFilter === fun
                            ? "bg-[#E5A93C] text-[#0A0A0A] border-[#E5A93C] font-extrabold"
                            : "bg-[#1A1A1A] text-slate-400 border-[#222] hover:text-white"
                        }`}
                      >
                        {fun}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Stage */}
                <div className="space-y-1.5">
                  <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Approval Milestone
                  </span>
                  <div className="flex flex-col space-y-1">
                    {["all", "Live", "Client Review", "Internal Review", "Draft"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setLibStatusFilter(st)}
                        className={`w-full text-left px-3 py-1.5 rounded text-xs font-sans transition flex items-center justify-between ${
                          libStatusFilter === st
                            ? "bg-[#E5A93C]/10 text-[#E5A93C] border-l-2 border-[#E5A93C] font-semibold"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/30"
                        }`}
                      >
                        <span>{st}</span>
                        <ChevronDown className="w-3 h-3 hover:translate-x-0.5" />
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Library Grid Core Area (9 cols) */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#121212] border border-[#222] rounded-2xl p-4 px-6 space-y-2 sm:space-y-0">
                <div>
                  <h2 className="text-md font-bold tracking-tight text-white uppercase">
                    Unified Asset Catalog System
                  </h2>
                  <p className="text-xs text-slate-400 leading-normal">
                    Displaying results sorted by latest uploaded creation timeline
                  </p>
                </div>
                <div className="text-xs font-mono text-slate-500">
                  TOTAL ASSETS LOADED: {workspace.creatives.length}
                </div>
              </div>

              {/* Creative grid layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {workspace.creatives
                  .filter((c) => {
                    const matchesFormat = libFormatFilter === "all" || c.type === libFormatFilter;
                    const matchesFunnel = libFunnelFilter === "all" || c.funnelStage === libFunnelFilter;
                    const matchesStatus = libStatusFilter === "all" || c.approvalStatus === libStatusFilter;
                    const matchesSearch =
                      c.title.toLowerCase().includes(libSearchQuery.toLowerCase()) ||
                      c.creativeAngle.toLowerCase().includes(libSearchQuery.toLowerCase()) ||
                      c.hook.toLowerCase().includes(libSearchQuery.toLowerCase());
                    return matchesFormat && matchesFunnel && matchesStatus && matchesSearch;
                  })
                  .map((c) => {
                    // Check if creative meets target parameters
                    const isFading = c.approvalStatus === "Live" && c.roas < workspace.targetRoas;
                    const isSuccessful = c.approvalStatus === "Live" && c.roas >= workspace.targetRoas;

                    return (
                      <div
                        key={c.id}
                        className="bg-[#121212] border border-[#222] rounded-2xl overflow-hidden group hover:border-[#E5A93C]/40 transition duration-300 flex flex-col justify-between"
                      >
                        {/* Thumbnail block */}
                        <div className="relative h-44 bg-[#1A1A1A] overflow-hidden border-b border-[#222] cursor-pointer" onClick={() => setSelectedCreativeDetail(c)}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={c.url}
                            alt={c.title}
                            className="object-cover h-full w-full opacity-65 group-hover:scale-105 duration-500 transition"
                            referrerPolicy="no-referrer"
                          />
                          
                          {/* Overlay platform icon and type tag */}
                          <div className="absolute top-3 left-3 bg-[#1A1A1A]/95 backdrop-blur border border-[#222] px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-widest text-[#E5A93C]">
                            {c.platform}
                          </div>

                          <div className="absolute top-3 right-3 bg-black/70 px-2 py-0.5 rounded text-[9px] font-mono text-slate-300">
                            v{c.version}
                          </div>

                          {/* Level indicator status */}
                          <div className="absolute bottom-3 left-3 flex items-center space-x-2">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                              c.approvalStatus === "Live"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}>
                              {c.approvalStatus.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        {/* Text and fields section */}
                        <div className="p-4 space-y-3 cursor-pointer flex-grow" onClick={() => setSelectedCreativeDetail(c)}>
                          <div>
                            <span className="text-[9px] font-mono text-slate-500 tracking-widest block uppercase">
                              {c.format} • {c.funnelStage}
                            </span>
                            <h4 className="text-xs font-bold text-white uppercase tracking-normal truncate group-hover:text-[#E5A93C] transition">
                              {c.title}
                            </h4>
                          </div>

                          <div className="text-[10px] text-slate-400 leading-snug line-clamp-2 italic">
                            &quot;{c.creativeAngle}&quot;
                          </div>

                          {/* Key performance micro labels if Live */}
                          {c.approvalStatus === "Live" && (
                            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#222] text-center">
                              <div className="bg-[#1A1A1A]/70 p-1.5 rounded-lg border border-[#222]">
                                <span className="block text-[8px] font-mono text-slate-500 uppercase leading-3">ROAS</span>
                                <span className={`text-xs font-bold font-mono ${isSuccessful ? "text-emerald-400" : "text-rose-400"}`}>
                                  {c.roas.toFixed(1)}x
                                </span>
                              </div>
                              <div className="bg-[#1A1A1A]/70 p-1.5 rounded-lg border border-[#222]">
                                <span className="block text-[8px] font-mono text-slate-500 uppercase leading-3">CTR</span>
                                <span className="text-xs font-semibold font-mono text-white">
                                  {c.ctr.toFixed(1)}%
                                </span>
                              </div>
                              <div className="bg-[#1A1A1A]/70 p-1.5 rounded-lg border border-[#222]">
                                <span className="block text-[8px] font-mono text-slate-500 uppercase leading-3">HOOK</span>
                                <span className="text-xs font-semibold font-mono text-[#E5A93C]">
                                  {c.hookRate.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          )}

                          {c.approvalStatus !== "Live" && (
                            <div className="py-2.5 bg-[#1A1A1A] text-center rounded border border-[#222] text-[9px] font-mono text-slate-500 uppercase">
                              Ingested & Enqueued for approval
                            </div>
                          )}
                        </div>

                        {/* Actions floor card */}
                        <div className="px-4 py-3 bg-[#1A1A1A]/90 border-t border-[#222] flex justify-between items-center">
                          <button
                            onClick={() => setSelectedCreativeDetail(c)}
                            className="text-2xs font-mono uppercase text-[#E5A93C] tracking-widest hover:underline flex items-center space-x-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            <span>Audit Asset</span>
                          </button>
                          
                          <div className="flex items-center space-x-1.5 text-[9px] text-gray-500 font-mono">
                            <Clock className="w-3 h-3 text-gray-600" />
                            <span>{c.launchDate}</span>
                          </div>
                        </div>

                      </div>
                    );
                  })}
              </div>

            </div>

          </div>
        )}

        {/* ==================== SELECTED CREATIVE DETAIL MODAL OVERLAY ==================== */}
        {selectedCreativeDetail && (
          <div className="fixed inset-0 bg-[#0A0A0A]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#121212] border border-[#222] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
              
              {/* Close controls Absolute */}
              <button
                onClick={() => setSelectedCreativeDetail(null)}
                className="absolute top-4 right-4 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-705 h-8 w-8 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>

              <div className="p-6 md:p-8 space-y-6">
                
                {/* Header identifying the detail asset */}
                <div className="border-b border-[#222] pb-4">
                  <div className="flex items-center space-x-3 text-2xs font-mono text-[#E5A93C] uppercase tracking-widest">
                    <span>{selectedCreativeDetail.platform}</span>
                    <span>•</span>
                    <span>{selectedCreativeDetail.format}</span>
                    <span>•</span>
                    <span>{selectedCreativeDetail.funnelStage} Target</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white uppercase tracking-tight mt-1">
                    {selectedCreativeDetail.title}
                  </h3>
                </div>

                {/* Sub grid layout */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  
                  {/* Left component: visual model display */}
                  <div className="md:col-span-5 space-y-4">
                    <div className="relative rounded-xl overflow-hidden bg-black aspect-square border border-[#222]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedCreativeDetail.url}
                        alt="Creative Display Preview"
                        className="object-cover h-full w-full opacity-70"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-50"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="p-4 rounded-full bg-[#E5A93C]/10 text-[#E5A93C] border border-[#E5A93C]/40 animate-pulse">
                          <Eye className="w-8 h-8" />
                        </div>
                      </div>
                    </div>

                    {/* Metadata details list */}
                    <div className="bg-[#1A1A1A] border border-[#222] rounded-xl p-4 space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">MARKET COHORT</span>
                        <span className="text-white text-right">{selectedCreativeDetail.market}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">VOICE/LANGUAGE</span>
                        <span className="text-white">{selectedCreativeDetail.language}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">VERSION RECORD</span>
                        <span className="text-white font-bold text-[#E5A93C]">v{selectedCreativeDetail.version}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">CREATIVE OWNER</span>
                        <span className="text-white">{selectedCreativeDetail.owner}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Component: Performance Audit & Approvals */}
                  <div className="md:col-span-7 space-y-6">
                    
                    {/* Tactical descriptions */}
                    <div className="space-y-3 bg-[#1A1A1A] border border-[#222] rounded-xl p-5">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block font-semibold">Creative Visual Angle</span>
                        <p className="text-xs text-white leading-relaxed mt-0.5">&quot;{selectedCreativeDetail.creativeAngle}&quot;</p>
                      </div>
                      <div className="border-t border-[#222] pt-2.5">
                        <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block font-semibold">Video Hook Concept</span>
                        <p className="text-xs text-[#E5A93C] leading-normal font-mono mt-0.5">&quot;{selectedCreativeDetail.hook}&quot;</p>
                      </div>
                      <div className="border-t border-[#222] pt-2.5">
                        <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block font-semibold">Copy CTA Stencil</span>
                        <p className="text-xs text-slate-300 leading-normal font-mono mt-0.5">&quot;{selectedCreativeDetail.cta}&quot;</p>
                      </div>
                    </div>

                    {/* Approval pipeline change controller */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-400 font-mono block uppercase">Approval status driver</span>
                      <div className="flex flex-wrap gap-1.5 bg-[#1A1A1A] p-1.5 rounded-lg border border-[#222]">
                        {["Draft", "Internal Review", "Client Review", "Approved", "Live"].map((stage) => {
                          const isActive = selectedCreativeDetail.approvalStatus === stage;
                          return (
                            <button
                              key={stage}
                              onClick={() => {
                                handleChangeApprovalStatus(stage as any);
                                setAlerts((prev) => [
                                  {
                                    id: `status-alert-${Date.now()}`,
                                    type: "info",
                                    msg: `${selectedCreativeDetail.title}: approval pipeline altered to [${stage.toUpperCase()}]`,
                                    time: "Just now",
                                  },
                                  ...prev,
                                ]);
                              }}
                              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition ${
                                isActive
                                  ? "bg-[#E5A93C] text-[#0A0A0A] font-extrabold"
                                  : "text-slate-400 hover:text-white hover:bg-slate-800"
                              }`}
                            >
                              {stage}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Comment Ingester Section */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-mono uppercase tracking-widest text-white">
                        Review comments log ({selectedCreativeDetail.comments.length})
                      </h4>

                      <form onSubmit={handleAddComment} className="flex space-x-2">
                        <input
                          required
                          type="text"
                          placeholder="Add markup note, creative feedback, calligraphic adjustments..."
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          className="flex-grow bg-[#1A1A1A] border border-[#222] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                        />
                        <button
                          type="submit"
                          className="p-2 bg-[#E5A93C] text-[#0A0A0A] rounded-lg hover:opacity-90 transition cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>

                      {/* Display comments chronologically */}
                      <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
                        {selectedCreativeDetail.comments.map((comm) => (
                          <div key={comm.id} className="bg-[#1A1A1A]/80 p-3 rounded-lg border border-[#222] text-xs">
                            <div className="flex justify-between items-start text-[10px] text-slate-400 font-mono mb-1">
                              <div>
                                <span className="font-semibold text-[#E5A93C]">{comm.user}</span>
                                <span className="text-gray-600 block sm:inline sm:ml-2">({comm.role})</span>
                              </div>
                              <span className="text-gray-600 font-light">{comm.timestamp}</span>
                            </div>
                            <p className="text-gray-300 italic leading-snug">&quot;{comm.text}&quot;</p>
                          </div>
                        ))}
                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>
          </div>
        )}


        {/* ==================== TAB 3: GEMINI AI INSIGHTS ROOM ==================== */}
        {activeTab === "ai" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left controller tab (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Context Trigger panel */}
              <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-5">
                <div className="flex items-center space-x-2">
                  <Brain className="w-5 h-5 text-[#E5A93C]" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    GEMINI ANALYST PORTAL
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Triggers a server-side audit via <span className="text-white font-semibold">Gemini 3.5 Flash</span> mapping this workspace&apos;s active numbers, channel logs, and creative titles directly.
                </p>

                {/* Pre-scripted buttons */}
                <div className="space-y-2.5 pt-2">
                  <span className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider font-semibold">
                    Quick Tactical Audits:
                  </span>
                  <button
                    onClick={() => handleQuickInsight("scaling")}
                    disabled={isAiLoading}
                    className="w-full text-left bg-[#1A1A1A] hover:bg-slate-800 border border-[#222] hover:border-[#E5A93C]/40 p-3 rounded-xl transition text-xs font-sans text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer"
                  >
                    <span>Budget Scaling Audit Directive</span>
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-[#E5A93C] transition" />
                  </button>

                  <button
                    onClick={() => handleQuickInsight("fatigue")}
                    disabled={isAiLoading}
                    className="w-full text-left bg-[#1A1A1A] hover:bg-slate-800 border border-[#222] hover:border-[#E5A93C]/40 p-3 rounded-xl transition text-xs font-sans text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer"
                  >
                    <span>Creative Fatigue & Variations Proposal</span>
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-[#E5A93C] transition" />
                  </button>

                  <button
                    onClick={() => handleQuickInsight("testing")}
                    disabled={isAiLoading}
                    className="w-full text-left bg-[#1A1A1A] hover:bg-slate-800 border border-[#222] hover:border-[#E5A93C]/40 p-3 rounded-xl transition text-xs font-sans text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer"
                  >
                    <span>High-Tempo Creative Testing Frame</span>
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-[#E5A93C] transition" />
                  </button>
                </div>

                {/* Custom input panel */}
                <div className="border-t border-[#222] pt-4 space-y-2">
                  <label className="block text-[10px] text-slate-400 uppercase font-mono tracking-wider font-semibold">
                    Custom Analytical Directive:
                  </label>
                  <textarea
                    rows={4}
                    placeholder="E.g., Compare our Snapchat ROAS to TikTok performance and give me 5 hooks for BoFU retargeting."
                    value={customAiPrompt}
                    onChange={(e) => setCustomAiPrompt(e.target.value)}
                    className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40 placeholder:text-slate-600"
                  />
                  <button
                    onClick={() => generateAiInsights(customAiPrompt)}
                    disabled={isAiLoading}
                    className="w-full bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0A0A0A] text-xs font-extrabold py-3 rounded-xl uppercase tracking-wider hover:opacity-95 transition flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    {isAiLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-[#0A0A0A]" />
                        <span>CONSULTING KNOWLEDGE MATRIX...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#010101]" />
                        <span>RUN GENERAL AUDIT ANALYSIS</span>
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>

            {/* Right Display section (8 cols) */}
            <div className="lg:col-span-8 bg-[#121212] border border-[#222] rounded-2xl min-h-[500px] flex flex-col justify-between">
              
              {/* Header inside display board */}
              <div className="border-b border-[#222] p-6 flex justify-between items-center bg-slate-900/10">
                <div className="flex items-center space-x-3">
                  <div className="h-2 w-2 rounded-full bg-[#E5A93C] animate-pulse"></div>
                  <h3 className="text-xs font-mono uppercase tracking-widest text-[#E4E6EB]">
                    Active Insights Manifest Screen
                  </h3>
                </div>
                <button
                  onClick={() => {
                    if (!aiResponse) return;
                    const blob = new Blob([aiResponse], { type: "text/plain" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `${workspace.id}-ai-insights-report.txt`;
                    link.click();
                  }}
                  disabled={!aiResponse}
                  className="text-slate-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed flex items-center space-x-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>EXPORT TXT</span>
                </button>
              </div>

              {/* Central text block */}
              <div className="flex-grow p-6 space-y-4">
                
                {isAiLoading && (
                  <div className="flex flex-col items-center justify-center h-96 space-y-4 text-center">
                    <div className="relative">
                      {/* Dual pulse circles */}
                      <div className="absolute inset-0 rounded-full h-16 w-16 bg-[#E5A93C] opacity-10 animate-ping"></div>
                      <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#E5A93C] to-[#604E1F] flex items-center justify-center shadow-lg shadow-[#E5A93C]/20 border border-[#E5A93C]/20 text-[#0A0A0A] font-bold text-xl">
                        ✦
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-slate-500 uppercase tracking-widest animate-pulse leading-normal">
                        Syncing workspace numbers ... formulation audit logs
                      </p>
                      <h4 className="text-sm font-bold text-white uppercase mt-1">
                        GEMINI AI NEURAL COG ACTION LIVE
                      </h4>
                    </div>
                  </div>
                )}

                {aiError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 p-5 rounded-2xl space-y-2 text-rose-400 text-xs text-center font-mono">
                    <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
                    <h5 className="font-bold uppercase tracking-wider">Communication Exception</h5>
                    <p>{aiError}</p>
                    <span className="text-slate-500 block text-[10px] mt-2 leading-relaxed">
                      Please verify that your process env variable database secrets in Settings contain a fully functional Gemini key.
                    </span>
                  </div>
                )}

                {!aiResponse && !isAiLoading && !aiError && (
                  <div className="flex flex-col items-center justify-center h-96 text-center text-slate-500 space-y-3 font-sans">
                    <Brain className="w-12 h-12 text-[#222222] hover:rotate-12 transition duration-500 cursor-pointer" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vault Awaiting Query Directive</h4>
                      <p className="text-2xs text-slate-500 max-w-sm mx-auto mt-1 leading-normal">
                        Deploy one of our quick tactical blueprints on the left, or write a custom performance command to prompt deep analytical execution.
                      </p>
                    </div>
                  </div>
                )}

                {aiResponse && (
                  <div className="prose prose-invert prose-xs max-w-none prose-headings:text-white prose-headings:font-bold font-sans text-xs leading-relaxed text-slate-300 space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {/* Basic Markdown rendering converter simple block */}
                    {aiResponse.split("\n").map((line, index) => {
                      if (line.startsWith("###")) {
                        return <h5 key={index} className="text-sm font-bold tracking-tight text-[#E5A93C] uppercase pt-3 mb-1">{line.replace("###", "")}</h5>;
                      } else if (line.startsWith("##")) {
                        return <h4 key={index} className="text-md font-bold text-white border-b border-[#222] pb-2 pt-4 uppercase tracking-wider mb-2">{line.replace("##", "")}</h4>;
                      } else if (line.startsWith("-") || line.startsWith("*")) {
                        return (
                          <div key={index} className="flex items-start space-x-2 pl-2">
                            <span className="text-[#E5A93C] font-extrabold mr-1">•</span>
                            <span>{line.substring(2)}</span>
                          </div>
                        );
                      } else if (line.trim().length > 0) {
                        return <p key={index} className="leading-relaxed leading-normal">{line}</p>;
                      }
                      return <div key={index} className="h-1.5"></div>;
                    })}
                  </div>
                )}

              </div>

              {/* Status footer banner */}
              <div className="border-t border-[#222] p-4 bg-[#1A1A1A]/90 flex justify-between items-center text-[10px] font-mono text-slate-500">
                <span>MODEL: GEMINI-3.5-FLASH</span>
                <span>TOKEN DEPLOYMENT: AUTO</span>
              </div>

            </div>

          </div>
        )}


        {/* ==================== TAB 4: TESTING & WORKFLOW MATRIX ==================== */}
        {activeTab === "testing" && (
          <div className="space-y-6">
            
            {/* Header info */}
            <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center space-y-2 md:space-y-0">
              <div>
                <h3 className="text-md font-bold uppercase tracking-wider text-white">
                  HYPOTHETICAL A/B TESTING CHAMBERS
                </h3>
                <p className="text-xs text-slate-400 leading-normal">
                  Tracks and compares copy variations, visual hooks, sound treatments, and placement groups.
                </p>
              </div>
              <div className="text-xs font-mono text-slate-400 bg-[#1A1A1A] border border-[#222] p-2.5 rounded-lg">
                CURRENT MATRIX STATUS: {workspace.id === "oudh-co" ? "2 ACTIVE CHAMBERS" : workspace.id === "zora-beauty" ? "1 ACTIVE CHAMBER" : "AWAITING SCHEDULING"}
              </div>
            </div>

            {/* Test Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {workspace.tests.map((test) => (
                <div
                  key={test.id}
                  className="bg-[#121212] border border-[#222] rounded-2xl p-6 relative overflow-hidden group hover:border-[#E5A93C]/40 transition duration-300 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] bg-[#E5A93C]/10 text-[#E5A93C] border border-[#E5A93C]/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                        CAMP_TESTID: {test.id}
                      </span>
                      <span className={`text-[10px] uppercase font-mono font-bold ${
                        test.status === "Completed" ? "text-emerald-400" : "text-amber-400"
                      }`}>
                        {test.status}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white uppercase tracking-normal">
                      {test.name}
                    </h4>

                    {/* Hypothesis matrix block */}
                    <div className="bg-[#1A1A1A] border border-[#222] p-3 rounded-lg text-xs space-y-1">
                      <span className="text-[9px] font-mono text-[#E5A93C] uppercase block tracking-wider font-semibold">Test Hypothesis</span>
                      <p className="text-slate-300 italicLeading snug">&quot;{test.hypothesis}&quot;</p>
                    </div>

                    {/* Target and parameters lists */}
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-1">
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">KPI metric</span>
                        <span className="text-white font-semibold">{test.kpi}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Testing Budget</span>
                        <span className="text-white font-semibold">${test.budget.toLocaleString()} USD</span>
                      </div>
                    </div>

                    {/* Variations array display */}
                    <div className="space-y-1 pt-2 border-t border-[#222] text-xs">
                      <span className="text-[9px] text-slate-500 font-mono uppercase block">Ad Variations Connected</span>
                      <div className="space-y-1">
                        {test.variations.map((v, idx) => (
                          <div key={idx} className="flex items-center space-x-2 bg-[#1A1A1A] p-2 rounded border border-[#222] text-slate-300 font-mono text-[11px]">
                            <span className="h-2 w-2 rounded-full bg-[#E5A93C]/80"></span>
                            <span>{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {test.winner && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-xs space-y-1.5 pt-3">
                      <div className="flex items-center space-x-1 text-emerald-400 font-bold uppercase text-[9px] tracking-wider">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        <span>TEST HIGHLIGHT VERIFIED WINNER</span>
                      </div>
                      <p className="text-white font-semibold text-xs font-serif leading-tight">{test.winner}</p>
                      <p className="text-slate-400 prose prose-xs text-[10px] leading-relaxed italic mt-1">&quot;{test.learning}&quot;</p>
                    </div>
                  )}

                  {!test.winner && (
                    <div className="bg-[#1A1A1A] border border-[#222] p-3 rounded-xl text-xs leading-relaxed text-slate-500 italic text-center uppercase tracking-wider font-mono">
                      Telemetry running. Evaluating click volume variables ...
                    </div>
                  )}

                </div>
              ))}

              {workspace.tests.length === 0 && (
                <div className="md:col-span-2 text-center py-16 bg-[#121212] border border-[#222] rounded-2xl text-slate-500 font-mono italic text-xs space-y-2">
                  <Sliders className="w-10 h-10 text-slate-700 mx-auto" />
                  <div>
                    <h5>No active testing schedules mapped for {workspace.name}</h5>
                    <p className="text-[10px] text-slate-600 max-w-xs mx-auto mt-1 leading-normal">
                      Click AI Insights Tab to generate scheduled A/B variations matrices with Gemini automatically.
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}


        {/* ==================== TAB 4.5: CAMPAIGN DATA VAULT (Real Data Management Suite) ==================== */}
        {activeTab === "datavault" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Header info */}
            <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 h-40 w-40 bg-gradient-to-bl from-[#E5A93C]/5 to-transparent rounded-bl-full pointer-events-none"></div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#E5A93C] font-semibold">
                    Durable Enterprise Security Sync
                  </span>
                </div>
                <h3 className="text-xl font-bold uppercase tracking-wider text-white mt-1">
                  SECURE CAMPAIGN DATA VAULT
                </h3>
                <p className="text-xs text-slate-400 leading-normal max-w-2xl mt-1">
                  Manage your real enterprise campaign statistics. Overwrite the pre-baked template values with your live brand spend, conversions, ROAS indicators, or append real creative assets using bulk formats below.
                </p>
              </div>
              <div className="flex space-x-3 self-center">
                <button
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(workspacesList, null, 2));
                    const downloadAnchor = document.createElement('a');
                    downloadAnchor.setAttribute("href", dataStr);
                    downloadAnchor.setAttribute("download", "araby_brand_saas_metrics.json");
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();
                  }}
                  className="bg-[#222] hover:bg-[#333] border border-[#E5A93C]/20 hover:border-[#E5A93C]/50 px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider text-white flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#E5A93C]" />
                  <span>Export Backup</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm("This will erase custom changes and restore Araby Brand's official media benchmarks. Proceed?")) {
                      localStorage.removeItem("ARABY_REAL_WORKSPACES");
                      setWorkspacesList(CLIENT_WORKSPACES);
                      setSelectedClientId(CLIENT_WORKSPACES[0].id);
                      alert("Templates restored.");
                    }
                  }}
                  className="bg-rose-950/20 hover:bg-rose-900/30 border border-rose-500/20 hover:border-rose-500/50 px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider text-rose-400 flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-rose-400 animate-spin-hover" />
                  <span>Reset Templates</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* LEFT PROFILE & CREATOR COLUMN (4 cols) */}
              <div className="lg:col-span-4 space-y-6 font-sans">
                
                {/* Brand general settings */}
                <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 shadow-lg">
                  <div className="flex items-center space-x-2 border-b border-[#222] pb-3">
                    <Briefcase className="w-5 h-5 text-[#E5A93C]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                      Modify Active Brand Profile
                    </h4>
                  </div>
                  
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Brand Corporate Name</label>
                      <input
                        type="text"
                        value={workspace.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setWorkspacesList(workspacesList.map(w => w.id === workspace.id ? { ...w, name: val } : w));
                        }}
                        className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Industry vertical</label>
                      <input
                        type="text"
                        value={workspace.industry}
                        onChange={(e) => {
                          const val = e.target.value;
                          setWorkspacesList(workspacesList.map(w => w.id === workspace.id ? { ...w, industry: val } : w));
                        }}
                        className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Target ROAS</label>
                        <input
                          type="number"
                          step="0.1"
                          value={workspace.targetRoas}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setWorkspacesList(workspacesList.map(w => w.id === workspace.id ? { ...w, targetRoas: val } : w));
                          }}
                          className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Target CPA ($)</label>
                        <input
                          type="number"
                          value={workspace.targetCpa}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setWorkspacesList(workspacesList.map(w => w.id === workspace.id ? { ...w, targetCpa: val } : w));
                          }}
                          className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-[#E5A93C] focus:outline-none focus:border-[#E5A93C]/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Monthly Advertising Budget</label>
                      <input
                        type="text"
                        value={workspace.monthlyBudget}
                        onChange={(e) => {
                          const val = e.target.value;
                          setWorkspacesList(workspacesList.map(w => w.id === workspace.id ? { ...w, monthlyBudget: val } : w));
                        }}
                        className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-[#1A1A1A] border border-[#222] p-3 rounded-xl text-[10px] text-slate-400 space-y-1 font-mono">
                    <span className="text-[#E5A93C] uppercase font-bold block">Telemetry validation sync</span>
                    <p>Updating brand profiles refreshes active aggregate metrics, charts and print exports instantly.</p>
                  </div>
                </div>

                {/* Create completely new brand workspace */}
                <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between border-b border-[#222] pb-3">
                    <div className="flex items-center space-x-2">
                      <Plus className="w-5 h-5 text-[#E5A93C]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                        Deploy New Brand
                      </h4>
                    </div>
                    <button
                      onClick={() => setShowWorkspaceCreator(!showWorkspaceCreator)}
                      className="text-[9px] font-mono uppercase bg-[#1A1A1A] hover:bg-[#222] text-[#E5A93C] px-2.5 py-1 rounded border border-[#222] cursor-pointer hover:text-white transition"
                    >
                      {showWorkspaceCreator ? "Minimize" : "Configure"}
                    </button>
                  </div>

                  {showWorkspaceCreator && (
                    <div className="space-y-3 pt-1 animate-fadeIn">
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Brand Name</label>
                        <input
                          type="text"
                          placeholder="e.g., Al-Masa Arabian Oud"
                          value={newWorkspaceForm.name}
                          onChange={(e) => setNewWorkspaceForm({ ...newWorkspaceForm, name: e.target.value })}
                          className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40 placeholder:text-slate-600"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Industry vertical</label>
                        <input
                          type="text"
                          placeholder="e.g., Luxury Cosmetics"
                          value={newWorkspaceForm.industry}
                          onChange={(e) => setNewWorkspaceForm({ ...newWorkspaceForm, industry: e.target.value })}
                          className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40 placeholder:text-slate-600"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Target ROAS</label>
                          <input
                            type="number"
                            step="0.1"
                            value={newWorkspaceForm.targetRoas}
                            onChange={(e) => setNewWorkspaceForm({ ...newWorkspaceForm, targetRoas: parseFloat(e.target.value) || 4.0 })}
                            className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Target CPA ($)</label>
                          <input
                            type="number"
                            value={newWorkspaceForm.targetCpa}
                            onChange={(e) => setNewWorkspaceForm({ ...newWorkspaceForm, targetCpa: parseInt(e.target.value) || 40 })}
                            className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-mono tracking-wider mb-1 font-semibold">Advertising Budget</label>
                        <input
                          type="text"
                          placeholder="e.g., $75,000"
                          value={newWorkspaceForm.monthlyBudget}
                          onChange={(e) => setNewWorkspaceForm({ ...newWorkspaceForm, monthlyBudget: e.target.value })}
                          className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/40 placeholder:text-slate-600"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (!newWorkspaceForm.name.trim()) {
                            alert("Corporate Brand Name is required.");
                            return;
                          }
                          const brandId = newWorkspaceForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                          const activeChannels: AdChannel[] = [
                            { name: "Meta Ads", connected: true, spend: 10000, impressions: 500000, clicks: 15000, ctr: 3.0, cpc: 0.67, cpm: 20.0, conversions: 250, cpa: 40.0, roas: 4.5, revenue: 45000, hookRate: 40, thumbStopRate: 45, watchRate25: 60, watchRate50: 40, watchRate75: 25, watchRate95: 12 },
                            { name: "TikTok Ads", connected: true, spend: 5000, impressions: 400000, clicks: 12000, ctr: 3.0, cpc: 0.42, cpm: 12.5, conversions: 120, cpa: 41.6, roas: 3.8, revenue: 19000, hookRate: 50, thumbStopRate: 52, watchRate25: 65, watchRate50: 38, watchRate75: 20, watchRate95: 8 },
                            { name: "Google Ads", connected: false, spend: 0, impressions: 0, clicks: 0, ctr: 0, cpc: 0, cpm: 0, conversions: 0, cpa: 0, roas: 0, revenue: 0, hookRate: 0, thumbStopRate: 0, watchRate25: 0, watchRate50: 0, watchRate75: 0, watchRate95: 0 },
                            { name: "Snapchat Ads", connected: false, spend: 0, impressions: 0, clicks: 0, ctr: 0, cpc: 0, cpm: 0, conversions: 0, cpa: 0, roas: 0, revenue: 0, hookRate: 0, thumbStopRate: 0, watchRate25: 0, watchRate50: 0, watchRate75: 0, watchRate95: 0 }
                          ];
                          const newWorkspaceObj: ClientWorkspace = {
                            id: brandId,
                            name: newWorkspaceForm.name,
                            industry: newWorkspaceForm.industry || "Luxury Goods",
                            logo: "✦",
                            targetRoas: newWorkspaceForm.targetRoas,
                            monthlyBudget: newWorkspaceForm.monthlyBudget,
                            targetCpa: newWorkspaceForm.targetCpa,
                            team: ["Tarek Al-Mansoori (Media Buyer)", "Layla Salem (Creative Lead)"],
                            channels: activeChannels,
                            creatives: [],
                            tests: []
                          };
                          
                          setWorkspacesList([...workspacesList, newWorkspaceObj]);
                          setSelectedClientId(brandId);
                          setNewWorkspaceForm({ name: "", industry: "", targetRoas: 4.0, targetCpa: 40, monthlyBudget: "$50,000" });
                          setShowWorkspaceCreator(false);
                          alert(`Brand Workspace '${newWorkspaceObj.name}' successfully deployed. Connect channels and configure metrics now.`);
                        }}
                        className="w-full bg-[#E5A93C] text-[#0A0A0A] font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider hover:opacity-95 transition cursor-pointer"
                      >
                        Launch Brand Environment
                      </button>
                    </div>
                  )}
                  {!showWorkspaceCreator && (
                    <p className="text-[11px] text-slate-500 italic font-sans leading-relaxed">
                      Deploy separate client instances with target metrics and run direct performance loops.
                    </p>
                  )}
                </div>

              </div>

              {/* RIGHT LIVE CONNECTORS AND METRIC DRAWER (8 cols) */}
              <div className="lg:col-span-8 space-y-6 font-sans">
                
                {/* Channel metric editor block */}
                <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 shadow-lg">
                  <div className="flex justify-between items-center border-b border-[#222] pb-3">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-[#E5A93C]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                        Customize Live Platform Metrics: {workspace.name}
                      </h4>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      ACTIVE CHANNELS: {workspace.channels.filter(c => c.connected).length} / {workspace.channels.length}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-normal">
                    Change active platform numbers directly. Values immediately update performance dials, media buyer alerts, and AI consult directories.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {workspace.channels.map((chan) => (
                      <div
                        key={chan.name}
                        onClick={() => {
                          if (editingChannelName === chan.name) {
                            setEditingChannelName(null);
                          } else {
                            setEditingChannelName(chan.name);
                            setChannelForm({ ...chan });
                          }
                        }}
                        className={`border p-4 rounded-xl cursor-pointer transition ${
                          chan.connected
                            ? editingChannelName === chan.name
                              ? "bg-[#1A1A1A] border-[#E5A93C] shadow-lg"
                              : "bg-[#1A1A1A]/50 border-[#222] hover:border-[#E5A93C]/40"
                            : "bg-[#121212] border-[#222] opacity-50 hover:opacity-75"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${chan.connected ? "bg-emerald-400" : "bg-slate-600"}`}></span>
                            <span className="text-xs font-bold font-mono tracking-wider text-white uppercase">{chan.name}</span>
                          </div>
                          <span className="text-[10px] font-mono text-[#E5A93C] font-semibold">
                            {chan.connected ? "CLICK TO EDIT NUMBERS" : "DISCONNECTED"}
                          </span>
                        </div>
                        
                        {chan.connected ? (
                          <div className="grid grid-cols-2 gap-2 mt-3 text-[10px] font-mono text-slate-400">
                            <div>Spend: <span className="text-white font-bold">${chan.spend?.toLocaleString()}</span></div>
                            <div>ROAS: <span className="text-[#E5A93C] font-bold">{chan.roas}x</span></div>
                            <div>Clicks: <span className="text-white">{chan.clicks?.toLocaleString()}</span></div>
                            <div>Convs: <span className="text-white">{chan.conversions?.toLocaleString()}</span></div>
                          </div>
                        ) : (
                          <div className="mt-3 text-[10px] text-slate-500 italic">
                            Platform connection inactive. Click to toggle status.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {editingChannelName && (
                    <div className="bg-[#1A1A1A] border border-[#E5A93C]/30 rounded-xl p-5 space-y-4 animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-[#222] pb-2">
                        <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                          Modifying Live {editingChannelName} Parameters
                        </span>
                        <button
                          onClick={() => setEditingChannelName(null)}
                          className="text-[10px] font-mono uppercase hover:text-white text-slate-400 cursor-pointer"
                        >
                          ✕ Close Drawer
                        </button>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Platform Connection</label>
                          <select
                            aria-label="Toggle Channel Connection Status"
                            value={channelForm.connected ? "true" : "false"}
                            onChange={(e) => setChannelForm({ ...channelForm, connected: e.target.value === "true" })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white"
                          >
                            <option value="true">Connected (Active)</option>
                            <option value="false">Disconnected (Off)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Campaign Spend ($)</label>
                          <input
                            type="number"
                            value={channelForm.spend ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, spend: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Impressions</label>
                          <input
                            type="number"
                            value={channelForm.impressions ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, impressions: parseInt(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Clicks</label>
                          <input
                            type="number"
                            value={channelForm.clicks ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, clicks: parseInt(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Conversions</label>
                          <input
                            type="number"
                            value={channelForm.conversions ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, conversions: parseInt(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Revenue ($)</label>
                          <input
                            type="number"
                            value={channelForm.revenue ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, revenue: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Hook Rate (%)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={channelForm.hookRate ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, hookRate: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 font-mono uppercase mb-1">Thumbstop Rate (%)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={channelForm.thumbStopRate ?? 0}
                            onChange={(e) => setChannelForm({ ...channelForm, thumbStopRate: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#E5A93C]/35"
                          />
                        </div>
                      </div>

                      <div className="bg-[#121212] text-[10px] text-slate-500 font-mono px-3 py-2 rounded-lg flex justify-between items-center border border-[#222]">
                        <span>CTR, CPC, CPA, CPM and ROAS are auto-calculated from raw metrics upon saving.</span>
                        <span className="text-[#E5A93C] font-semibold">Active Sync Mode</span>
                      </div>

                      <div className="flex justify-end space-x-3 pt-2">
                        <button
                          onClick={() => setEditingChannelName(null)}
                          className="bg-[#222] hover:bg-[#2a2a2a] px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 transition cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            if (!channelForm.name) return;
                            
                            // Recalculations
                            const spend = channelForm.spend || 0;
                            const clicks = channelForm.clicks || 0;
                            const impressions = channelForm.impressions || 0;
                            const conversions = channelForm.conversions || 0;
                            const revenue = channelForm.revenue || 0;

                            const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
                            const cpc = clicks > 0 ? spend / clicks : 0;
                            const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
                            const cpa = conversions > 0 ? spend / conversions : 0;
                            const roas = spend > 0 ? revenue / spend : 0;

                            const finalChannel: AdChannel = {
                              name: channelForm.name,
                              connected: !!channelForm.connected,
                              spend,
                              impressions,
                              clicks,
                              ctr: parseFloat(ctr.toFixed(2)),
                              cpc: parseFloat(cpc.toFixed(2)),
                              cpm: parseFloat(cpm.toFixed(2)),
                              conversions,
                              cpa: parseFloat(cpa.toFixed(2)),
                              roas: parseFloat(roas.toFixed(2)),
                              revenue,
                              hookRate: channelForm.hookRate || 0,
                              thumbStopRate: channelForm.thumbStopRate || 0,
                              watchRate25: channelForm.watchRate25 || 0,
                              watchRate50: channelForm.watchRate50 || 0,
                              watchRate75: channelForm.watchRate75 || 0,
                              watchRate95: channelForm.watchRate95 || 0,
                            };

                            const updatedList = workspacesList.map((w) => {
                              if (w.id === workspace.id) {
                                const newChannels = w.channels.map(c => c.name === finalChannel.name ? finalChannel : c);
                                return { ...w, channels: newChannels };
                              }
                              return w;
                            });

                            setWorkspacesList(updatedList);
                            setEditingChannelName(null);
                          }}
                          className="bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0A0A0A] font-extrabold px-5 py-2.5 rounded-xl text-xs transition uppercase tracking-wider cursor-pointer font-sans"
                        >
                          Save Channel Metrics
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* DIRECT AD PLATFORMS API INTEGRATION PANEL */}
                <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-6 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 h-40 w-40 bg-gradient-to-bl from-[#E5A93C]/5 to-transparent rounded-bl-full pointer-events-none"></div>
                  
                  <div className="flex justify-between items-center border-b border-[#222] pb-3">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-5 h-5 text-[#E5A93C]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                        Direct Ad Accounts & API Integrations Vault
                      </h4>
                    </div>
                    <span className="text-[10px] bg-[#E5A93C]/10 border border-[#E5A93C]/20 px-2 py-0.5 rounded-full text-[#E5A93C] font-mono uppercase font-bold tracking-wider">
                      Windsor.ai Live Sync
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                      Select your connected ad accounts below — all pre-authorized via Windsor.ai. Pick the account that maps to this client workspace, choose a date range, and click Sync to pull live metrics.
                    </p>
                    <button
                      onClick={handleClearAndResetToLive}
                      className="px-4 py-2 border border-rose-500/20 hover:border-rose-500/50 bg-rose-950/20 hover:bg-rose-940/30 text-rose-400 rounded-xl text-[10px] font-mono uppercase tracking-wider font-bold transition shrink-0 cursor-pointer"
                    >
                      Reset All Connections
                    </button>
                  </div>

                  {/* Windsor Badge */}
                  <div className="bg-[#181206]/40 border border-[#E5A93C]/10 rounded-xl p-4 flex items-start space-x-3 text-[11px] text-slate-400 font-sans">
                    <Shield className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-bold text-white uppercase tracking-wider block font-mono text-[9px]">Powered by Windsor.ai — Live Account Sync (No tokens required)</span>
                      <p className="leading-relaxed">
                        Your Meta, TikTok, Google Ads, and Snapchat accounts are pre-authorized via Windsor.ai. Set <code className="bg-black/40 px-1 rounded text-[#E5A93C]">WINDSOR_API_KEY</code> in <code className="bg-black/40 px-1 rounded text-[#E5A93C]">.env.local</code> to activate live sync. Account selections are saved per client workspace.
                      </p>
                    </div>
                  </div>

                  {/* Platform Sync Center Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* META ADS */}
                    <div className="bg-[#161616] border border-[#222] rounded-xl p-5 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <div className="h-8 w-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-400 font-mono text-sm">M</div>
                            <div>
                              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Meta Ads (Facebook)</h5>
                              <p className="text-[10px] text-slate-500">Instagram, Facebook, Messenger</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${connections.meta.status === "Connected" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : connections.meta.status === "Error" ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" : connections.meta.status.includes("Syncing") ? "bg-[#E5A93C]/10 border border-[#E5A93C]/20 text-[#E5A93C] animate-pulse" : "bg-slate-500/10 border border-slate-500/20 text-slate-500"}`}>{connections.meta.status}</span>
                        </div>
                        {/* Mode toggle */}
                        <div className="flex bg-[#0D0D0D] rounded-lg p-0.5 border border-[#222] text-[9px] font-mono uppercase font-bold">
                          <button onClick={() => updateConnection("meta", { mode: "windsor" })} className={`flex-1 py-1 rounded transition ${connections.meta.mode !== "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Windsor</button>
                          <button onClick={() => updateConnection("meta", { mode: "direct" })} className={`flex-1 py-1 rounded transition ${connections.meta.mode === "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Direct Token</button>
                        </div>
                        {connections.meta.mode !== "direct" ? (
                          <div className="space-y-2">
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">Ad Account ({WINDSOR_ACCOUNTS.meta.length} connected)</label>
                              <select value={connections.meta.windsorAccountId} onChange={(e) => updateConnection("meta", { windsorAccountId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                                <option value="">— Select account —</option>
                                {WINDSOR_ACCOUNTS.meta.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">Date Range</label>
                              <select value={connections.meta.datePreset} onChange={(e) => updateConnection("meta", { datePreset: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                                <option value="this_month">This Month</option>
                                <option value="last_7d">Last 7 Days</option>
                                <option value="last_14d">Last 14 Days</option>
                                <option value="last_30d">Last 30 Days</option>
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">Ad Account ID</label>
                              <input type="text" placeholder="e.g. 1160182329203642" value={connections.meta.accountId} onChange={(e) => updateConnection("meta", { accountId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                            </div>
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">User Access Token</label>
                              <input type="password" placeholder="EAAGb..." value={connections.meta.accessToken} onChange={(e) => updateConnection("meta", { accessToken: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                            </div>
                          </div>
                        )}
                        {connections.meta.message && (<p className={`text-[10px] font-mono leading-normal p-2.5 rounded bg-black/40 border ${connections.meta.status === "Connected" ? "border-emerald-500/10 text-emerald-400" : "border-rose-500/10 text-rose-400"}`}>{connections.meta.message}</p>)}
                      </div>
                      <div className="pt-2 border-t border-[#222]/50">
                        <button disabled={connections.meta.isSyncing} onClick={() => handleSyncPlatform("meta")} className="w-full bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0a0a0a] disabled:opacity-40 text-[10px] font-mono tracking-wider uppercase py-2 rounded-lg font-extrabold transition cursor-pointer">
                          {connections.meta.isSyncing ? "Syncing..." : connections.meta.mode === "direct" ? "Sync via Direct Token" : "Sync from Windsor.ai"}
                        </button>
                      </div>
                    </div>

                    {/* TIKTOK ADS */}
                    <div className="bg-[#161616] border border-[#222] rounded-xl p-5 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <div className="h-8 w-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center font-bold text-teal-400 font-mono text-sm">T</div>
                            <div>
                              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">TikTok Business Ads</h5>
                              <p className="text-[10px] text-slate-500">TikTok For Business campaigns</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${connections.tiktok.status === "Connected" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : connections.tiktok.status === "Error" ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" : connections.tiktok.status.includes("Syncing") ? "bg-[#E5A93C]/10 border border-[#E5A93C]/20 text-[#E5A93C] animate-pulse" : "bg-slate-500/10 border border-slate-500/20 text-slate-500"}`}>{connections.tiktok.status}</span>
                        </div>
                        <div className="flex bg-[#0D0D0D] rounded-lg p-0.5 border border-[#222] text-[9px] font-mono uppercase font-bold">
                          <button onClick={() => updateConnection("tiktok", { mode: "windsor" })} className={`flex-1 py-1 rounded transition ${connections.tiktok.mode !== "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Windsor</button>
                          <button onClick={() => updateConnection("tiktok", { mode: "direct" })} className={`flex-1 py-1 rounded transition ${connections.tiktok.mode === "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Direct Token</button>
                        </div>
                        {connections.tiktok.mode !== "direct" ? (
                          <div className="space-y-2">
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">Advertiser Account ({WINDSOR_ACCOUNTS.tiktok.length} connected)</label>
                              <select value={connections.tiktok.windsorAccountId} onChange={(e) => updateConnection("tiktok", { windsorAccountId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                                <option value="">— Select account —</option>
                                {WINDSOR_ACCOUNTS.tiktok.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                              </select>
                            </div>
                            <select value={connections.tiktok.datePreset} onChange={(e) => updateConnection("tiktok", { datePreset: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                              <option value="this_month">This Month</option><option value="last_7d">Last 7 Days</option><option value="last_14d">Last 14 Days</option><option value="last_30d">Last 30 Days</option>
                            </select>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <input type="text" placeholder="Advertiser ID e.g. 702562413..." value={connections.tiktok.advertiserId} onChange={(e) => updateConnection("tiktok", { advertiserId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                            <input type="password" placeholder="Access Token clt_xxx..." value={connections.tiktok.accessToken} onChange={(e) => updateConnection("tiktok", { accessToken: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                          </div>
                        )}
                        {connections.tiktok.message && (<p className={`text-[10px] font-mono leading-normal p-2.5 rounded bg-black/40 border ${connections.tiktok.status === "Connected" ? "border-emerald-500/10 text-emerald-400" : "border-rose-500/10 text-rose-400"}`}>{connections.tiktok.message}</p>)}
                      </div>
                      <div className="pt-2 border-t border-[#222]/50">
                        <button disabled={connections.tiktok.isSyncing} onClick={() => handleSyncPlatform("tiktok")} className="w-full bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0a0a0a] disabled:opacity-40 text-[10px] font-mono tracking-wider uppercase py-2 rounded-lg font-extrabold transition cursor-pointer">
                          {connections.tiktok.isSyncing ? "Syncing..." : connections.tiktok.mode === "direct" ? "Sync via Direct Token" : "Sync from Windsor.ai"}
                        </button>
                      </div>
                    </div>

                    {/* GOOGLE ADS */}
                    <div className="bg-[#161616] border border-[#222] rounded-xl p-5 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <div className="h-8 w-8 rounded-lg bg-red-600/10 border border-red-500/20 flex items-center justify-center font-bold text-red-400 font-mono text-sm">G</div>
                            <div>
                              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Google Search & Video Ads</h5>
                              <p className="text-[10px] text-slate-500">Search, PMax, YouTube</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${connections.google.status === "Connected" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : connections.google.status === "Error" ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" : connections.google.status.includes("Syncing") ? "bg-[#E5A93C]/10 border border-[#E5A93C]/20 text-[#E5A93C] animate-pulse" : "bg-slate-500/10 border border-slate-500/20 text-slate-500"}`}>{connections.google.status}</span>
                        </div>
                        <div className="flex bg-[#0D0D0D] rounded-lg p-0.5 border border-[#222] text-[9px] font-mono uppercase font-bold">
                          <button onClick={() => updateConnection("google", { mode: "windsor" })} className={`flex-1 py-1 rounded transition ${connections.google.mode !== "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Windsor</button>
                          <button onClick={() => updateConnection("google", { mode: "direct" })} className={`flex-1 py-1 rounded transition ${connections.google.mode === "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Direct Token</button>
                        </div>
                        {connections.google.mode !== "direct" ? (
                          <div className="space-y-2">
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">Customer Account ({WINDSOR_ACCOUNTS.google.length} connected)</label>
                              <select value={connections.google.windsorAccountId} onChange={(e) => updateConnection("google", { windsorAccountId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                                <option value="">— Select account —</option>
                                {WINDSOR_ACCOUNTS.google.map(a => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
                              </select>
                            </div>
                            <select value={connections.google.datePreset} onChange={(e) => updateConnection("google", { datePreset: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                              <option value="this_month">This Month</option><option value="last_7d">Last 7 Days</option><option value="last_14d">Last 14 Days</option><option value="last_30d">Last 30 Days</option>
                            </select>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <input type="text" placeholder="Customer ID 123-456-7890" value={connections.google.customerId} onChange={(e) => updateConnection("google", { customerId: e.target.value })} className="bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                              <input type="text" placeholder="Developer Token" value={connections.google.developerToken} onChange={(e) => updateConnection("google", { developerToken: e.target.value })} className="bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                            </div>
                            <input type="password" placeholder="OAuth Access Token ya29..." value={connections.google.accessToken} onChange={(e) => updateConnection("google", { accessToken: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                          </div>
                        )}
                        {connections.google.message && (<p className={`text-[10px] font-mono leading-normal p-2.5 rounded bg-black/40 border ${connections.google.status === "Connected" ? "border-emerald-500/10 text-emerald-400" : "border-rose-500/10 text-rose-400"}`}>{connections.google.message}</p>)}
                      </div>
                      <div className="pt-2 border-t border-[#222]/50">
                        <button disabled={connections.google.isSyncing} onClick={() => handleSyncPlatform("google")} className="w-full bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0a0a0a] disabled:opacity-40 text-[10px] font-mono tracking-wider uppercase py-2 rounded-lg font-extrabold transition cursor-pointer">
                          {connections.google.isSyncing ? "Syncing..." : connections.google.mode === "direct" ? "Sync via Direct Token" : "Sync from Windsor.ai"}
                        </button>
                      </div>
                    </div>

                    {/* SNAPCHAT ADS */}
                    <div className="bg-[#161616] border border-[#222] rounded-xl p-5 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <div className="h-8 w-8 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center font-bold text-yellow-400 font-mono text-sm">S</div>
                            <div>
                              <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Snapchat Marketing</h5>
                              <p className="text-[10px] text-slate-500">Snap AR, Story Ads, Catalog Sales</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${connections.snapchat.status === "Connected" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : connections.snapchat.status === "Error" ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" : connections.snapchat.status.includes("Syncing") ? "bg-[#E5A93C]/10 border border-[#E5A93C]/20 text-[#E5A93C] animate-pulse" : "bg-slate-500/10 border border-slate-500/20 text-slate-500"}`}>{connections.snapchat.status}</span>
                        </div>
                        <div className="flex bg-[#0D0D0D] rounded-lg p-0.5 border border-[#222] text-[9px] font-mono uppercase font-bold">
                          <button onClick={() => updateConnection("snapchat", { mode: "windsor" })} className={`flex-1 py-1 rounded transition ${connections.snapchat.mode !== "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Windsor</button>
                          <button onClick={() => updateConnection("snapchat", { mode: "direct" })} className={`flex-1 py-1 rounded transition ${connections.snapchat.mode === "direct" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-500 hover:text-white"}`}>Direct Token</button>
                        </div>
                        {connections.snapchat.mode !== "direct" ? (
                          <div className="space-y-2">
                            <div>
                              <label className="block text-[9px] text-slate-500 font-mono uppercase mb-0.5">Ad Account ({WINDSOR_ACCOUNTS.snapchat.length} connected)</label>
                              <select value={connections.snapchat.windsorAccountId} onChange={(e) => updateConnection("snapchat", { windsorAccountId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                                <option value="">— Select account —</option>
                                {WINDSOR_ACCOUNTS.snapchat.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                              </select>
                            </div>
                            <select value={connections.snapchat.datePreset} onChange={(e) => updateConnection("snapchat", { datePreset: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono">
                              <option value="this_month">This Month</option><option value="last_7d">Last 7 Days</option><option value="last_14d">Last 14 Days</option><option value="last_30d">Last 30 Days</option>
                            </select>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <input type="text" placeholder="Ad Account ID (uuid)" value={connections.snapchat.adAccountId} onChange={(e) => updateConnection("snapchat", { adAccountId: e.target.value })} className="w-full bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                            <div className="flex gap-1.5">
                              <input type="password" placeholder="OAuth Token (paste or auto-generate ↓)" value={connections.snapchat.accessToken} onChange={(e) => updateConnection("snapchat", { accessToken: e.target.value })} className="flex-1 bg-[#121212] border border-[#222] rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-[#E5A93C]/40 font-mono" />
                              <button
                                title="Auto-generate token via Client Credentials"
                                onClick={async () => {
                                  updateConnection("snapchat", { message: "Generating token...", status: "Syncing (Direct API)..." });
                                  try {
                                    const r = await fetch("/api/auth/snapchat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
                                    const d = await r.json();
                                    if (d.success && d.access_token) {
                                      updateConnection("snapchat", { accessToken: d.access_token, message: `Token generated — expires in ${Math.round(d.expires_in / 60)}min`, status: "Disconnected" });
                                    } else {
                                      updateConnection("snapchat", { message: d.error || "Token generation failed", status: "Error" });
                                    }
                                  } catch (e: any) { updateConnection("snapchat", { message: e.message, status: "Error" }); }
                                }}
                                className="px-2 py-1.5 bg-[#1a1a1a] border border-[#E5A93C]/30 rounded-lg text-[#E5A93C] text-[9px] font-mono font-bold hover:border-[#E5A93C] transition whitespace-nowrap"
                              >⟳ Auto</button>
                            </div>
                            <p className="text-[9px] text-slate-600 font-mono">Token auto-refresh uses SNAPCHAT_CLIENT_ID + SECRET from .env.local</p>
                          </div>
                        )}
                        {connections.snapchat.message && (<p className={`text-[10px] font-mono leading-normal p-2.5 rounded bg-black/40 border ${connections.snapchat.status === "Connected" ? "border-emerald-500/10 text-emerald-400" : "border-rose-500/10 text-rose-400"}`}>{connections.snapchat.message}</p>)}
                      </div>
                      <div className="pt-2 border-t border-[#222]/50">
                        <button disabled={connections.snapchat.isSyncing} onClick={() => handleSyncPlatform("snapchat")} className="w-full bg-gradient-to-r from-[#9F7A26] to-[#E5A93C] text-[#0a0a0a] disabled:opacity-40 text-[10px] font-mono tracking-wider uppercase py-2 rounded-lg font-extrabold transition cursor-pointer">
                          {connections.snapchat.isSyncing ? "Syncing..." : connections.snapchat.mode === "direct" ? "Sync via Direct Token" : "Sync from Windsor.ai"}
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

                {/* BULK INGESTION SYSTEM (CSV / JSON) */}
                <div className="bg-[#121212] border border-[#222] rounded-2xl p-6 space-y-4 shadow-lg">
                  <div className="flex justify-between items-center border-b border-[#222] pb-3">
                    <div className="flex items-center space-x-2">
                      <Upload className="w-5 h-5 text-[#E5A93C]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                        Bulk Data Ingestion & Spreadsheet Parser
                      </h4>
                    </div>
                    <div className="flex bg-[#1A1A1A] p-1 rounded-lg border border-[#222] space-x-1">
                      <button
                        onClick={() => {
                          setBulkInputType("json");
                          setBulkTextInput("");
                          setBulkStatusMsg({ type: null, text: "" });
                        }}
                        className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold rounded transition ${
                          bulkInputType === "json" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        JSON Format
                      </button>
                      <button
                        onClick={() => {
                          setBulkInputType("csv");
                          const csvTemplate = "title,type,platform,spend,conversions,roas,ctr,angle,hookrate,thumbstop\nRAMADAN_SILK_HERITAGE,video,Meta Ads,12000,340,4.82,3.12,Experiential Golden Heritage,48.2,52.5\nOudh_Elite_A_B,ugc,TikTok Ads,7500,210,3.95,4.85,Influencer unboxing ritual,65.4,59.2\nSUMMER_GLOW_SERUM,screenshot,Snapchat Ads,4300,125,3.61,4.10,Formula tech breakdown,32.4,36.8";
                          setBulkTextInput(csvTemplate);
                          setBulkStatusMsg({ type: null, text: "" });
                        }}
                        className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold rounded transition ${
                          bulkInputType === "csv" ? "bg-[#E5A93C] text-[#0A0A0A]" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        CSV Format
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-normal">
                    {bulkInputType === "json" 
                      ? "Paste a full ClientWorkspace configuration JSON or a JSON array of workspaces. This lets you construct custom reporting panels offline, configure channels, and import your real accounts with 100% precision."
                      : "Paste clean comma-separated values (CSV) containing campaign assets. The system automatically parses headers containing spend, ROAS, conversions, platform, and design angles, appending them straight to your active creative library."
                    }
                  </p>

                  <div className="space-y-4">
                    <textarea
                      aria-label="Bulk Input Data"
                      placeholder={
                        bulkInputType === "json"
                          ? 'Example brand workspace JSON object structure:\n{\n  "id": "al-masa",\n  "name": "Al Masa Luxury",\n  "industry": "Arabian Perfumery",\n  "targetRoas": 4.2,\n  "monthlyBudget": "$45,000",\n  "targetCpa": 38\n}'
                          : "Paste CSV lines with headers: title, type, platform, spend, conversions, roas, ctr..."
                      }
                      value={bulkTextInput}
                      onChange={(e) => setBulkTextInput(e.target.value)}
                      className="w-full bg-[#1A1A1A] border border-[#222] rounded-xl p-4 font-mono text-[10px] text-slate-300 focus:outline-none focus:border-[#E5A93C]/40 min-h-[160px] leading-relaxed"
                    />

                    {bulkStatusMsg.text && (
                      <div className={`p-4 rounded-xl border text-xs leading-relaxed font-sans ${
                        bulkStatusMsg.type === "success"
                          ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
                          : "bg-rose-950/20 border-rose-500/20 text-rose-400"
                      }`}>
                        <div className="flex items-start space-x-2">
                          <CheckCircle className={`w-4 h-4 mt-0.5 min-w-[16px] ${bulkStatusMsg.type === "success" ? "text-emerald-400" : "text-rose-400"}`} />
                          <p>{bulkStatusMsg.text}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-1">
                      {bulkInputType === "json" ? (
                        <button
                          onClick={() => {
                            const sampleW = {
                              id: "my-gulf-perfumes",
                              name: "Gulf Premium Scents",
                              industry: "Premium Fragrances",
                              targetRoas: 5.2,
                              targetCpa: 30,
                              monthlyBudget: "$90,000",
                              team: ["Tarek Al-Mansoori (Media Buyer)"],
                              channels: [
                                { name: "Meta Ads", connected: true, spend: 32000, impressions: 1200000, clicks: 45000, ctr: 3.75, cpc: 0.71, cpm: 26.6, conversions: 800, cpa: 40.0, roas: 5.4, revenue: 172800, hookRate: 46, thumbStopRate: 50 },
                                { name: "TikTok Ads", connected: true, spend: 18000, impressions: 1400000, clicks: 58000, ctr: 4.14, cpc: 0.31, cpm: 12.8, conversions: 420, cpa: 42.8, roas: 4.8, revenue: 86400, hookRate: 61, thumbStopRate: 58 }
                              ],
                              creatives: [
                                { id: "ex-asset-1", title: "Oudh Gold Scent Wave", type: "video", url: "https://picsum.photos/seed/oudhwave/1080/1080", spend: 12000, roas: 5.4, conversions: 300, platform: "Meta Ads", status: "Active", approvalStatus: "Live" }
                              ],
                              tests: []
                            };
                            setBulkTextInput(JSON.stringify(sampleW, null, 2));
                          }}
                          className="text-xs text-[#E5A93C] underline hover:text-white font-mono uppercase tracking-wider cursor-pointer font-semibold"
                        >
                          [Load JSON Template]
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-mono">
                          Headers supported: title, type, platform, spend, conversions, roas, ctr, angle, hookrate, thumbstop.
                        </span>
                      )}

                      <button
                        onClick={handleBulkIngest}
                        className="bg-[#E5A93C] hover:opacity-95 text-[#0A0A0A] font-extrabold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer font-sans"
                      >
                        Ingest Database Payload
                      </button>
                    </div>

                  </div>
                </div>

              </div>
              
            </div>

          </div>
        )}


        {/* ==================== TAB 5: SYSTEM SPEC DOCUMENT (Interactive Required Deliverable) ==================== */}
        {activeTab === "spec" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Index sidebar left (3 cols) */}
            <div className="lg:col-span-3 space-y-3">
              
              <div className="bg-[#121212] border border-[#222] p-4 rounded-xl space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#E5A93C] block font-semibold border-b border-[#222] pb-2">
                  Specification Chapters
                </h4>
                
                {/* Search controller inside spec */}
                <input
                  aria-label="Search Chapters Input"
                  type="text"
                  placeholder="Query manuals..."
                  value={searchSpecQuery}
                  onChange={(e) => setSearchSpecQuery(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-[#222] rounded-lg px-2.5 py-1.5 text-2xs focus:outline-none focus:border-[#E5A93C]/40 text-white"
                />

                <div className="flex flex-col space-y-1 pt-1">
                  <button
                    onClick={() => setViewingSpecSection("all")}
                    className={`w-full text-left px-3 py-2 rounded text-xs transition uppercase tracking-wider font-mono font-bold leading-none cursor-pointer ${
                      viewingSpecSection === "all"
                        ? "bg-[#E5A93C]/10 text-[#E5A93C] border-l border-[#E5A93C]"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/30"
                    }`}
                  >
                    Display All Chapters
                  </button>
                  {SPEC_DATA.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => setViewingSpecSection(ch.id)}
                      className={`w-full text-left px-3 py-2 rounded text-xs transition truncate font-mono tracking-wide leading-none cursor-pointer ${
                        viewingSpecSection === ch.id
                          ? "bg-[#E5A93C]/10 text-[#E5A93C] border-l border-[#E5A93C]"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/30"
                      }`}
                    >
                      {ch.title.substring(3)}
                    </button>
                  ))}
                </div>
              </div>

              {/* PDF Print simulation notice */}
              <div className="bg-[#1A1A1A] border border-[#222] rounded-xl p-4 text-center space-y-2">
                <Shield className="w-5 h-5 text-slate-500 mx-auto" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase font-mono tracking-wider">
                  Platform Compliance Proof
                </span>
                <p className="text-[9px] text-slate-500 leading-normal italic">
                  This document serves as the high-fidelity operational spec for Araby Brand SaaS migrations.
                </p>
                <button
                  onClick={() => window.print()}
                  className="text-xs bg-[#222] text-[#E4E6EB] py-1.5 px-3 rounded hover:text-[#E5A93C] tracking-wide inline-flex items-center space-x-1 font-mono uppercase cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  <span>PRINT ARCHIVE</span>
                </button>
              </div>

            </div>

            {/* Spec Viewer right (9 cols) */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* Dynamic rendering */}
              {filteredSpecs.map((spec) => {
                const ItemIcon = spec.icon;
                return (
                  <div
                    key={spec.id}
                    className="bg-[#121212] border border-[#222] rounded-2xl p-6 md:p-8 space-y-4 shadow-xl"
                  >
                    <div className="flex justify-between items-start border-b border-[#222] pb-3">
                      <div className="flex items-center space-x-3">
                        <span className="p-2 bg-[#E5A93C]/10 text-[#E5A93C] rounded-lg">
                          <ItemIcon className="w-4.5 h-4.5" />
                        </span>
                        <div>
                          <h3 className="text-[#E5A93C] font-extrabold text-sm font-mono uppercase tracking-wider">
                            {spec.title}
                          </h3>
                          <span className="text-xs text-slate-400 block mt-0.5">{spec.subTitle}</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-600 font-mono">SPEC_CHAP: {spec.id.toUpperCase()}_v1</span>
                    </div>

                    <p className="text-xs text-slate-300 font-sans leading-relaxed leading-normal">{spec.content}</p>

                    {spec.bullets && (
                      <div className="space-y-2.5 pt-2 pl-2">
                        {spec.bullets.map((b, idx) => (
                          <div key={idx} className="flex items-start space-x-2 text-xs">
                            <span className="text-[#E5A93C] font-bold text-xs mt-0.5">•</span>
                            <p className="text-slate-300" dangerouslySetInnerHTML={{ __html: b.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}></p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Table Render option */}
                    {spec.table && (
                      <div className="overflow-x-auto border border-[#222] rounded-xl bg-[#1A1A1A]">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[#222] bg-slate-900/40 text-slate-400 uppercase font-mono text-[9px] tracking-wider">
          