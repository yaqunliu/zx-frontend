import { useState, useEffect, useRef } from "react";
import {
  Search,
  History,
  Plus,
  FileText,
  Check,
  ArrowRight,
} from "lucide-react";
import { HistorySidebar } from "../../components/HistorySidebar";
import ReportView, { ReportData } from "./reportView";
import type { UnifiedHistoryItem } from "../../api/type";
import {
  generateReport,
  getStockList,
  getCoreSummaryReport,
  generateDeepResearchReport,
  getDeepResearchReport,
  type Message,
} from "../../api";
import {
  StockSelectModal,
  type StockCompany,
} from "../../components/StockSelectModal";
import { ApiError } from "../../api";
import { isPc, REPORT_GENERATION_STEPS } from "../../utils/enum";
import { cn, isInMiniProgram } from "../../utils/util";

type ViewState = "search" | "generating" | "viewing";

interface Company {
  code: string;
  name: string;
}

interface Report {
  id: string;
  reportData: ReportData;
  type: ReportType;
  timestamp: number;
  title: string;
  stock_name: string;
  stock_code: string;
  company: string;
}

interface ReportGenerationProps {
  selectedHistoryItem: UnifiedHistoryItem | null;
  onNavigateToChat?: (content: any) => void;
  onClearCurSession?: () => void;
  setShowHistory: (show: boolean) => void;
}

export type ReportType =
  | "core_summary"
  | "deep_research"
  | "qa"
  | "marketing_opportunity";

function toCompany(c: StockCompany): Company {
  return {
    code: c.code,
    name: c.name,
  };
}
export function ReportGeneration({
  setShowHistory,
  selectedHistoryItem,
  onNavigateToChat,
  onClearCurSession,
}: ReportGenerationProps) {
  const [viewState, setViewState] = useState<ViewState>("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedReportType, setSelectedReportType] =
    useState<ReportType>("core_summary"); // 默认三页纸报告
  const [currentReport, setCurrentReport] = useState<Report | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isStockSelectOpen, setIsStockSelectOpen] = useState(false);
  const [stockCandidates, setStockCandidates] = useState<StockCompany[]>([]);
  const isInWechatEnv = isInMiniProgram();
  const contentRef = useRef<HTMLDivElement>(null);
  const reportPollTimerRef = useRef<number | null>(null);

  // 监听从其他Tab切换过来时选中的历史记录
  useEffect(() => {
    if (
      selectedHistoryItem &&
      (selectedHistoryItem.type === "core_summary" ||
        selectedHistoryItem.type === "deep_research")
    ) {
      setSelectedCompany({
        code: selectedHistoryItem.stock_code || "",
        name: selectedHistoryItem.stock_name || "",
      });
      fetchReportAndMaybePoll(
        selectedHistoryItem.record_id,
        selectedHistoryItem.type,
      );
    }
  }, [selectedHistoryItem?.record_id]);

  useEffect(() => {
    return () => {
      clearReportPollTimer();
    };
  }, []);

  const clearReportPollTimer = () => {
    if (reportPollTimerRef.current != null) {
      clearInterval(reportPollTimerRef.current);
      reportPollTimerRef.current = null;
    }
  };

  const getReportFuncByType = (type: ReportType) =>
    type === "core_summary" ? getCoreSummaryReport : getDeepResearchReport;

  const isReportDone = (status: any) =>
    status === "completed" || status === "failed";

  const buildReport = (
    data: any,
    recordId: string,
    type: ReportType,
  ): Report => ({
    id: String(data?.report_id ?? recordId),
    reportData: data?.data,
    type,
    timestamp: data?.completed_at,
    title: data?.title,
    stock_name: data?.stock_name,
    stock_code: data?.stock_code,
    company: data?.company_name,
  });

  const fetchReportAndMaybePoll = async (
    recordId: string,
    type: ReportType,
  ) => {
    clearReportPollTimer();

    try {
      const resp = await getReportFuncByType(type)(recordId);
      const data = resp?.data ?? resp;

      setSelectedReportType(type);
      setCurrentStep(data?.current_stage ?? 1);
      setShowHistory(false);
      setSelectedCompany({
        code: data?.stock_code || "",
        name: data?.stock_name || "",
      });

      const done = isReportDone(data?.status);
      if (done) {
        setCurrentReport(buildReport(data, recordId, type));
        setViewState("viewing");
        return;
      }

      setViewState("generating");

      reportPollTimerRef.current = window.setInterval(async () => {
        try {
          const pollResp = await getReportFuncByType(type)(recordId);
          const pollData = pollResp?.data ?? pollResp;
          setCurrentStep(pollData?.current_stage ?? 1);

          const pollDone = isReportDone(pollData?.status);
          if (!pollDone) return;

          clearReportPollTimer();
          setCurrentReport(buildReport(pollData, recordId, type));
          setViewState("viewing");
        } catch (pollError: any) {
          console.error("poll report error", pollError);
        }
      }, 3000);
    } catch (e: any) {
      const msg =
        e instanceof ApiError
          ? e.message
          : (e?.message as string) || "获取报告失败，请稍后重试";
      setSearchError(msg);
      alert(msg);
      setViewState("search");
    }
  };

  const handleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    try {
      setIsSearching(true);
      setSearchError(null);
      setSearchQuery("");

      const resp = await getStockList({ q: query });
      const list = resp.data;

      if (list.length === 0) {
        setSearchError("未找到匹配的公司");
        return;
      }

      if (list.length === 1) {
        const company = toCompany(list[0]);
        setSelectedCompany(company);
        startGenerating(company);
        return;
      }
      // 多条：弹大浮窗选择
      setStockCandidates(list);
      setIsStockSelectOpen(true);
    } catch (e: any) {
      const msg =
        e instanceof ApiError
          ? e.message
          : (e?.message as string) || "搜索失败，请稍后重试";
      setSearchError(msg);
    } finally {
      setIsSearching(false);
    }
  };

  const startGenerating = async (company: Company) => {
    setCurrentStep(1);
    setViewState("generating");

    try {
      // 1. 触发生成任务
      const generateFunc =
        selectedReportType === "core_summary"
          ? generateReport
          : generateDeepResearchReport;
      const response = await generateFunc({ stock_code: company.code });
      const reportId = response?.data?.report_id;
      if (!reportId) {
        throw new Error("生成任务返回的 report_id 为空");
      }
      await fetchReportAndMaybePoll(String(reportId), selectedReportType);
    } catch (e: any) {
      const msg =
        e instanceof ApiError
          ? e.message
          : (e?.message as string) || "生成失败，请稍后重试";
      setSearchError(msg);
      setViewState("search");
    }
  };

  const handleNewReport = () => {
    setViewState("search");
    setSearchQuery("");
    setSelectedCompany(null);
    setCurrentReport(null);
    setSelectedReportType("core_summary");
    setSearchError(null);
    setIsStockSelectOpen(false);
    setStockCandidates([]);
    onClearCurSession?.();
  };

  return (
    <div className="h-full flex">
      <div ref={contentRef} />
      {/* 主内容区 */}
      <div className="flex-1 flex flex-col bg-card">
        <div
          className={cn(
            "flex items-center justify-between px-4 py-1",
            isPc ? "px-14" : "",
          )}
        >
          <button
            onClick={() => setShowHistory(true)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <History className="w-6 h-6 text-primary-blue" />
          </button>
          <div className="flex items-center gap-2">
            <h1 className="text-card-foreground">
              {isInWechatEnv
                ? `${currentReport?.stock_name || ""}`
                : `${currentReport?.stock_name || "智能研报"}`}
            </h1>
          </div>
          <div className="w-9">
            {viewState === "viewing" && (
              <button
                onClick={handleNewReport}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5 text-slate-600" />
              </button>
            )}
          </div>
        </div>
        {viewState === "search" && (
          <div className="flex-1 flex flex-col items-center justify-between p-6">
            {/* 顶部描述区域 */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl mb-4 flex items-center justify-center">
                <FileText className="w-8 h-8 text-[var(--primary-blue)]" />
              </div>
              <h2 className="text-card-foreground mb-2">生成智能研报</h2>
              <p className="text-muted-foreground text-center">
                输入股票代码或公司名称开始分析
              </p>
            </div>

            {/* 底部输入区域 */}
            <div className="w-full max-w-2xl space-y-4">
              {/* 报告类型选择 */}
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedReportType("core_summary")}
                  className={`flex-1 px-4 py-3 rounded-xl border-2 transition-all ${
                    selectedReportType === "core_summary"
                      ? "border-[var(--primary-blue)] bg-blue-50 text-[var(--primary-blue)]"
                      : "border-border bg-card text-muted-foreground hover:border-slate-300"
                  }`}
                >
                  <div className="text-sm">核心摘要报告</div>
                </button>
                <button
                  onClick={() => setSelectedReportType("deep_research")}
                  className={`flex-1 px-4 py-3 rounded-xl border-2 transition-all ${
                    selectedReportType === "deep_research"
                      ? "border-[var(--primary-blue)] bg-blue-50 text-[var(--primary-blue)]"
                      : "border-border bg-card text-muted-foreground hover:border-slate-300"
                  }`}
                >
                  <div className="text-sm">深度研究报告</div>
                </button>
              </div>

              {/* 输入框 */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchError(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="股票代码或公司名称，如600519或贵州茅台"
                  className="w-full px-4 py-3 pr-12 bg-input-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--primary-blue)] focus:border-transparent text-card-foreground"
                />
                <button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg transition-colors ${
                    isSearching
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:bg-slate-100"
                  }`}
                >
                  <Search className="w-5 h-5 text-[var(--primary-blue)]" />
                </button>
              </div>

              {searchError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  {searchError}
                </div>
              )}
            </div>
          </div>
        )}
        {/* 生成中界面 - 进度条 */}
        {viewState === "generating" && selectedCompany && (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-2xl">
              <div className="text-center mb-8">
                <h2 className="text-card-foreground mb-2">正在生成报告</h2>
                <p className="text-muted-foreground">
                  {selectedCompany.name} ({selectedCompany.code}) ·{" "}
                  {selectedReportType === "core_summary"
                    ? "核心摘要报告"
                    : "深度研究报告"}
                </p>
              </div>

              {/* 进度步骤 */}
              <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
                {REPORT_GENERATION_STEPS[
                  selectedReportType as keyof typeof REPORT_GENERATION_STEPS
                ].map((step, index) => (
                  <div key={index} className="flex items-center gap-3">
                    {/* 状态图标 */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        index + 1 < currentStep
                          ? "bg-emerald-500"
                          : index + 1 === currentStep
                            ? "bg-[var(--primary-blue)] animate-pulse"
                            : "bg-slate-200"
                      }`}
                    >
                      {index + 1 < currentStep && (
                        <Check className="w-4 h-4 text-white" />
                      )}
                    </div>

                    {/* 步骤文本 */}
                    <div
                      className={`${
                        index + 1 <= currentStep
                          ? "text-card-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {step}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 报告查看界面 */}
        {viewState === "viewing" && currentReport && (
          <ReportView
            report={currentReport}
            onNavigateToChat={onNavigateToChat}
          />
        )}
      </div>
      <StockSelectModal
        open={isStockSelectOpen}
        query={searchQuery.trim()}
        companies={stockCandidates}
        onClose={() => setIsStockSelectOpen(false)}
        onSelect={(c) => {
          setIsStockSelectOpen(false);
          const company = toCompany(c);
          setSelectedCompany(company);
          startGenerating(company);
        }}
      />
    </div>
  );
}
