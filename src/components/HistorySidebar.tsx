import { useEffect } from "react";
import {
  X,
  Clock,
  Search,
  FileText,
  Target,
  MessageSquare,
  ShoppingCart,
} from "lucide-react";
import { useState } from "react";
import { getHistoryList } from "../api";
import { usePagination } from "../hooks/usePagination";
import { PAGE_SIZE, HISTORY_TYPE, isPc } from "../utils/enum";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { formatTime } from "../utils/util";
import { Pagination } from "./ui/pagination";
import { REPORT_STATUS_MAP, STATUS_MAP_COLOR } from "../utils/enum";
import type { UnifiedHistoryItem } from "../api/type";
import { toast } from "sonner";
import { ApiError } from "../api";
interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: any) => void;
}

export function HistorySidebar({
  isOpen,
  onClose,
  onSelect,
}: HistorySidebarProps) {
  // searchInput: 输入框的即时值；searchQuery: 点击搜索/回车后“提交”的查询值（用于请求）
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string | undefined>(
    undefined,
  );
  const [historyList, setHistoryList] = useState<UnifiedHistoryItem[]>([]);
  const pagination = usePagination({ pageSize: PAGE_SIZE });

  useEffect(() => {
    if (isOpen) {
      fetchHistoryList();
    }
  }, [searchQuery, selectedType, isOpen, pagination.currentPage]);

  const handleSearch = () => {
    // 提交搜索：只有在回车/点击图标时才更新 searchQuery，触发请求
    pagination.setCurrentPage?.(1);
    setSearchQuery(searchInput.trim());
  };

  const fetchHistoryList = async () => {
    try {
      const response = await getHistoryList({
        page: pagination.currentPage,
        page_size: pagination.pageSize,
        title: searchQuery,
        type: selectedType as any,
      });
      setHistoryList(response.data.list);
      pagination.setTotal(response.data.total);
    } catch (error) {
      const msg =
        error instanceof ApiError ? error.message : "获取历史记录失败";
      toast.error(msg);
      alert(msg);
    }
  };

  // 根据类型返回配置
  const getTypeConfig = (type: string) => {
    switch (type) {
      case "core_summary":
        return {
          label: "核心摘要",
          color: "bg-blue-100 text-blue-700",
          icon: FileText,
        };
      case "deep_research":
        return {
          label: "深度研究",
          color: "bg-orange-100 text-orange-700",
          icon: Target,
        };
      case "qa":
        return {
          label: "问答",
          color: "bg-green-100 text-green-700",
          icon: MessageSquare,
        };
      case "marketing_opportunity":
        return {
          label: "营销机会",
          color: "bg-purple-100 text-purple-700",
          icon: ShoppingCart,
        };
      default:
        return {
          label: "未知",
          color: "bg-gray-100 text-gray-700",
          icon: FileText,
        };
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      )}

      <div
        className={`fixed left-0 top-0 h-full ${isPc ? "w-[25rem]" : "w-80"} bg-white shadow-xl z-50 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* 头部 */}
          <div
            className={`flex items-center justify-between p-4 border-b border-border ${isPc ? "px-8" : ""}`}
          >
            <h2 className="text-card-foreground">历史记录</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          {/* 搜索框和类型筛选 */}
          <div
            className={`p-4 border-b border-border space-y-3 ${isPc ? "px-8" : ""}`}
          >
            {/* <Select
              value={selectedType || "all"}
              onValueChange={(value: string) => setSelectedType(value === "all" ? undefined : value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="选择记录类型" />
              </SelectTrigger>
              <SelectContent className="z-50 bg-white">
                <SelectItem value="all">全部类型</SelectItem>
                {HISTORY_TYPE.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select> */}
            <div className="relative">
              <button
                type="button"
                onClick={handleSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-slate-100 transition-colors"
                aria-label="搜索"
              >
                <Search className="w-4 h-4 text-slate-500" />
              </button>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                placeholder="搜索历史记录..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* 历史记录列表 */}
          <div className={`flex-1 overflow-auto p-4 ${isPc ? "pl-8" : ""}`}>
            {historyList.length === 0 ? (
              <div className="text-center text-muted-foreground mt-12">
                <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>
                  {searchQuery || selectedType !== "all"
                    ? "未找到相关记录"
                    : "暂无历史记录"}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {historyList.map((item) => {
                  const typeConfig = getTypeConfig(item.type);
                  const Icon = typeConfig.icon;

                  return (
                    <button
                      key={item.record_id}
                      onClick={() => {
                        if (item.status !== "failed") {
                          onSelect(item);
                        }
                      }}
                      className="w-full text-left p-2 hover:bg-slate-100 rounded-xl transition-colors group"
                    >
                      {/* 类型标签 */}
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs ${typeConfig.color}`}
                        >
                          <Icon className="w-3 h-3" />
                          {typeConfig.label}
                        </span>
                      </div>

                      {/* 标题 */}
                      <div
                        className={`text-card-foreground mb-1 line-clamp-2 ${item.status === "failed" ? "text-gray-500" : ""}`}
                      >
                        {item.title}
                      </div>

                      <div className="flex items-center gap-4">
                        {/* 时间 */}
                        <div className="text-muted-foreground flex items-center gap-1 text-xs">
                          <Clock className="w-3 h-3" />
                          <span>
                            {item.completed_at
                              ? formatTime(item.completed_at)
                              : formatTime(item.created_at)}
                          </span>
                        </div>
                        <div
                          className={`text-sm ${STATUS_MAP_COLOR[item.status as keyof typeof STATUS_MAP_COLOR]}`}
                        >
                          <span>
                            {
                              REPORT_STATUS_MAP[
                                item.status as keyof typeof REPORT_STATUS_MAP
                              ]
                            }
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-2 border-t border-border p-2">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={pagination.goToPage}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
