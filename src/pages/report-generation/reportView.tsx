import { Download, ChevronDown, ChevronUp } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import DeepReportView from "./deepReportView";
import CoreSummaryReportDetail from "./coreSummaryReportDetail";
import {
  CompetitivenessItem,
  OverviewType,
  IndicatorItem,
  PerformanceItem,
  ProductStructureItem,
  CoreFeaturesItem,
  ExecutiveItem,
  IndustryChainType,
  KeyIndicatorType,
  CooperationCaseItem,
  MainBusinessItem,
  MilestoneItem,
  CoreStrategyItem,
  FinancialPerformanceItem,
  ProductComparisonItem,
  IndustryChainDeepType,
  MarketScaleType,
  InvestmentAdviceType,
  SummaryItem,
  ReferenceItem,
} from "../../api/type";
import { InfoDialog } from "../../components/InfoDialog";
import { cn } from "../../utils/util";
import { isPc } from "../../utils/enum";
import { isInMiniProgram } from "../../utils/util";
import { usePdfDownload } from "../../hooks/usePdfDownload";

export interface ReportData {
  company_data: {
    overview: OverviewType;
    core_competitiveness: CompetitivenessItem[];
    financial_indicators: IndicatorItem[];
    financial_performance: PerformanceItem[];
    product_structure: ProductStructureItem[];
    key_indicators: KeyIndicatorType;
  };
  industry_data: {
    industry_chain: IndustryChainType;
    macro_trends: CoreFeaturesItem[];
    market_scale: CoreFeaturesItem[];
    market_share: ProductStructureItem[];
  };
  other_data: {
    core_features: CoreFeaturesItem[];
    executives: ExecutiveItem[];
  };
  investment_logic: {
    short_term: CoreFeaturesItem[];
    medium_term: CoreFeaturesItem[];
    long_term: CoreFeaturesItem[];
    risk_warning: CoreFeaturesItem[];
  };
  company_analysis: {
    business_layout: {
      main_businesses: MainBusinessItem[];
      cooperation_cases: CooperationCaseItem[];
    };
    company_overview: {
      controlling_shareholder: string;
      founding_time: string;
      introduction: string;
      latest_financing: string;
      listing_location: string;
      milestones: MilestoneItem[];
      core_strategies: CoreStrategyItem[];
    };
    core_competitiveness: CompetitivenessItem[];
    development_roadmap: MilestoneItem[];
    financial_performance: FinancialPerformanceItem[];
    financial_risks: CoreStrategyItem[];
    future_outlook: CompetitivenessItem[];
    product_comparison: ProductComparisonItem[];
    risk_assessment: CoreStrategyItem[];
  };
  industry_analysis: {
    competition_landscape: {
      competition_focus: CoreStrategyItem[];
      dominant_players: CoreStrategyItem[];
      international_giants: CoreStrategyItem[];
    };
    industry_chain: IndustryChainDeepType;
    macro_environment: {
      global_market_trends: CoreStrategyItem;
      policy_environment: CoreStrategyItem;
    };
    market_scale: {
      china: MarketScaleType;
      global: MarketScaleType;
    };
  };
  investment_advice: InvestmentAdviceType;
  summary: SummaryItem;
  references: ReferenceItem[];
}
interface Report {
  id: string;
  reportData: ReportData;
  type: string;
  timestamp: number;
  title: string;
  stock_name: string;
  stock_code: string;
  company: string;
}

interface ReportViewProps {
  report: Report;
  onNavigateToChat?: (content: any) => void;
}

interface ModalContent {
  title: string;
  description: string;
}

const ReportView = ({ report, onNavigateToChat }: ReportViewProps) => {
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  const [showCoreFeatures, setShowCoreFeatures] = useState(false);
  const [showExecutives, setShowExecutives] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const coreFeaturesOpenBeforeDownloadRef = useRef(false);
  const executivesOpenBeforeDownloadRef = useRef(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const {
    company_data,
    other_data,
    industry_data,
    investment_logic,
    company_analysis,
    industry_analysis,
    investment_advice,
    summary,
    references,
  } = report.reportData;
  const downloadContentRef = useRef<HTMLDivElement>(null);
  const isInWechatEnv = isInMiniProgram();
  const reportViewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reportViewRef.current) {
      reportViewRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [report?.id]);

  const handleOpenModal = (title: string, description: string) => {
    setModalContent({ title, description });
  };

  const closeModal = () => {
    setModalContent(null);
  };

  const handleDownload = usePdfDownload({
    getElement: () => downloadContentRef.current,
    buildFileName: () =>
      `${report.stock_name}_${report.stock_code}_${
        report.type === "core_summary" ? "三页纸报告" : "深度研究报告"
      }_${new Date(report.timestamp).toISOString().split("T")[0]}.pdf`,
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

      const milestoneDotElements = element.querySelectorAll("#milestone-dot");
      milestoneDotElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.add("mt-3");
      });

      const lineClampElements = element.querySelectorAll(".line-clamp-3");
      lineClampElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.add("line-clamp-none");
      });

      const productComparisonElements = element.querySelectorAll(
        "#product-comparison",
      );
      productComparisonElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.remove("w-[87vw]");
        if (htmlEl.children[0]) {
          (htmlEl.children[0] as HTMLElement).classList.add("w-full");
        }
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

      const milestoneDotElements = element.querySelectorAll("#milestone-dot");
      milestoneDotElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.remove("mt-3");
      });

      const lineClampElements = element.querySelectorAll(".line-clamp-3");
      lineClampElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.remove("line-clamp-none");
      });

      const productComparisonElements = element.querySelectorAll(
        "#product-comparison",
      );
      productComparisonElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.classList.add("w-[87vw]");
        if (htmlEl.children[0]) {
          (htmlEl.children[0] as HTMLElement).classList.remove("w-full");
        }
      });
    },
  });

  return (
    <div className="flex-1 overflow-auto" ref={reportViewRef}>
      {/* 通用弹窗 */}
      <InfoDialog
        open={!!modalContent}
        onOpenChange={(open) => {
          if (!open) {
            closeModal();
          }
        }}
        title={modalContent?.title ?? ""}
        description={modalContent?.description}
      />

      <div
        className={cn("max-w-4xl mx-auto p-3", isPc ? "max-w-[1200px]" : "")}
        ref={downloadContentRef}
      >
        <div
          className={cn(
            "bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-3 mb-4",
            isPc ? "p-6" : "",
          )}
        >
          <div className="flex items-start justify-between mb-1">
            <div>
              <div className="text-gray-500 mb-1">
                {report.type === "core_summary" ? "三页纸报告" : "深度研究报告"}
              </div>
              <h2 className="text-card-foreground mb-1">
                {report.stock_name}({report.stock_code})
              </h2>
              <div className="text-gray-500 mb-1">{report.company}</div>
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
          <div className="text-gray-500 text-sm mb-2">
            生成时间：{new Date(report.timestamp).toLocaleString("zh-CN")}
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
                  {other_data?.core_features?.map((feature, index) => (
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
                  ))}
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
                        <th className="text-center py-2 text-card-foreground w-[60px]">
                          年龄
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {other_data?.executives
                        ?.slice(0, 5)
                        .map((exec, index) => (
                          <tr key={index} className="border-b border-slate-200">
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
                            <td className="text-center py-2 text-muted-foreground w-[60px]">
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

        <div className="space-y-3">
          {report.type === "core_summary" ? (
            <CoreSummaryReportDetail
              data={{
                company_data,
                industry_data,
                other_data,
                investment_logic,
              }}
              id={report.id}
              stockName={report.stock_name ?? ""}
              onOpenModal={handleOpenModal}
              scrollContainerRef={reportViewRef}
              onNavigateToChat={(content: any) => {
                onNavigateToChat?.({
                  ...content,
                  fromType: "core_summary",
                });
              }}
            />
          ) : (
            <DeepReportView
              data={{
                company_analysis,
                industry_analysis,
                investment_advice,
                summary,
                references,
              }}
              stockName={report.stock_name ?? ""}
              onOpenModal={handleOpenModal}
              companyName={report.stock_name ?? ""}
              id={report.id}
              scrollContainerRef={reportViewRef}
              onNavigateToChat={(content: any) => {
                onNavigateToChat?.({
                  ...content,
                  fromType: "deep_research",
                });
              }}
            />
          )}

          <section className="bg-slate-50 rounded-xl p-4">
            <p className="text-muted-foreground text-sm">
              免责声明：本报告由AI生成，仅供参考，不构投资建议。投资有风险，入市需谨慎。
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ReportView;
