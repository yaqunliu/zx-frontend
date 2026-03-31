import { useEffect, useState } from "react";
import { FileText, TrendingUp, MessageSquare } from "lucide-react";
import { ReportGeneration } from "../report-generation";
import { MarketingOpportunity } from "../marketing-opportunity";
import { FinancialChat } from "../financial-chat";
import { usePageTitle } from "../../hooks/usePageTitle";
import { HISTORY_TYPE_MAP, isPc } from "../../utils/enum";
import type { UnifiedHistoryItem } from "../../api/type";
import { cn } from "../../utils/util";
import { HistorySidebar } from "../../components/HistorySidebar";

interface MainAppProps {
  userPhone: string;
}

type TabType = "report" | "marketing" | "chat";

export function MainApp({ userPhone }: MainAppProps) {
  const [activeTab, setActiveTab] = useState<TabType>("report");
  usePageTitle(activeTab);
  // 分别维护研报,营销机会和金融问答的状态
  const [marketingHistoryItem, setMarketingHistoryItem] =
    useState<UnifiedHistoryItem | null>(null);
  const [reportHistoryItem, setReportHistoryItem] =
    useState<UnifiedHistoryItem | null>(null);
  const [chatHistoryItem, setChatHistoryItem] =
    useState<UnifiedHistoryItem | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const titles = {
      report: "智能研报助手",
      marketing: "智能研报助手",
      chat: "智能研报助手",
    };
    const newTitle = titles[activeTab];
    document.title = newTitle;
  }, [activeTab]);

  const handleHistorySelect = (item: UnifiedHistoryItem) => {
    const targetTab = HISTORY_TYPE_MAP[
      item.type as keyof typeof HISTORY_TYPE_MAP
    ] as TabType;
    setActiveTab(targetTab);
    if (targetTab === "report") {
      setReportHistoryItem(item);
    }
    if (targetTab === "marketing") {
      setMarketingHistoryItem(item);
    }
    if (targetTab === "chat") {
      setChatHistoryItem(item);
    }
  };

  const tabs = [
    { id: "report" as TabType, label: "智能研报", icon: FileText },
    { id: "marketing" as TabType, label: "营销机会", icon: TrendingUp },
    { id: "chat" as TabType, label: "金融问答", icon: MessageSquare },
  ];

  return (
    <div className="h-full flex flex-col bg-background">
      {/* 主内容区域 */}
      <div
        className={cn(
          "flex-1 overflow-hidden",
          isPc ? "w-[1200px] mx-auto" : "",
        )}
      >
        <div
          style={{
            height: "100%",
            display: activeTab === "report" ? "block" : "none",
          }}
        >
          <ReportGeneration
            setShowHistory={setShowHistory}
            selectedHistoryItem={reportHistoryItem}
            onNavigateToChat={(content: any) => {
              const newChatItem: UnifiedHistoryItem = {
                report_id: content?.id,
                record_id: "",
                type: "qa",
                status: "active",
                title: "金融问答",
                created_at: Date.now(),
                completed_at: Date.now(),
                question: content.question,
                fromType: content.fromType || "core_summary",
              };
              setChatHistoryItem(newChatItem);
              setActiveTab("chat");
            }}
            onClearCurSession={() => {
              setReportHistoryItem(null);
            }}
          />
        </div>
        <div
          style={{
            height: "100%",
            display: activeTab === "marketing" ? "block" : "none",
          }}
        >
          <MarketingOpportunity
            setShowHistory={setShowHistory}
            selectedHistoryItem={marketingHistoryItem}
            onNavigateToChat={(content: any) => {
              const newChatItem: UnifiedHistoryItem = {
                report_id: content?.id,
                record_id: "",
                type: "qa",
                status: "active",
                title: "金融问答",
                created_at: Date.now(),
                completed_at: Date.now(),
                question: content.question,
                fromType: content.fromType || "marketing_opportunity",
              };
              setChatHistoryItem(newChatItem);
              setActiveTab("chat");
            }}
            onClearCurSession={() => {
              setMarketingHistoryItem(null);
            }}
          />
        </div>
        <div
          style={{
            height: "100%",
            display: activeTab === "chat" ? "visible" : "hidden",
          }}
        >
          <FinancialChat
            setShowHistory={setShowHistory}
            selectedHistoryItem={chatHistoryItem}
            handleClearCurSession={() => {
              setChatHistoryItem(null);
            }}
          />
        </div>
        <HistorySidebar
          isOpen={showHistory}
          onClose={() => setShowHistory(false)}
          onSelect={handleHistorySelect}
        />
      </div>

      {/* 底部导航栏 */}
      <div className="bg-card border-t border-border safe-area-bottom shadow-lg">
        <div className="flex items-center justify-around px-4 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                }}
                className={`flex flex-col items-center justify-center py-2 px-4 rounded-lg transition-colors ${
                  isActive
                    ? "text-[var(--primary-blue-dark)] font-semibold"
                    : "text-slate-600"
                }`}
              >
                <Icon
                  className={`w-6 h-6 mb-1 ${
                    isActive
                      ? "text-[var(--primary-blue-dark)]"
                      : "text-slate-600"
                  }`}
                />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
