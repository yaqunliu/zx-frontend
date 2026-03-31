declare const wx: any;
import { ReportData } from "./reportView";
import {
  MACRO_ENVIRONMENT_LABELS,
  MARKET_SCALE_LABELS,
  INDUSTRY_CHAIN_LABELS,
  COMPETITION_LANDSCAPE_LABELS,
  COMPANY_OVERVIEW_LABELS,
  RISK_ASSESSMENT_LABELS,
  isPc,
} from "../../utils/enum";
import { MilestoneItem } from "../../api/type";
import { useRef, RefObject } from "react";
import { useTextSelection } from "../../hooks/useTextSelection";
import { TextSelectionMenu } from "../../components/TextSelectionMenu";
import { cn } from "../../utils/util";
import { isInMiniProgram } from "../../utils/util";
interface DeepReportDetailProps {
  data: Pick<
    ReportData,
    | "company_analysis"
    | "industry_analysis"
    | "investment_advice"
    | "summary"
    | "references"
  >;
  onOpenModal: (title: string, description: string) => void;
  companyName: string;
  onNavigateToChat?: (content: any) => void;
  id: string;
  stockName: string;
  scrollContainerRef?: RefObject<HTMLElement>;
}

const getRiskAssessmentLabeColor = (level: string) => {
  if (level === "高") {
    return "bg-red-100 text-red-700";
  }
  if (level === "中") {
    return "bg-orange-100 text-orange-700";
  }
  if (level === "低") {
    return "bg-yellow-100 text-yellow-700";
  }
  return "bg-yellow-50";
};

const MAX_STARS = 5;

const renderStars = (score: number) => {
  const filled = Math.max(0, Math.min(MAX_STARS, Math.round(score)));
  return (
    <span className="inline-flex gap-0.5 text-yellow-400 text-sm">
      {Array.from({ length: MAX_STARS }).map((_, index) => (
        <span key={index}>{index < filled ? "★" : "☆"}</span>
      ))}
    </span>
  );
};

const DeepReportView = ({
  data,
  onOpenModal,
  companyName,
  id,
  onNavigateToChat,
  stockName,
  scrollContainerRef,
}: DeepReportDetailProps) => {
  const {
    company_analysis,
    industry_analysis,
    investment_advice,
    summary,
    references,
  } = data;
  const isInWechatEnv = isInMiniProgram();

  // 使用文本选择hook
  const {
    selection,
    handleLongPressStart,
    handleLongPressEnd,
    handleCopy,
    handleAnalyze,
    handleDragStart,
    clearSelection,
    currentDragHandle,
  } = useTextSelection({
    onAnalyze: (text) => {
      if (onNavigateToChat) {
        onNavigateToChat({
          id,
          question: `帮我分析${stockName}深度研究报告中的以下内容：\n${text}`,
        });
      }
    },
    onCopy: (text) => {
      // 复制成功后的回调（可选）
    },
    scrollContainerRef,
  });

  const handleLinkClick = (url: string) => {
    if (isInWechatEnv && window.location.href.startsWith("https://")) {
      wx?.miniProgram?.postMessage({
        data: { type: "openLink", url: url },
      });
    }
  };

  return (
    <>
      {/* 文本选择菜单 */}
      <TextSelectionMenu
        selection={selection}
        onAnalyze={handleAnalyze}
        onCopy={handleCopy}
        onClose={clearSelection}
        onDragStart={handleDragStart}
        currentDragHandle={currentDragHandle}
      />
      <div
        className={cn(
          "bg-card rounded-2xl border border-border",
          isPc ? "p-6 space-y-6" : "p-3 space-y-3",
        )}
      >
        {/* 执行摘要 */}
        <section>
          <h3 className="text-card-foreground mb-4 pb-2 border-b border-border text-xl font-bold">
            执行摘要
          </h3>

          {/* 核心结论 */}
          <div
            className="mb-4"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              核心结论
            </h4>
            <div className="bg-green-50 rounded-xl p-3">
              <p className="text-gray-700 leading-relaxed">
                {summary?.core_conclusion}
              </p>
            </div>
          </div>

          {/* 投资机遇 */}
          <div
            className="mb-4"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              投资机遇
            </h4>
            <div className="bg-blue-50 rounded-xl p-3">
              <ul className="space-y-3">
                {summary?.investment_opportunities?.map(
                  (item: string, index: number) => (
                    <li key={index} className="flex gap-3 text-gray-700">
                      <span className="text-emerald-600 flex-shrink-0 mt-0.5">
                        ✓
                      </span>
                      <span className="text-gray-600">{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>

          {/* 风险挑战 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              风险挑战
            </h4>
            <div className="bg-red-50 rounded-xl p-3">
              <ul className="space-y-3">
                {summary?.risk_challenges?.map(
                  (item: string, index: number) => (
                    <li
                      key={index}
                      className="flex gap-3 text-gray-700 items-center"
                    >
                      <span className="text-red-600 flex-shrink-0">⚠</span>
                      <span>{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>

          {/* 投资建议 */}
          <div
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              投资建议
            </h4>
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-gray-700 leading-relaxed">
                {summary?.final_conclusion}
              </p>
            </div>
          </div>
        </section>

        {/* 1. 行业分析 */}
        <section>
          <h3 className="text-card-foreground mb-4 pb-2 border-b border-border text-xl font-bold">
            1. 行业分析
          </h3>

          {/* 1.1 宏观环境 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-3 text-lg font-bold">
              1.1 宏观环境
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {Object.entries(industry_analysis?.macro_environment ?? {}).map(
                ([key, value]) => (
                  <div
                    key={key}
                    className="bg-slate-50 rounded-xl p-4 flex flex-col"
                  >
                    <h5 className="text-gray-700 mb-3">
                      {
                        MACRO_ENVIRONMENT_LABELS[
                          key as keyof typeof MACRO_ENVIRONMENT_LABELS
                        ]
                      }
                    </h5>
                    <p className="text-gray-700 text-sm mb-3 flex-grow">
                      {value.description}
                    </p>
                    <div className="bg-blue-100 border-l-4 border-blue-500 rounded p-3">
                      <p className="text-blue-900 text-sm">{value.evidence}</p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* 1.2 市场规模 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              1.2 市场规模
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {Object.entries(industry_analysis?.market_scale ?? {}).map(
                ([key, value]) => (
                  <div key={key} className="bg-slate-50 rounded-xl p-4">
                    <h5 className="text-card-foreground mb-3 text-md">
                      {
                        MARKET_SCALE_LABELS[
                          key as keyof typeof MARKET_SCALE_LABELS
                        ]
                      }
                    </h5>
                    <div className="space-y-2">
                      <div className="flex items-start justify-between text-sm">
                        <span className="text-gray-600 w-[100px]">
                          {value.previous_year}
                        </span>
                        <span className="text-card-foreground text-right">
                          {value.previous_year_data}
                        </span>
                      </div>
                      <div className="flex items-start justify-between text-sm">
                        <span className="text-gray-600 w-[100px]">
                          {value.current_year}
                        </span>
                        <span className="text-card-foreground text-right">
                          {value.current_year_prediction}
                        </span>
                      </div>
                      <div className="flex items-start justify-between text-sm">
                        <span className="text-gray-600 w-[100px]">
                          {value.future_year}
                        </span>
                        <span className="text-card-foreground text-right">
                          {value.future_prediction}
                        </span>
                      </div>
                      <div className="flex items-start justify-between text-sm">
                        <span className="text-gray-600 w-[100px]">
                          年均增速
                        </span>
                        <span className="text-card-foreground">
                          {value.annual_growth}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-500 text-xs mt-2">
                      数据来源：{value.data_source}
                    </p>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* 1.3 产业链结构 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              1.3 产业链结构
            </h4>
            <div className="bg-slate-50 rounded-xl p-3">
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                产业链全景图
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(industry_analysis?.industry_chain ?? {}).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="bg-white rounded-lg p-3 border border-border"
                    >
                      <h6 className="text-card-foreground mb-3">
                        {
                          INDUSTRY_CHAIN_LABELS[
                            key as keyof typeof INDUSTRY_CHAIN_LABELS
                          ]
                        }
                      </h6>
                      <ul className="space-y-2">
                        {value?.map((i: string, idx: number) => (
                          <li
                            key={idx}
                            className="text-muted-foreground text-sm flex items-center gap-2"
                          >
                            <span className="text-[var(--primary-blue)] flex-shrink-0 font-bold text-md">
                              •
                            </span>
                            <span className="text-muted-foreground">{i}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

          {/* 1.4 竞争格局 */}
          <div
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              1.4 竞争格局
            </h4>
            {/* 竞争对手对比 */}
            <div className="mb-2">
              {Object.entries(
                industry_analysis?.competition_landscape ?? {},
              ).map(
                ([key, value]) =>
                  key !== "competition_focus" && (
                    <div key={key} className="mb-4">
                      <h5 className="text-card-foreground mb-2 text-md font-semibold">
                        {
                          COMPETITION_LANDSCAPE_LABELS[
                            key as keyof typeof COMPETITION_LANDSCAPE_LABELS
                          ]
                        }
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {value?.map((comp: any, idx: number) => (
                          <div key={idx} className="bg-slate-50 rounded-xl p-3">
                            <h6 className="text-card-foreground mb-2">
                              {comp.name}
                            </h6>
                            <p className="text-gray-600 text-sm mb-2">
                              {comp.description}
                            </p>
                            <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm inline-flex items-center">
                              {comp.tag}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ),
              )}
            </div>

            {/* 竞争焦点分析 */}
            <div>
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                竞争焦点分析
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {industry_analysis?.competition_landscape?.competition_focus?.map(
                  (area: any, index: number) => (
                    <div
                      key={index}
                      className="bg-slate-50 rounded-xl p-3 flex flex-col"
                    >
                      <h6 className="text-card-foreground mb-2">
                        {area.title}
                      </h6>
                      <p className="text-gray-600 text-sm mb-3 flex-grow">
                        {area.description}
                      </p>
                      <div className="bg-yellow-100 border-l-4 border-yellow-500 rounded p-3">
                        <p className="text-yellow-900 text-sm">
                          {area.evidence}
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. 公司分析 */}
        <section>
          <h3 className="text-card-foreground mb-4 pb-2 border-b border-border text-xl font-bold">
            2. 公司分析
          </h3>

          {/* 2.1 公司概况 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              2.1 公司概况
            </h4>

            {/* 公司简介 */}
            <div className="mb-4">
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                公司简介
              </h5>
              <div
                className="bg-slate-50 rounded-xl p-3 mb-3"
                onClick={() => {
                  if (!isPc) {
                    onOpenModal(
                      "公司简介",
                      company_analysis?.company_overview?.introduction,
                    );
                  }
                }}
              >
                <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 md:line-clamp-none">
                  {company_analysis?.company_overview?.introduction}
                </p>
              </div>
              <div className="space-y-2">
                <h6 className="text-card-foreground text-md  mb-2 font-semibold">
                  重要里程碑
                </h6>
                {company_analysis?.company_overview?.milestones?.map(
                  (milestone: MilestoneItem, idx) => (
                    <div
                      key={`${milestone.year}-${idx}`}
                      className="flex gap-3 items-center px-2"
                    >
                      <div
                        className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"
                        id="milestone-dot"
                      ></div>
                      <div className="text-gray-600 text-sm">
                        {milestone.year} - {milestone.description}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* 基本信息 */}
            <div className="mb-4">
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                基本信息
              </h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(company_analysis?.company_overview ?? {}).map(
                  ([key, value]) =>
                    COMPANY_OVERVIEW_LABELS[
                      key as keyof typeof COMPANY_OVERVIEW_LABELS
                    ] && (
                      <div key={key} className="bg-slate-50 rounded-xl p-4">
                        <div className="text-gray-700 mb-1 text-sm">
                          {
                            COMPANY_OVERVIEW_LABELS[
                              key as keyof typeof COMPANY_OVERVIEW_LABELS
                            ]
                          }
                        </div>
                        <div
                          className="text-card-foreground line-clamp-3 md:line-clamp-none"
                          onClick={() => {
                            if (typeof value === "string" && !isPc) {
                              onOpenModal(
                                COMPANY_OVERVIEW_LABELS[
                                  key as keyof typeof COMPANY_OVERVIEW_LABELS
                                ],
                                value,
                              );
                            }
                          }}
                        >
                          {typeof value === "string" ? value : "-"}
                        </div>
                      </div>
                    ),
                )}
              </div>
            </div>

            {/* 核心战略 */}
            <div>
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                核心战略
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {company_analysis?.company_overview?.core_strategies?.map(
                  (strategy: any, index: number) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-3"
                    >
                      <h6 className="text-card-foreground mb-3">
                        {strategy.title}
                      </h6>
                      <p className="text-gray-600 text-sm mb-3">
                        {strategy.description}
                      </p>
                      <span className="px-2 py-1 bg-white rounded inline-flex items-center text-blue-700 text-sm">
                        {strategy.tag}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

          {/* 2.2 核心竞争力 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              2.2 核心竞争力
            </h4>

            {/* 竞争优势 */}
            <div className="mb-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {company_analysis?.core_competitiveness?.map(
                  (adv: any, index: number) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-4">
                      <h5 className="text-card-foreground mb-3">{adv.title}</h5>
                      <ul className="space-y-2">
                        {adv.evidence.map((e: string, idx: number) => (
                          <li
                            key={idx}
                            className="flex gap-2 text-muted-foreground text-sm"
                          >
                            <span className="text-emerald-600 flex-shrink-0">
                              ✓
                            </span>
                            <span className="text-gray-600">{e}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* 产品对比 */}
            <div>
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                产品对比
              </h5>
              {/* <div className="p-3"> */}
              <div
                id="product-comparison"
                className={cn(
                  "bg-slate-50 rounded-xl p-2 overflow-x-auto",
                  isPc ? "px-4" : "w-[87vw]",
                )}
              >
                <table className={cn("text-sm", isPc ? "w-full" : "w-[800px]")}>
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-1 text-card-foreground w-[16%]">
                        产品
                      </th>
                      <th className="text-center py-2 px-1 text-card-foreground w-[16%]">
                        品牌
                      </th>
                      <th className="text-center py-2 px-1 text-card-foreground w-[18%]">
                        终端价格
                      </th>
                      <th className="text-center py-2 px-1 text-card-foreground w-[18%]">
                        主要场景
                      </th>
                      <th className="text-center py-2 text-card-foreground w-[16%]">
                        产品力
                      </th>
                      <th className="text-center py-2 text-card-foreground w-[16%]">
                        品牌力
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {company_analysis?.product_comparison?.map(
                      (row: any, index: number) => (
                        <tr key={index} className="border-b border-slate-200">
                          <td className="py-2 text-card-foreground font-medium w-[16%]">
                            {row.product}
                          </td>
                          <td className="text-center py-2 px-1 text-muted-foreground w-[16%]">
                            {row.brand}
                          </td>
                          <td className="text-center py-2 px-1 text-muted-foreground w-[18%]">
                            {row.price}
                          </td>
                          <td className="text-center py-2 px-1 text-muted-foreground w-[18%]">
                            {row.main_scenarios}
                          </td>
                          <td className="text-center py-2 text-muted-foreground w-[16%]">
                            {renderStars(row.product_score)}
                          </td>
                          <td className="text-center py-2 text-muted-foreground w-[16%]">
                            {renderStars(row.brand_score)}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 2.3 财务表现 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              2.3 财务表现
            </h4>

            {/* 财务优势 */}
            <div className="mb-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {company_analysis?.financial_performance?.map(
                  (adv: any, index: number) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-3">
                      <h5 className="text-card-foreground mb-2">{adv.title}</h5>
                      <div className="mb-4 text-center">
                        <div className="text-3xl text-blue-600 mb-1">
                          {adv.financial_number}
                        </div>
                        <div className="text-gray-600 text-sm">
                          {adv.year}
                          {adv.financial_indicator}
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <tbody>
                            {adv.evidence.map((row: any, idx: number) => (
                              <tr
                                key={idx}
                                className="border-b border-slate-200 last:border-0"
                              >
                                <td className="py-2 text-gray-600">
                                  {row.name}
                                </td>
                                <td className="text-right py-2 text-card-foreground">
                                  {row.number}
                                </td>
                                <td className="text-right py-2 text-emerald-600">
                                  {row.comparison}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* 财务风险 */}
            <div>
              <div className="bg-red-50 rounded-xl p-3 border-l-4 border-red-500">
                <h5 className="text-card-foreground mb-2">财务风险提示</h5>
                <div className="space-y-3">
                  {company_analysis?.financial_risks?.map(
                    (risk: any, index: number) => (
                      <div key={index}>
                        <div className="text-red-700 mb-1">{risk.title}</div>
                        <p className="text-gray-700 text-sm">
                          {risk.description}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2.4 业务布局 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-1 text-lg font-bold">
              2.4 业务布局
            </h4>

            {/* 主营业务 */}
            <div className="mb-3">
              <h5 className="text-card-foreground mb-3 text-md font-semibold">
                主营业务
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {company_analysis?.business_layout?.main_businesses?.map(
                  (business: any, index: number) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-3">
                      <h6 className="text-card-foreground mb-2">
                        {business.name}
                        <span className="text-gray-600 text-sm">
                          （{business.year}）
                        </span>
                      </h6>
                      <p className="text-gray-600 text-xs mb-2 pl-2">
                        {business.description}
                      </p>
                      <div className="text-2xl text-blue-600 mb-2 pl-2">
                        {business.number}
                      </div>
                      <ul className="space-y-1">
                        {business.evidence.map(
                          (source: string, idx: number) => (
                            <li
                              key={idx}
                              className="text-gray-600 text-xs flex items-start gap-2 pl-2"
                            >
                              <span className="text-blue-500 flex-shrink-0 mt-0.5">
                                •
                              </span>
                              <span className="text-gray-600">{source}</span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* 合作案例 */}
            <div>
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                合作案例
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {company_analysis?.business_layout?.cooperation_cases?.map(
                  (partner: any, index: number) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-3">
                      <h6 className="text-card-foreground mb-2">
                        {partner.partner}
                      </h6>
                      <p className="text-gray-600 text-sm mb-2">
                        {partner.description}
                      </p>
                      <p className="text-blue-600 text-xs">
                        {partner.evaluation}
                      </p>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

          {/* 2.5 风险评估 */}
          <div
            className="mb-3"
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              2.5 风险评估
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {company_analysis?.risk_assessment
                ?.slice() // 复制一份，避免原数组被 sort 改写
                .sort((a: any, b: any) => {
                  const order: Record<string, number> = { 高: 0, 中: 1, 低: 2 };
                  return (order[a.level] ?? 999) - (order[b.level] ?? 999);
                })
                ?.map((risk: any, index: number) => (
                  <div
                    key={index}
                    className={`rounded-xl p-4 ${RISK_ASSESSMENT_LABELS[risk.level as keyof typeof RISK_ASSESSMENT_LABELS]}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="text-card-foreground">{risk.title}</h5>
                      <span
                        className={`px-3 py-1 inline-flex items-center rounded text-xs ${getRiskAssessmentLabeColor(risk.level)}`}
                      >
                        {risk.level}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {risk.evidence.map((e: string, idx: number) => (
                        <li
                          key={idx}
                          className="flex gap-2 text-muted-foreground text-sm"
                        >
                          <span className="text-red-500 flex-shrink-0">⚠</span>
                          <span className="text-gray-600">{e}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>

          {/* 2.6 未来展望 */}
          <div
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => {
              let content = `帮我分析${stockName}深度研究报告中的未来展望:`;
              content += `\n${company_analysis?.future_outlook?.map((outlook: any) => `${outlook.title}: ${outlook.evidence.join(", ")}`).join(", ")}`;
              content += "\n发展路线：";
              content += `\n${company_analysis?.development_roadmap?.map((item: any) => `${item.title}: ${item.description} ${item.year}`).join(", ")}`;
              handleLongPressEnd(e);
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h4 className="text-card-foreground mb-2 text-lg font-bold">
              2.6 未来展望
            </h4>

            {/* 驱动力、战略、价值 */}
            <div className="mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {company_analysis?.future_outlook?.map(
                  (driver: any, index: number) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-3"
                    >
                      <h5 className="text-card-foreground mb-3">
                        {driver.title}
                      </h5>
                      <ul className="space-y-2">
                        {driver.evidence.map((e: string, idx: number) => (
                          <li
                            key={idx}
                            className="flex gap-2 text-gray-600 text-sm"
                          >
                            <span className="text-blue-600 flex-shrink-0">
                              →
                            </span>
                            <span className="text-gray-600">{e}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* 发展路线图 */}
            <div>
              <h5 className="text-card-foreground mb-2 text-md font-semibold">
                发展路线图
              </h5>
              {window.innerWidth > 768 ? (
                <div className="bg-slate-50 rounded-xl py-6 px-12">
                  <div className="relative mx-auto">
                    {/* 时间线 */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-blue-300 -translate-x-1/2"></div>

                    {company_analysis?.development_roadmap?.map(
                      (item: any, index: number) => (
                        <div key={index} className="relative mb-8 last:mb-0">
                          <div
                            className={`flex items-start gap-4 ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}
                          >
                            {/* 内容 */}
                            <div className="w-5/12">
                              <div className="bg-white rounded-lg p-4 shadow-sm">
                                <h6 className="text-card-foreground mb-2">
                                  {item.title}
                                </h6>
                                <p className="text-gray-600 text-xs">
                                  {item.description}
                                </p>
                              </div>
                            </div>

                            {/* 年份标记 */}
                            <div className="w-2/12 flex justify-center items-start pt-3">
                              <div className="relative z-10 flex flex-col items-center">
                                <div className="w-4 h-4 bg-blue-500 rounded-full border-4 border-white shadow"></div>
                                <div className="text-blue-600 text-xl mt-2">
                                  {item.year}
                                </div>
                              </div>
                            </div>

                            {/* 占位 */}
                            <div className="w-5/12"></div>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl px-3 py-6">
                  <div className="relative pl-4">
                    {/* 时间线在左侧 */}
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-300" />

                    {company_analysis?.development_roadmap?.map(
                      (item: any, index: number) => (
                        <div key={index} className="relative mb-6 last:mb-0">
                          {/* 年份标记与圆点：叠在线条上 */}
                          <div className="absolute left-[-17px] top-3 z-10 flex flex-col items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full border-4 border-white shadow" />
                            <div className="text-blue-600 text-sm mt-2 font-bold">
                              {item.year}
                            </div>
                          </div>

                          {/* 描述内容 - 右侧更大区域 */}
                          <div className="bg-white rounded-lg p-4 shadow-sm ml-8">
                            <h6 className="text-card-foreground mb-2">
                              {item.title}
                            </h6>
                            <p className="text-gray-600 text-xs">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. 结论与投资建议 */}
        <section>
          <h3 className="text-card-foreground mb-2 text-lg font-bold border-b border-border">
            3. 结论与投资建议
          </h3>
          <div
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            {/* 总结 */}
            <div className="mb-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="bg-slate-50 rounded-xl p-3">
                  <h4 className="text-card-foreground mb-3">
                    行业投资机会总结
                  </h4>
                  <ul className="space-y-2">
                    {investment_advice?.industry_investment_opportunities?.map(
                      (e: string, idx: number) => (
                        <li
                          key={idx}
                          className="flex gap-2 text-gray-600 text-sm"
                        >
                          <span className="text-emerald-600 flex-shrink-0">
                            ✓
                          </span>
                          <span className="text-gray-600">{e}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <h4 className="text-card-foreground mb-2">{`${companyName}价值评估`}</h4>
                  <ul className="space-y-2">
                    {investment_advice?.company_value_assessment?.map(
                      (e: string, idx: number) => (
                        <li
                          key={idx}
                          className="flex gap-2 text-gray-600 text-sm"
                        >
                          <span className="text-emerald-600 flex-shrink-0">
                            ✓
                          </span>
                          <span className="text-gray-600">{e}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* 投资者建议 */}
            <div className="mb-3">
              <h4 className="text-card-foreground mb-2 text-md font-semibold">
                针对不同类型投资者的建议
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-3">
                  <h5 className="text-card-foreground mb-2">
                    大型公募基金等机构投资者
                  </h5>
                  {investment_advice?.fund_investment_advice?.short_term && (
                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-1">短期策略</div>
                      <p className="text-gray-600 text-sm">
                        {investment_advice?.fund_investment_advice?.short_term}
                      </p>
                    </div>
                  )}
                  {investment_advice?.fund_investment_advice?.long_term && (
                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-1">长期策略</div>
                      <p className="text-gray-600 text-sm">
                        {investment_advice?.fund_investment_advice?.long_term}
                      </p>
                    </div>
                  )}
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-3">
                  <h5 className="text-card-foreground mb-2">
                    潜在上市公司实控人
                  </h5>
                  {investment_advice?.company_controller_advice
                    ?.industry_insights && (
                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-1">行业启示</div>
                      <p className="text-gray-600 text-sm">
                        {
                          investment_advice?.company_controller_advice
                            ?.industry_insights
                        }
                      </p>
                    </div>
                  )}
                  {investment_advice?.company_controller_advice
                    ?.cooperation_competition && (
                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-1">
                        合作与竞争
                      </div>
                      <p className="text-gray-600 text-sm">
                        {
                          investment_advice?.company_controller_advice
                            ?.cooperation_competition
                        }
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 最终结论 */}
          <div>
            <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl p-3 border-l-4 border-blue-500">
              <h4 className="text-card-foreground mb-2">最终结论</h4>
              <p className="text-gray-600 leading-relaxed">
                {investment_advice?.final_conclusion}
              </p>
            </div>
          </div>
        </section>

        {/* 参考资料 */}
        {references?.length > 0 && (
          <section>
            <h3 className="text-card-foreground mb-2 text-lg font-bold border-b border-border">
              参考资料
            </h3>
            <div className="bg-slate-50 rounded-xl p-3">
              <ul className="space-y-2">
                {references?.map((ref: any, index: number) => (
                  <li key={index} className="flex gap-2 items-start">
                    <span className="text-blue-600 flex-shrink-0">
                      {index + 1}.
                    </span>
                    <div>
                      <div className="text-card-foreground text-sm mb-1">
                        {ref.name}
                      </div>
                      {isInWechatEnv ? (
                        <div
                          onClick={(e) => handleLinkClick(ref.value)}
                          className="text-blue-600 text-xs hover:underline"
                        >
                          {ref.value}
                        </div>
                      ) : (
                        <a
                          href={ref.value}
                          className="text-blue-600 text-xs hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {ref.value}
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default DeepReportView;
