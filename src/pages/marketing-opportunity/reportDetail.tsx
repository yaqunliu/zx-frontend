import type {
  MarketingExecutiveLevelOpportunitiesItem,
  MarketingSummaryItem,
} from "../../api/type";
import { Building2, User, Lightbulb } from "lucide-react";
import { RefObject, useRef } from "react";
import { useTextSelection } from "../../hooks/useTextSelection";
import { TextSelectionMenu } from "../../components/TextSelectionMenu";
import { cn } from "../../utils/util";
import { isPc } from "../../utils/enum";

interface ReportDetailProps {
  onOpenModal: (title: string, description: string) => void;
  data: {
    company_level_opportunities: MarketingExecutiveLevelOpportunitiesItem[];
    executive_level_opportunities: MarketingExecutiveLevelOpportunitiesItem[];
    summary: MarketingSummaryItem;
  };
  onNavigateToChat?: (content: any) => void;
  id: string;
  stockName: string;
  scrollContainerRef?: RefObject<HTMLElement>;
}

const getReasonabilityColor = (level: string) => {
  if (level === "高") {
    return "bg-green-100 text-green-700";
  }
  if (level === "中") {
    return "bg-yellow-100 text-yellow-700";
  }
  if (level === "低") {
    return "bg-orange-100 text-orange-700";
  }
  return "bg-gray-100 text-gray-700";
};

const ReportDetail = ({
  data,
  onNavigateToChat,
  id,
  onOpenModal,
  stockName,
  scrollContainerRef,
}: ReportDetailProps) => {
  const {
    company_level_opportunities,
    executive_level_opportunities,
    summary,
  } = data;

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
          question: `帮我分析${stockName}营销机会中的以下内容：\n${text}`,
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
        fromType="marketing-opportunity"
      />
      <div className={cn("space-y-4", isPc ? "space-y-6" : "")}>
        {/* 公司层面潜在营销机会 */}
        {company_level_opportunities?.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5 text-blue-500" />
              <h1 className="text-lg font-bold text-card-foreground">
                公司层面潜在营销机会
              </h1>
            </div>
            <div
              className={cn("space-y-2", isPc ? "space-y-4" : "")}
              onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
              onTouchEnd={(e) => handleLongPressEnd(e)}
              onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
              onMouseUp={(e) => handleLongPressEnd(e)}
              onContextMenu={(e) => e.preventDefault()}
            >
              {company_level_opportunities?.map((opportunity, index) => (
                <div
                  key={index}
                  className={cn(
                    "bg-white rounded-xl p-4 border border-border shadow-sm",
                    isPc ? "p-6" : "",
                  )}
                >
                  {/* 标题 */}
                  <h2 className="text-card-foreground font-semibold mb-3 text-sm">
                    {index + 1}. {opportunity.title}
                  </h2>

                  {/* 背景依据 */}
                  {opportunity.background && (
                    <div
                      className="mb-3"
                      onClick={() => {
                        if (!isPc) {
                          onOpenModal("背景依据", opportunity.background);
                        }
                      }}
                    >
                      <div className="text-sm text-muted-foreground mb-1 font-medium">
                        背景依据
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed line-clamp-3 md:line-clamp-none">
                        {opportunity.background}
                      </p>
                    </div>
                  )}

                  {/* 合理性判断 */}
                  {(opportunity.reasonability_level ||
                    opportunity.reasonability_reason) && (
                    <div className="mb-3">
                      <div className="text-sm text-muted-foreground mb-1 font-medium">
                        合理性判断
                      </div>
                      <div className="flex items-start gap-2 flex-wrap">
                        {opportunity.reasonability_level && (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${getReasonabilityColor(
                              opportunity.reasonability_level,
                            )}`}
                          >
                            {opportunity.reasonability_level}
                          </span>
                        )}
                        {opportunity.reasonability_reason && (
                          <span className="text-gray-700 text-sm flex-1">
                            {opportunity.reasonability_reason}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 切入逻辑 */}
                  {opportunity.entry_logic && (
                    <div
                      className="mb-3"
                      onClick={() => {
                        if (!isPc) {
                          onOpenModal("切入逻辑", opportunity.entry_logic);
                        }
                      }}
                    >
                      <div className="text-sm text-muted-foreground mb-1 font-medium">
                        切入逻辑
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed line-clamp-3 md:line-clamp-none">
                        {opportunity.entry_logic}
                      </p>
                    </div>
                  )}

                  {/* 可匹配的服务方向 */}
                  {opportunity.matched_services &&
                    opportunity.matched_services.length > 0 && (
                      <div>
                        <div className="text-sm text-muted-foreground mb-2 font-medium">
                          可匹配的服务方向
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {opportunity.matched_services.map(
                            (service, serviceIndex) => (
                              <div
                                key={serviceIndex}
                                className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-sm font-medium inline-flex items-center"
                              >
                                {service}
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </section>
        )}
        {/* 实控人及高管个人层面机会 */}
        {executive_level_opportunities?.length > 0 && (
          <section
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-blue-500" />
              <h1 className="text-lg font-bold text-card-foreground">
                实控人及高管个人层面机会
              </h1>
            </div>
            <div className={cn("space-y-2", isPc ? "space-y-4" : "")}>
              {executive_level_opportunities?.map((opportunity, index) => (
                <div
                  key={index}
                  className={cn(
                    "bg-white rounded-xl p-4 border border-border shadow-sm",
                    isPc ? "p-6" : "",
                  )}
                >
                  {/* 标题 */}
                  <h2 className="text-card-foreground font-semibold mb-3 text-sm">
                    {index + 1}. {opportunity.title}
                  </h2>

                  {/* 目标对象 */}
                  {opportunity.target_person && (
                    <div className="mb-3">
                      <div className="text-sm text-muted-foreground mb-1 font-medium">
                        目标对象
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {opportunity.target_person}
                      </p>
                    </div>
                  )}

                  {/* 背景依据 */}
                  {opportunity.background && (
                    <div
                      className="mb-3"
                      onClick={() => {
                        if (!isPc) {
                          onOpenModal("背景依据", opportunity.background);
                        }
                      }}
                    >
                      <div className="text-sm text-muted-foreground mb-1 font-medium">
                        背景依据
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed line-clamp-3 md:line-clamp-none">
                        {opportunity.background}
                      </p>
                    </div>
                  )}

                  {/* 切入逻辑 */}
                  {opportunity.entry_logic && (
                    <div
                      className="mb-3"
                      onClick={() => {
                        if (!isPc) {
                          onOpenModal("切入逻辑", opportunity.entry_logic);
                        }
                      }}
                    >
                      <div className="text-sm text-muted-foreground mb-1 font-medium">
                        切入逻辑
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed line-clamp-3 md:line-clamp-none">
                        {opportunity.entry_logic}
                      </p>
                    </div>
                  )}

                  {/* 可匹配的方向 */}
                  {opportunity.matched_services &&
                    opportunity.matched_services.length > 0 && (
                      <div>
                        <div className="text-sm text-muted-foreground mb-2 font-medium">
                          可匹配的方向
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {opportunity.matched_services.map(
                            (service, serviceIndex) => (
                              <span
                                key={serviceIndex}
                                className="inline-flex items-center px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-sm font-medium"
                              >
                                {service}
                              </span>
                            ),
                          )}
                        </div>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </section>
        )}
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-blue-500" />
          <h1 className="text-lg font-bold text-card-foreground">
            综合营销切入建议
          </h1>
        </div>
        {/* 优先切入方向 */}
        {summary?.priority_direction?.length > 0 && (
          <div
            className={cn(
              "mb-4 rounded-xl p-3 border border-border shadow-sm bg-white",
              isPc ? "p-6" : "",
            )}
            onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
            onTouchEnd={(e) => handleLongPressEnd(e)}
            onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
            onMouseUp={(e) => handleLongPressEnd(e)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <h2 className="text-card-foreground font-semibold text-md">
              优先切入方向
            </h2>
            {summary?.priority_direction?.map((direction, index) => (
              <div
                key={index}
                className="border-b border-border last:border-b-0 py-4"
              >
                {/* 标题 */}
                <h3 className="text-card-foreground font-semibold mb-3 text-sm flex items-start gap-1">
                  <span className="text-primary-blue">{index + 1}. </span>
                  {direction.title}
                </h3>
                {/* 接触对象 */}
                {direction.contact_target && (
                  <div className="mb-2">
                    <span className="text-sm text-gray-600">接触对象：</span>
                    <span className="text-muted-foreground text-sm">
                      {direction.contact_target}
                    </span>
                  </div>
                )}
                {/* 切入话题 */}
                {direction.entry_topic && (
                  <div className="mb-2">
                    <span className="text-sm text-gray-600">切入话题：</span>
                    <span className="text-muted-foreground text-sm">
                      {direction.entry_topic}
                    </span>
                  </div>
                )}
                {/* 优势 */}
                {direction.advantage && (
                  <div>
                    <span className="text-sm text-gray-600">优势：</span>
                    <span className="text-muted-foreground text-sm">
                      {direction.advantage}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <div
          className={cn(
            "space-y-2 rounded-xl p-3 border border-border",
            isPc ? "p-6" : "",
          )}
          onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
          onTouchEnd={(e) => handleLongPressEnd(e)}
          onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
          onMouseUp={(e) => handleLongPressEnd(e)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div>切入策略建议</div>
          {summary?.strategy_advice?.map((item, index) => (
            <div key={index}>
              <span className="text-primary-blue mr-1 text-sm">
                {index + 1}.
              </span>
              <span className="text-gray-600 text-sm">{item}</span>
            </div>
          ))}
        </div>
        <div
          className={cn(
            "space-y-2 rounded-xl p-3 border border-border",
            isPc ? "p-6" : "",
          )}
          onTouchStart={(e) => handleLongPressStart(e, e.currentTarget)}
          onTouchEnd={(e) => handleLongPressEnd(e)}
          onMouseDown={(e) => handleLongPressStart(e, e.currentTarget)}
          onMouseUp={(e) => handleLongPressEnd(e)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div>注意事项</div>
          {summary?.precautions?.map((item, index) => (
            <div key={index} className="flex items-start gap-2 text-sm">
              <div className="text-primary-blue">{index + 1}.</div>
              <div className="text-gray-600">
                <span className="font-medium ">{item.title}：</span>
                <span>{item.description}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ReportDetail;
