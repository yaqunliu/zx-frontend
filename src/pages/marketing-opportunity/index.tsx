import { useState, useEffect, useMemo, useRef } from "react";
import {
  Search,
  History,
  Plus,
  ChevronDown,
  ChevronUp,
  Target,
  Check,
  Download,
  ArrowRight,
} from "lucide-react";
import { HistorySidebar } from "../../components/HistorySidebar";
import { useMiniProgramHistory } from "../../hooks/useMiniProgramHistory";
import {
  getStockList,
  ApiError,
  generateMarketingOpportunityReport,
  getMarketingOpportunityReport,
} from "../../api";
import type {
  UnifiedHistoryItem,
  MarketingSummaryItem,
  MarketingExecutiveLevelOpportunitiesItem,
  MarketingCompanyProfileItem,
  Message,
} from "../../api/type";
import { isPc, MARKETING_OPPORTUNITY_STEPS } from "../../utils/enum";
import ReportDetail from "./reportDetail";
import {
  StockSelectModal,
  type StockCompany,
} from "../../components/StockSelectModal";
import { cn, isInMiniProgram } from "../../utils/util";
import { InfoDialog } from "../../components/InfoDialog";
import { usePdfDownload } from "../../hooks/usePdfDownload";

type ViewState = "search" | "company-select" | "generating" | "viewing";

interface Company {
  code: string;
  name: string;
}
interface AnalysisData {
  company_level_opportunities: MarketingExecutiveLevelOpportunitiesItem[];
  company_profile: MarketingCompanyProfileItem;
  executive_level_opportunities: MarketingExecutiveLevelOpportunitiesItem[];
  summary: MarketingSummaryItem;
}
interface MarketingAnalysis {
  id: string;
  reportData: AnalysisData;
  timestamp: number;
  title: string;
  stock_name: string;
  stock_code: string;
  company: string;
}

interface MarketingOpportunityProps {
  selectedHistoryItem: UnifiedHistoryItem | null;
  onNavigateToChat?: (content: any) => void;
  onClearCurSession?: () => void;
  setShowHistory: (show: boolean) => void;
}
interface ModalContent {
  title: string;
  description: string;
}

export function MarketingOpportunity({
  setShowHistory,
  selectedHistoryItem,
  onNavigateToChat,
  onClearCurSession,
}: MarketingOpportunityProps) {
  const [viewState, setViewState] = useState<ViewState>("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [currentAnalysis, setCurrentAnalysis] =
    useState<MarketingAnalysis | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showCoreFeatures, setShowCoreFeatures] = useState(false);
  const [showExecutives, setShowExecutives] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isStockSelectOpen, setIsStockSelectOpen] = useState(false);
  const [stockCandidates, setStockCandidates] = useState<StockCompany[]>([]);
  const btnRef = useRef<HTMLButtonElement>(null);
  const coreFeaturesOpenBeforeDownloadRef = useRef(false);
  const executivesOpenBeforeDownloadRef = useRef(false);
  const isInWechatEnv = isInMiniProgram();
  const downloadContentRef = useRef<HTMLDivElement>(null);
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  const analysisPollTimerRef = useRef<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const reportViewRef = useRef<HTMLDivElement>(null);

  // 监听从其他Tab切换过来时选中的历史记录
  useEffect(() => {
    if (
      selectedHistoryItem &&
      selectedHistoryItem.type === "marketing_opportunity"
    ) {
      fetchAnalysisAndMaybePoll(selectedHistoryItem.record_id, {
        pollIfNotDone: true,
      });
    }
  }, [selectedHistoryItem?.record_id]);

  useEffect(() => {
    return () => {
      clearAnalysisPollTimer();
    };
  }, []);

  const clearAnalysisPollTimer = () => {
    if (analysisPollTimerRef.current != null) {
      clearInterval(analysisPollTimerRef.current);
      analysisPollTimerRef.current = null;
    }
  };

  const isAnalysisDone = (status: any) =>
    status === "completed" || status === "failed";

  const buildAnalysis = (data: any, recordId: string): MarketingAnalysis => ({
    id: String(data?.analysis_id ?? recordId),
    reportData: data?.data,
    timestamp: data?.completed_at,
    title: data?.title,
    stock_name: data?.stock_name,
    stock_code: data?.stock_code,
    company: data?.company_name,
  });

  const fetchAnalysisAndMaybePoll = async (
    recordId: string,
    options?: { pollIfNotDone?: boolean },
  ) => {
    const pollIfNotDone = options?.pollIfNotDone ?? false;
    clearAnalysisPollTimer();

    try {
      const resp = await getMarketingOpportunityReport(recordId);
      const data = resp?.data ?? resp;

      setCurrentStep(data?.current_stage ?? 1);
      setShowHistory(false);
      setSelectedCompany({
        code: data?.stock_code || "",
        name: data?.stock_name || "",
      });

      const done = isAnalysisDone(data?.status);
      if (done) {
        setCurrentAnalysis(buildAnalysis(data, recordId));
        setViewState("viewing");
        return;
      }

      if (!pollIfNotDone) {
        setCurrentAnalysis(buildAnalysis(data, recordId));
        setViewState("viewing");
        return;
      }

      setViewState("generating");

      analysisPollTimerRef.current = window.setInterval(async () => {
        try {
          const pollResp = await getMarketingOpportunityReport(recordId);
          const pollData = pollResp?.data ?? pollResp;
          setCurrentStep(pollData?.current_stage ?? 1);

          const pollDone = isAnalysisDone(pollData?.status);
          if (!pollDone) return;

          clearAnalysisPollTimer();
          setCurrentAnalysis(buildAnalysis(pollData, recordId));
          setViewState("viewing");
        } catch (pollError: any) {
          console.error("poll marketing opportunity report error", pollError);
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

  // 监听小程序导航栏按钮点击
  useMiniProgramHistory(() => {
    setShowHistory(true);
  });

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
        const company = {
          code: list[0].code,
          name: list[0].name,
        };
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
      const response = await generateMarketingOpportunityReport({
        stock_code: company.code,
      });
      const analysisId = response?.data?.analysis_id;
      if (!analysisId) {
        throw new Error("生成任务返回的 analysis_id 为空");
      }
      await fetchAnalysisAndMaybePoll(String(analysisId), {
        pollIfNotDone: true,
      });
    } catch (e: any) {
      const msg =
        e instanceof ApiError
          ? e.message
          : (e?.message as string) || "生成失败，请稍后重试";
      setSearchError(msg);
      setViewState("search");
    }
  };

  const handleNewAnalysis = () => {
    setViewState("search");
    setSearchQuery("");
    setSelectedCompany(null);
    setCurrentAnalysis(null);
    onClearCurSession?.();
  };

  const handleDownload = usePdfDownload({
    getElement: () => downloadContentRef.current,
    buildFileName: () =>
      `${currentAnalysis?.stock_name}_${currentAnalysis?.stock_code}_营销机会分析_${
        new Date(currentAnalysis?.timestamp ?? 0).toISOString().split("T")[0]
      }.pdf`,
    onBeforeCapture: async (element) => {
      coreFeaturesOpenBeforeDownloadRef.current = showCoreFeatures;
      executivesOpenBeforeDownloadRef.current = showExecutives;

      // 临时展开所有折叠内容
      setShowCoreFeatures(true);
      setShowExecutives(true);
      setIsDownloading(true);

      // 隐藏下载按钮
      if (btnRef.current) {
        btnRef.current.style.display = "none";
      }

      const tagElements = element.querySelectorAll(".inline-flex.items-center");
      tagElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.add("pt-0", "pb-3");
      });

      const lineClampElements = element.querySelectorAll(".line-clamp-3");
      lineClampElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.add("line-clamp-none");
      });

      const lucideIconElements = element.querySelectorAll(
        ".w-5.h-5.text-blue-500",
      );
      lucideIconElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.add("mt-1", "h-9", "w-9");
      });
    },
    onAfterCapture: async (element) => {
      // 恢复折叠状态
      setShowCoreFeatures(coreFeaturesOpenBeforeDownloadRef.current);
      setShowExecutives(executivesOpenBeforeDownloadRef.current);
      setIsDownloading(false);
      if (btnRef.current) {
        btnRef.current.style.display = "";
      }

      const tagElements = element.querySelectorAll(".inline-flex.items-center");
      tagElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.remove("pt-0", "pb-3");
      });

      const lineClampElements = element.querySelectorAll(".line-clamp-3");
      lineClampElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.remove("line-clamp-none");
      });

      const lucideIconElements = element.querySelectorAll(
        ".w-5.h-5.text-blue-500",
      );
      lucideIconElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.remove("mt-1", "h-9", "w-9");
      });
    },
  });

  const handleOpenModal = (title: string, description: string) => {
    setModalContent({ title, description });
  };

  const {
    company_profile,
    executive_level_opportunities,
    summary,
    company_level_opportunities,
  } = useMemo(() => {
    return {
      company_profile: currentAnalysis?.reportData?.company_profile,
      company_level_opportunities:
        currentAnalysis?.reportData?.company_level_opportunities,
      executive_level_opportunities:
        currentAnalysis?.reportData?.executive_level_opportunities,
      summary: currentAnalysis?.reportData?.summary,
    };
  }, [currentAnalysis]);

  return (
    <div className="h-full flex">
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
                ? `${currentAnalysis?.stock_name || ""}`
                : `${currentAnalysis?.stock_name || "智能研报"}`}
            </h1>
          </div>

          <div className="w-9">
            {viewState === "viewing" && (
              <button
                onClick={handleNewAnalysis}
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
                <Target className="w-8 h-8 text-[var(--primary-blue)]" />
              </div>
              <h2 className="text-card-foreground mb-2">发现营销机会</h2>
              <p className="text-muted-foreground text-center">
                分析上市公司痛点，精准定位营销切入点
              </p>
            </div>

            {/* 底部输入框 */}
            <div className="w-full max-w-2xl">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchError(null);
                  }}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="输入股票代码或公司名称"
                  className="w-full px-4 py-3 pr-12 bg-input-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--primary-blue)] focus:border-transparent text-card-foreground"
                />
                <button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Search className="w-5 h-5 text-[var(--primary-blue)]" />
                </button>
              </div>
            </div>
            {searchError && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                {searchError}
              </div>
            )}
          </div>
        )}
        {viewState === "generating" && selectedCompany && (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-2xl">
              <div className="text-center mb-8">
                <h2 className="text-card-foreground mb-2">
                  正在生成营销机会分析
                </h2>
                <p className="text-muted-foreground">
                  {selectedCompany.name} ({selectedCompany.code})
                </p>
              </div>

              {/* 进度步骤 */}
              <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
                {MARKETING_OPPORTUNITY_STEPS.map((step, index) => (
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
                        index <= currentStep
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

        {viewState === "viewing" && currentAnalysis && (
          <div className="flex-1 overflow-auto" ref={reportViewRef}>
            <div
              className={cn(
                "max-w-4xl mx-auto p-3",
                isPc ? "max-w-[1200px]" : "",
              )}
              ref={downloadContentRef}
            >
              {/* 公司信息卡片 */}
              <div
                className={cn(
                  "bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-3 mb-4",
                  isPc ? "p-6 mb-7" : "",
                )}
              >
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="text-gray-500 mb-1">营销机会分析</div>
                    <h2 className="text-card-foreground mb-1">
                      {currentAnalysis.stock_name}({currentAnalysis.stock_code})
                    </h2>
                    <div className="text-gray-500 mb-1">
                      {currentAnalysis.company}
                    </div>
                  </div>
                  <button
                    onClick={handleDownload}
                    ref={btnRef}
                    className="text-sm flex bg-primary-blue text-white items-center gap-1 p-2 bg-card border border-border rounded-xl"
                  >
                    <Download className="w-4 h-4 text-white" />
                    <span className="text-white">下载PDF</span>
                  </button>
                </div>
                <div className="text-gray-500 text-sm mb-4">
                  生成时间：
                  {new Date(currentAnalysis.timestamp).toLocaleString("zh-CN")}
                </div>
                {/* 核心特征 - 折叠 */}
                <div className="bg-white rounded-xl overflow-hidden mb-3">
                  <button
                    onClick={() => setShowCoreFeatures(!showCoreFeatures)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <h5 className="text-muted-foreground">核心特征</h5>
                    {showCoreFeatures ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  {showCoreFeatures && (
                    <div className="px-4 pb-4">
                      <ul className="space-y-2">
                        {company_profile?.core_features?.map(
                          (feature, index) => (
                            <li
                              key={index}
                              className="flex gap-2 text-gray-700 text-sm"
                            >
                              <span className="text-[var(--primary-blue)] flex-shrink-0">
                                •
                              </span>
                              <span>
                                <strong>{feature.title}：</strong>
                                {feature.content}
                              </span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* 高管及实控人 - 折叠 */}
                <div className="bg-white rounded-xl overflow-hidden">
                  <button
                    onClick={() => setShowExecutives(!showExecutives)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <h5 className="text-card-foreground">高管及实控人</h5>
                    {showExecutives ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  {showExecutives && (
                    <div className="px-4 pb-4">
                      <div className="overflow-x-auto">
                        <table
                          className={cn(
                            "w-full text-sm text-gray-700",
                            isDownloading ? "" : "table-fixed",
                          )}
                        >
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left py-2 text-card-foreground">
                                姓名
                              </th>
                              <th
                                className={`text-left py-2 px-1 text-card-foreground ${isPc ? "" : "w-[150px]"}`}
                              >
                                职务
                              </th>
                              <th className="text-center py-2 text-card-foreground w-[40px]">
                                年龄
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {company_profile?.executives
                              ?.slice(0, 5)
                              .map((exec, index) => (
                                <tr
                                  key={index}
                                  className="border-b border-slate-200"
                                >
                                  <td className="py-2 text-card-foreground">
                                    {exec.name}
                                  </td>
                                  <td
                                    className={`py-2 text-muted-foreground px-1 ${isPc ? "" : "w-[150px]"}`}
                                  >
                                    {isDownloading ? (
                                      exec.position
                                    ) : (
                                      <span className="block w-full overflow-hidden whitespace-nowrap text-ellipsis">
                                        {exec.position}
                                      </span>
                                    )}
                                  </td>
                                  <td className="text-center py-2 text-muted-foreground w-[40px]">
                                    {exec.age ? `${exec.age}岁` : "-"}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <ReportDetail
                data={{
                  company_level_opportunities:
                    company_level_opportunities as MarketingExecutiveLevelOpportunitiesItem[],
                  executive_level_opportunities:
                    executive_level_opportunities as MarketingExecutiveLevelOpportunitiesItem[],
                  summary: summary as MarketingSummaryItem,
                }}
                stockName={currentAnalysis.stock_name ?? ""}
                onNavigateToChat={onNavigateToChat}
                id={currentAnalysis.id}
                onOpenModal={handleOpenModal}
                scrollContainerRef={reportViewRef}
              />
            </div>
          </div>
        )}
      </div>
      <StockSelectModal
        open={isStockSelectOpen}
        query={searchQuery.trim()}
        companies={stockCandidates}
        onClose={() => setIsStockSelectOpen(false)}
        onSelect={(c) => {
          setIsStockSelectOpen(false);
          const company = {
            code: c.code,
            name: c.name,
          };
          setSelectedCompany(company);
          startGenerating(company);
        }}
      />
      <InfoDialog
        open={!!modalContent}
        onOpenChange={(open) => {
          if (!open) {
            setModalContent(null);
          }
        }}
        title={modalContent?.title ?? ""}
        description={modalContent?.description}
      />
    </div>
  );
}
