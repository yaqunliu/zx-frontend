import { X, Search } from "lucide-react";
import { isPc } from "../utils/enum";
import { cn } from "../utils/util";

export interface StockCompany {
  code: string;
  name: string;
  industry?: string;
  list_date?: string;
  market_type?: string;
  float_shares?: number;
  total_shares?: number;
}

export function StockSelectModal({
  open,
  title = "选择公司",
  companies,
  onClose,
  onSelect,
}: {
  open: boolean;
  title?: string;
  query: string;
  companies: StockCompany[];
  onClose: () => void;
  onSelect: (company: StockCompany) => void;
}) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-white backdrop-blur-sm",
        isPc ? "w-[1100px] mx-auto" : "",
      )}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-2 sm:inset-6 bg-card rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="text-card-foreground text-lg">{title}</div>
            <div className="text-gray-700 text-sm flex items-center gap-2">
              (共 {companies.length} 条)
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="关闭"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-3 sm:p-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 gap-2">
              {companies.map((c) => {
                const formatDate = (dateStr?: string) => {
                  if (!dateStr || dateStr.length !== 8) return dateStr;
                  return `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
                };
                const formatShares = (shares?: number) => {
                  if (!shares) return "";
                  if (shares >= 100000000) {
                    return `${(shares / 100000000).toFixed(2)}亿`;
                  } else if (shares >= 10000) {
                    return `${(shares / 10000).toFixed(2)}万`;
                  }
                  return shares.toString();
                };

                return (
                  <button
                    key={c.code}
                    onClick={() => onSelect(c)}
                    className="w-full text-left p-3 bg-card border border-border rounded-xl hover:border-[var(--primary-blue)] hover:bg-blue-50 transition-all"
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <div className="text-card-foreground font-medium">
                        {c.name}
                      </div>
                      <div className="text-primary-blue text-sm">{c.code}</div>
                    </div>
                    {(c.industry || c.market_type || c.list_date) && (
                      <div className="flex items-center gap-2 text-xs mb-1 flex-wrap">
                        {c.industry && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-xs">
                            {c.industry}
                          </span>
                        )}
                        {c.market_type && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 text-xs">
                            {c.market_type}
                          </span>
                        )}
                        {c.list_date && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                            上市: {formatDate(c.list_date)}
                          </span>
                        )}
                      </div>
                    )}
                    {(c.float_shares || c.total_shares) && (
                      <div className="flex items-center gap-2 text-xs flex-wrap">
                        {c.float_shares && (
                          <span className="text-muted-foreground">
                            流通股:{" "}
                            <span className="font-medium text-card-foreground">
                              {formatShares(c.float_shares)}
                            </span>
                          </span>
                        )}
                        {c.float_shares && c.total_shares && (
                          <span className="text-muted-foreground">/</span>
                        )}
                        {c.total_shares && (
                          <span className="text-muted-foreground">
                            总股本:{" "}
                            <span className="font-medium text-card-foreground">
                              {formatShares(c.total_shares)}
                            </span>
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-border flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-slate-50 transition-colors"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
