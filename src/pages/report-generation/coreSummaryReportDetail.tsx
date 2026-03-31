import { useRef, RefObject } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { ReportData } from "./reportView";
import { CHART_COLORS } from "../../utils/enum";
import { cn, transformMarketShareData } from "../../utils/util";
import {
  KEY_INDICATOR_LABELS,
  COMPANY_VIEW_TITLE_MAP,
  isPc,
} from "../../utils/enum";
import { useTextSelection } from "../../hooks/useTextSelection";
import { TextSelectionMenu } from "../../components/TextSelectionMenu";

interface CoreSummaryReportDetailProps {
  data: Pick<
    ReportData,
    "company_data" | "industry_data" | "investment_logic" | "other_data"
  >;
  onOpenModal: (title: string, description: string) => void;
  onNavigateToChat?: (content: any) => void;
  id: string;
  stockName: string;
  scrollContainerRef?: RefObject<HTMLElement>;
}

// 自定义 Tooltip 组件 - 小字号
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 border border-border rounded shadow-lg text-xs">
        <p className="text-card-foreground">{`${payload[0].name}: ${payload[0].value}%`}</p>
      </div>
    );
  }
  return null;
};

const getEvaluationColor = (evaluation: string) => {
  switch (evaluation) {
    case "优":
      return "bg-emerald-100 text-emerald-700";
    case "良":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-red-100 text-red-700";
  }
};

// 自定义饼图 label，支持换行展示（名称在上，数值在下）
const renderCustomLabel = (props: any) => {
  const {
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    name,
    fill, // 获取对应的颜色
    payload, // 获取完整的数据项
  } = props;

  // if (percent < 0.03) {
  //   return null;
  // }

  const RADIAN = Math.PI / 180;
  // 根据比例调整label位置，小比例放近一点，大比例放远一点
  const distanceMultiplier = isPc ? 1.06 : 1.12;
  const radius = innerRadius + (outerRadius - innerRadius) * distanceMultiplier;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  const textAnchor = x > cx ? "start" : "end";
  const displayPercent =
    typeof percent === "number" ? `${(percent * 100).toFixed(2)}%` : "";

  // 使用对应的颜色，如果没有则使用默认颜色
  const labelColor = fill || payload?.fill || "#666";
  const namesArr = name.split("（");

  return (
    <text
      x={x}
      y={y}
      fill={labelColor}
      textAnchor={textAnchor}
      dominantBaseline="central"
      fontSize={10}
      fontWeight={500}
    >
      {isPc ? (
        `${namesArr[0]}: ${displayPercent}`
      ) : (
        <>
          <tspan x={x} dy="-0.3em">
            {namesArr[0]}
          </tspan>
          <tspan x={x} dy="1.2em">
            {displayPercent}
          </tspan>
        </>
      )}
    </text>
  );
};

const CoreSummaryReportDetail = ({
  data,
  onOpenModal,
  onNavigateToChat,
  stockName,
  id,
  scrollContainerRef,
}: CoreSummaryReportDetailProps) => {
  const { company_data, industry_data, investment_logic } = data;
  const contentRef = useRef<HTMLDivElement>(null);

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
          question: `帮我分析${stockName}三页纸报告中的以下内容：\n${text}`,
        });
      }
    },
    onCopy: (text) => {
      // 复制成功后的回调（可选）
    },
    scrollContainerRef,
  });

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

      {/* 关键指标 */}
      <div className={cn(isPc ? "space-y-6" : "space-y-3")} ref={contentRef}>
        <section>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(company_data?.key_indicators ?? {}).map(
              ([key, value]) =>
                key !== "year" && (
                  <div
                    key={key}
                    className="bg-blue-50 rounded-xl p-4 text-center"
                  >
                    <div className="text-gray-700 mb-1 text-sm">
                      {
                        KEY_INDICATOR_LABELS[
                          key as keyof typeof KEY_INDICATOR_LABELS
                        ]
                      }
                      <span className="text-gray-400 text-sm">
                        ({company_data?.key_indicators["year"]})
                      </span>
                    </div>
                    <div className="text-card-foreground text-2xl mb-1">
                      {`${value ? value + "%" : "-"}`}
                    </div>
                  </div>
                ),
            )}
          </div>
        </section>
        <div
          className={cn(
            "bg-card rounded-2xl border border-border",
            isPc ? "p-6 space-y-6" : "p-3 space-y-3",
          )}
        >
          {/* 1. 行业基本面 */}
          <section>
            <h3 className="text-card-foreground mb-4 pb-2 border-b border-border">
              1. 行业基本面
            </h3>

            {/* 1.1 宏观环境和市场趋势 */}
            <div className="mb-4">
              <h4 className="text-card-foreground mb-2">
                1.1 宏观环境和市场趋势
              </h4>
              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-3 transition-all"
                onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
                onTouchEnd={(e) => handleLongPressEnd(e)}
                onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
                onMouseUp={(e) => handleLongPressEnd(e)}
                onContextMenu={(e) => e.preventDefault()}
              >
                {industry_data?.macro_trends?.map((trend, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 rounded-xl p-4 md:pointer-events-none cursor-pointer md:cursor-auto hover:bg-slate-100 md:hover:bg-slate-50 transition-colors"
                    // onClick={(e) => {
                    //   if (selection) {
                    //     return;
                    //   }
                    //   // Only open modal on mobile
                    //   if (!isPc) {
                    //     onOpenModal(trend.title, trend.content);
                    //   }
                    // }}
                  >
                    <h5 className="text-card-foreground mb-2">{trend.title}</h5>
                    <p className="text-gray-600 text-sm line-clamp-3 md:line-clamp-none">
                      {trend.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            {/* 1.2 市场规模 */}
            <div className="mb-4">
              <h4 className="text-card-foreground mb-2">1.2 市场规模</h4>
              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
                onTouchEnd={(e) => handleLongPressEnd(e)}
                onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
                onMouseUp={(e) => handleLongPressEnd(e)}
                onContextMenu={(e) => e.preventDefault()}
              >
                {industry_data?.market_scale?.map((market, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 rounded-xl p-4 md:pointer-events-none cursor-pointer md:cursor-auto hover:bg-slate-100 md:hover:bg-slate-50 transition-colors"
                    onClick={() => {
                      if (!isPc) {
                        onOpenModal(market.title, market.content);
                      }
                    }}
                  >
                    <h5 className="text-card-foreground mb-2">
                      {market.title}
                    </h5>
                    <p className="text-gray-600 text-sm line-clamp-3 md:line-clamp-none">
                      {market.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            {/* 1.3 产业链和竞争格局 */}
            <div>
              <h4 className="text-card-foreground mb-2">
                1.3 产业链和竞争格局
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 产业链结构 */}
                <div
                  className="bg-slate-50 rounded-xl p-4"
                  onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
                  onTouchEnd={(e) => handleLongPressEnd(e)}
                  onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
                  onMouseUp={(e) => handleLongPressEnd(e)}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <h5 className="text-card-foreground mb-3">产业链结构</h5>
                  <div className="space-y-3">
                    <div>
                      <div className="text-card-foreground text-sm mb-1">
                        上游
                      </div>
                      <p className="text-gray-600 text-sm">
                        {industry_data.industry_chain.upstream}
                      </p>
                    </div>
                    <div>
                      <div className="text-card-foreground text-sm mb-1">
                        中游
                      </div>
                      <p className="text-gray-600 text-sm">
                        {industry_data.industry_chain.midstream}
                      </p>
                    </div>
                    <div>
                      <div className="text-card-foreground text-sm mb-1">
                        下游
                      </div>
                      <p className="text-gray-600 text-sm">
                        {industry_data.industry_chain.downstream}
                      </p>
                    </div>
                  </div>
                </div>
                {/* 竞争格局饼图 */}
                {industry_data.market_share.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-4">
                    <h5 className="text-card-foreground mb-1">
                      竞争格局（{industry_data.market_share[0].year}市场份额）
                    </h5>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={transformMarketShareData(
                            industry_data.market_share,
                            CHART_COLORS,
                          )}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={renderCustomLabel}
                          style={{ fontSize: "10px" }}
                          outerRadius={70}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {industry_data?.market_share?.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. 公司基本面 */}
          <section>
            <h3 className="text-card-foreground mb-4 pb-2 border-b border-border">
              2. 公司基本面
            </h3>

            {/* 2.1 公司概况和业务结构 */}
            <div className="mb-3">
              <h4 className="text-card-foreground mb-2">
                2.1 公司概况和业务结构
              </h4>
              <div
                className={cn(
                  "grid grid-cols-1 gap-2 mb-4",
                  isPc
                    ? "md:flex md:gap-4 md:justify-between"
                    : "md:grid md:grid-cols-3",
                )}
                onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
                onTouchEnd={(e) => handleLongPressEnd(e)}
                onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
                onMouseUp={(e) => handleLongPressEnd(e)}
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="flex gap-2 md:flex-1">
                  {Object.entries(company_data?.overview ?? {}).map(
                    ([key, value]) =>
                      key !== "main_products" && (
                        <div
                          key={key}
                          className="bg-slate-50 rounded-xl p-4 w-[50%] text-center"
                        >
                          <div className="text-gray-600 mb-1 text-sm">
                            {
                              COMPANY_VIEW_TITLE_MAP[
                                key as keyof typeof COMPANY_VIEW_TITLE_MAP
                              ]
                            }
                          </div>
                          <div className="text-card-foreground">{value}</div>
                        </div>
                      ),
                  )}
                </div>
                <div className="bg-slate-50 rounded-xl p-4 md:flex-1">
                  <div className="text-gray-600 mb-1 text-sm">主要产品</div>
                  <div className="text-card-foreground">
                    {company_data.overview.main_products}
                  </div>
                </div>
              </div>
              {/* 产品结构饼图 */}
              <div className="bg-slate-50 rounded-xl mb-4">
                <h5 className="text-card-foreground  p-4">
                  产品结构（{company_data.product_structure[0].year}销量份额）
                </h5>
                <ResponsiveContainer width="100%" height={isPc ? 250 : 200}>
                  <PieChart>
                    <Pie
                      data={transformMarketShareData(
                        company_data.product_structure,
                        CHART_COLORS,
                      )}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      style={{ fontSize: "10px" }}
                      outerRadius={isPc ? 100 : 70}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {company_data?.product_structure?.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* 2.2 核心竞争力 */}
            <div className="mb-3">
              <h4 className="text-card-foreground mb-2">2.2 核心竞争力</h4>
              <div
                className="grid grid-cols-1 md:grid-cols-4 gap-4"
                onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
                onTouchEnd={(e) => handleLongPressEnd(e)}
                onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
                onMouseUp={(e) => handleLongPressEnd(e)}
                onContextMenu={(e) => e.preventDefault()}
              >
                {company_data?.core_competitiveness?.map((comp, index) => (
                  <div key={index} className="bg-slate-50 rounded-xl p-4">
                    <h5 className="text-card-foreground mb-2">{comp.title}</h5>
                    <ul className="space-y-1">
                      {comp?.description?.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex gap-2 text-muted-foreground text-sm"
                        >
                          <span className="text-[var(--primary-blue)] flex-shrink-0">
                            •
                          </span>
                          <span className="text-gray-600">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            {/* 2.3 财务表现 */}
            <div
              onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
              onTouchEnd={(e) => handleLongPressEnd(e)}
              onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
              onMouseUp={(e) => handleLongPressEnd(e)}
              onContextMenu={(e) => e.preventDefault()}
            >
              <h4 className="text-card-foreground mb-2">2.3 财务表现</h4>
              {/* 营收利润和盈利能力 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                {company_data?.financial_performance?.map(
                  (performance, index) => (
                    <div
                      className="bg-slate-50 rounded-xl p-4"
                      key={performance.title}
                    >
                      <h5 className="text-card-foreground mb-2">
                        {performance.title}
                        <span className="text-gray-600 text-sm">
                          （{performance.year}）
                        </span>
                      </h5>
                      <ul className="space-y-1">
                        {performance?.description?.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex gap-2 text-muted-foreground text-sm"
                          >
                            <span className="text-[var(--primary-blue)] flex-shrink-0">
                              •
                            </span>
                            <span className="text-gray-600">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                )}
              </div>
              {/* 对比表格 */}
              <div className="bg-slate-50 rounded-xl p-4">
                <h5 className="text-card-foreground mb-3">
                  财务指标对比
                  <span className="text-gray-600 text-sm">
                    （{company_data?.financial_indicators[0]?.year ?? ""}）
                  </span>
                </h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-gray-700">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2  text-card-foreground w-[35%]">
                          指标
                        </th>
                        <th className="text-left py-2 px-1 text-card-foreground w-[20%]">
                          公司
                        </th>
                        <th className="text-left py-2 px-1 text-card-foreground w-[25%]">
                          行业平均
                        </th>
                        <th className="text-center py-2 text-card-foreground w-[20%]">
                          评价
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {company_data?.financial_indicators?.map(
                        (indicator, index) => (
                          <tr key={index} className="border-b border-slate-200">
                            <td className="py-2 text-muted-foreground w-[38%]">
                              {indicator.indicator}
                            </td>
                            <td className="text-left py-2 px-1 text-card-foreground w-[20%]">
                              {indicator.company_value}
                            </td>
                            <td className="text-left py-2 px-1 text-muted-foreground w-[25%]">
                              {indicator.industry_avg}
                            </td>
                            <td className="text-center py-2 px-1 w-[20%]">
                              <span
                                className={cn(
                                  "px-2 py-1 rounded text-xs inline-flex items-center",
                                  getEvaluationColor(indicator.evaluation),
                                )}
                              >
                                {indicator.evaluation}
                              </span>
                            </td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
          {/* 3. 投资逻辑 */}
          <section
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h3 className="text-card-foreground mb-4 pb-2 border-b border-border">
              3. 投资逻辑
            </h3>
            {/* 3.1 短期驱动 */}
            <div className="mb-3">
              <h4 className="text-card-foreground mb-2">3.1 短期驱动</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {investment_logic?.short_term?.map((item, index) => (
                  <div
                    key={index}
                    className="bg-blue-50 rounded-xl p-4 md:pointer-events-none cursor-pointer md:cursor-auto"
                    onClick={() => {
                      if (!isPc) {
                        onOpenModal(item.title, item.content);
                      }
                    }}
                  >
                    <h5 className="text-card-foreground mb-1">{item.title}</h5>
                    <p className="text-gray-600 text-sm line-clamp-3 md:line-clamp-none">
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3.2 中期成长 */}
            <div className="mb-3">
              <h4 className="text-card-foreground mb-2">3.2 中期成长</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {investment_logic?.medium_term?.map((item, index) => (
                  <div
                    key={index}
                    className="bg-purple-50 rounded-xl p-4 md:pointer-events-none cursor-pointer md:cursor-auto hover:bg-purple-100 md:hover:bg-purple-50 transition-colors"
                    onClick={() => {
                      if (!isPc) {
                        onOpenModal(item.title, item.content);
                      }
                    }}
                  >
                    <h5 className="text-card-foreground mb-1">{item.title}</h5>
                    <p className="text-gray-600 text-sm line-clamp-3 md:line-clamp-none">
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3.3 长期价值 */}
            <div className="mb-3">
              <h4 className="text-card-foreground mb-2">3.3 长期价值</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {investment_logic?.long_term?.map((item, index) => (
                  <div
                    key={index}
                    className="bg-emerald-50 rounded-xl p-4 md:pointer-events-none cursor-pointer md:cursor-auto hover:bg-emerald-100 md:hover:bg-emerald-50 transition-colors"
                    onClick={() => {
                      if (!isPc) {
                        onOpenModal(item.title, item.content);
                      }
                    }}
                  >
                    <h5 className="text-card-foreground mb-1">{item.title}</h5>
                    <p className="text-gray-600 text-sm line-clamp-3 md:line-clamp-none">
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3.4 风险提示 */}
            <div>
              <h4 className="text-card-foreground mb-2">3.4 风险提示</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {investment_logic?.risk_warning?.map((risk, index) => (
                  <div
                    key={index}
                    className="bg-red-50 rounded-xl p-4 md:pointer-events-none cursor-pointer md:cursor-auto hover:bg-red-100 md:hover:bg-red-50 transition-colors"
                    onClick={() => {
                      if (!isPc) {
                        onOpenModal(risk.title, risk.content);
                      }
                    }}
                  >
                    <h5 className="text-card-foreground mb-1">{risk.title}</h5>
                    <p className="text-gray-600 text-sm line-clamp-3 md:line-clamp-none">
                      {risk.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default CoreSummaryReportDetail;
