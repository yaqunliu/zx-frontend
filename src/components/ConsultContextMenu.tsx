import { useEffect, useRef } from "react";

interface ConsultContextMenuProps {
  open: boolean;
  position: { x: number; y: number };
  onClose: () => void;
  onConfirm?: () => void;
  onAnalyze?: () => void;
  onCopy?: () => void;
  showAnalyze?: boolean;
  showCopy?: boolean;
}

export function ConsultContextMenu({
  open,
  position,
  onClose,
  onConfirm,
  onAnalyze,
  onCopy,
  showAnalyze = true,
  showCopy = true,
}: ConsultContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      // 检查点击的目标是否在浮窗内
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    // 同时监听鼠标和触摸事件
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, {
      passive: true,
    });
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-40"
        onMouseDown={onClose}
        onTouchStart={(e) => {
          if (e.cancelable) {
            e.preventDefault();
          }
          onClose();
        }}
      />
      {/* 浮窗 */}
      <div
        ref={menuRef}
        className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200"
        style={{
          left: position.x > 0 ? `${position.x}px` : "50%",
          top: position.y > 0 ? `${Math.max(10, position.y - 60)}px` : "50%",
          transform: "translateX(-50%)", // 居中
        }}
      >
        {/* 小箭头指向下方 */}
        <div
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full"
          style={{
            width: 0,
            height: 0,
            borderLeft: "6px solid transparent",
            borderRight: "6px solid transparent",
            borderTop: "6px solid white",
            filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.1))",
          }}
        />
        {/* 菜单选项 - 水平布局 */}
        <div className="flex items-center relative">
          {showCopy && (
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                if (e.cancelable) {
                  e.preventDefault();
                }
                e.stopPropagation();
              }}
              onClick={(e) => {
                if (e.cancelable) {
                  e.preventDefault();
                }
                e.stopPropagation();
                onCopy?.();
                onClose();
              }}
              className="px-4 py-2 text-sm text-blue-500 hover:bg-blue-50 active:bg-blue-100 transition-colors rounded-l-lg"
            >
              复制
            </button>
          )}
          {showCopy && showAnalyze && <div className="w-px h-6 bg-gray-200" />}
          {showAnalyze && (
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                if (e.cancelable) {
                  e.preventDefault();
                }
                e.stopPropagation();
              }}
              onClick={(e) => {
                if (e.cancelable) {
                  e.preventDefault();
                }
                e.stopPropagation();
                onAnalyze?.();
                onClose();
              }}
              className="px-4 py-2 text-sm text-blue-500 hover:bg-blue-50 active:bg-blue-100 transition-colors rounded-r-lg font-medium"
            >
              分析
            </button>
          )}
          {onConfirm && !showAnalyze && !showCopy && (
            <button
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                if (e.cancelable) {
                  e.preventDefault();
                }
                e.stopPropagation();
              }}
              onClick={(e) => {
                if (e.cancelable) {
                  e.preventDefault();
                }
                e.stopPropagation();
                onConfirm();
                onClose();
              }}
              className="w-full bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white text-sm py-1.5 px-3 rounded transition-colors"
            >
              确定
            </button>
          )}
        </div>
      </div>
    </>
  );
}
