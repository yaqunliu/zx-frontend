import { useEffect, useRef, useState, useCallback } from "react";
import { ConsultContextMenu } from "./ConsultContextMenu";

interface TextSelectionMenuProps {
  selection: {
    text: string;
    range: Range | null;
    position: { x: number; y: number };
    highlightRects?: DOMRect[];
  } | null;
  onAnalyze: (text: string) => void;
  onCopy: (text: string) => void;
  onClose: () => void;
  onDragStart: (handle: "start" | "end") => void;
  currentDragHandle: "start" | "end" | null;
  fromType?: "report-generation" | "marketing-opportunity";
}

export function TextSelectionMenu({
  selection,
  onAnalyze,
  onCopy,
  onClose,
  onDragStart,
  currentDragHandle,
  fromType,
}: TextSelectionMenuProps) {
  const [handles, setHandles] = useState<{
    start: { x: number; y: number; textBottom: number } | null;
    end: { x: number; y: number; textBottom: number } | null;
  }>({ start: null, end: null });

  // 保存初始句柄位置，用于在拖拽过程中保持未拖拽句柄的位置不变
  const initialHandlesRef = useRef<{
    start: { x: number; y: number; textBottom: number } | null;
    end: { x: number; y: number; textBottom: number } | null;
  } | null>(null);

  // 跟踪当前正在拖拽的句柄
  const draggingHandleRef = useRef<"start" | "end" | null>(null);

  useEffect(() => {
    if (!selection?.range) {
      setHandles({ start: null, end: null });
      initialHandlesRef.current = null;
      draggingHandleRef.current = null;
      return;
    }

    const range = selection.range;

    // 获取开始和结束位置的坐标
    try {
      const startRange = range.cloneRange();
      startRange.collapse(true);
      const startRect = startRange.getBoundingClientRect();

      const endRange = range.cloneRange();
      endRange.collapse(false);
      const endRect = endRange.getBoundingClientRect();

      // 验证坐标是否有效，并检查是否在视口内
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;

      // 检查start位置是否在视口内（允许一定的容差）
      const startInViewport =
        !isNaN(startRect.left) &&
        !isNaN(startRect.top) &&
        startRect.top >= -100 && // 允许在视口上方100px范围内
        startRect.top <= viewportHeight + 100 && // 允许在视口下方100px范围内
        startRect.left >= -100 &&
        startRect.left <= viewportWidth + 100;

      // 检查end位置是否在视口内
      const endInViewport =
        !isNaN(endRect.left) &&
        !isNaN(endRect.top) &&
        endRect.top >= -100 &&
        endRect.top <= viewportHeight + 100 &&
        endRect.left >= -100 &&
        endRect.left <= viewportWidth + 100;

      // 如果两个位置都不在视口内，不更新句柄位置
      if (!startInViewport && !endInViewport) {
        return;
      }

      // 句柄的 x 坐标应该与文本的起始/结束位置对齐
      const handleOffsetY = 8; // 句柄距离文本底部的距离

      // 获取整个选择范围的rect，用于确定统一的baseline
      const selectionRect = range.getBoundingClientRect();

      // 检查start和end是否在同一行（通过比较top值，允许1px的误差）
      const isSameLine = Math.abs(startRect.top - endRect.top) < 2;

      // 如果在同一行，使用整个选择范围的bottom作为统一的baseline
      // 这样可以确保两个句柄的y坐标一致
      // 如果不在同一行，使用各自位置的bottom
      const unifiedBottom = isSameLine
        ? selectionRect.bottom
        : Math.max(startRect.bottom, endRect.bottom);
      const startBottom = isSameLine ? unifiedBottom : startRect.bottom;
      const endBottom = isSameLine ? unifiedBottom : endRect.bottom;

      setHandles((prevHandles) => {
        // 如果这是第一次设置句柄位置，保存初始位置
        if (!initialHandlesRef.current) {
          const newHandles = {
            start: startInViewport
              ? {
                  x: startRect.left,
                  y: startBottom + handleOffsetY,
                  textBottom: startBottom,
                }
              : null,
            end: endInViewport
              ? {
                  x: endRect.right,
                  y: endBottom + handleOffsetY,
                  textBottom: endBottom,
                }
              : null,
          };
          initialHandlesRef.current = {
            start: newHandles.start ? { ...newHandles.start } : null,
            end: newHandles.end ? { ...newHandles.end } : null,
          };
          return newHandles;
        }

        // 如果正在拖拽，使用 currentDragHandle 来决定更新哪个句柄
        // currentDragHandle 会在句柄交换时自动更新，所以总是指向用户正在拖拽的逻辑句柄
        if (currentDragHandle === "start") {
          // 正在拖动start句柄，更新实际范围start位置的句柄
          // 如果start不在视口内，隐藏它（设置为null）
          if (!startInViewport) {
            return {
              start: null, // 隐藏start句柄
              end: endInViewport
                ? {
                    x: endRect.right,
                    y: endBottom + handleOffsetY,
                    textBottom: endBottom,
                  }
                : prevHandles.end || initialHandlesRef.current.end,
            };
          }

          // 检查是否在同一行
          const isSameLineNow = Math.abs(startRect.top - endRect.top) < 2;
          // 如果在同一行，start句柄使用end句柄的textBottom，确保y坐标一致
          const startTextBottom =
            isSameLineNow && initialHandlesRef.current?.end?.textBottom
              ? initialHandlesRef.current.end.textBottom
              : startBottom;

          return {
            start: {
              x: startRect.left,
              y: startTextBottom + handleOffsetY,
              textBottom: startTextBottom,
            },
            // 保持end句柄位置不变（使用之前的位置或初始位置），但如果end在视口内则更新
            end: endInViewport
              ? {
                  x: endRect.right,
                  y: endBottom + handleOffsetY,
                  textBottom: endBottom,
                }
              : prevHandles.end || initialHandlesRef.current.end,
          };
        }

        if (currentDragHandle === "end") {
          // 正在拖动end句柄，更新实际范围end位置的句柄
          // 如果end不在视口内，隐藏它（设置为null），但继续更新start句柄
          if (!endInViewport) {
            return {
              start: startInViewport
                ? {
                    x: startRect.left,
                    y: startBottom + handleOffsetY,
                    textBottom: startBottom,
                  }
                : prevHandles.start || initialHandlesRef.current.start,
              end: null, // 隐藏end句柄
            };
          }

          // end在视口内，正常更新end句柄位置
          // 检查是否在同一行
          const isSameLineNow = Math.abs(startRect.top - endRect.top) < 2;
          // 如果在同一行，end句柄使用start句柄的textBottom，确保y坐标一致
          const endTextBottom =
            isSameLineNow && initialHandlesRef.current?.start?.textBottom
              ? initialHandlesRef.current.start.textBottom
              : endBottom;

          return {
            // 保持start句柄位置不变（使用之前的位置或初始位置），但如果start在视口内则更新
            start: startInViewport
              ? {
                  x: startRect.left,
                  y: startBottom + handleOffsetY,
                  textBottom: startBottom,
                }
              : prevHandles.start || initialHandlesRef.current.start,
            end: {
              x: endRect.right,
              y: endTextBottom + handleOffsetY,
              textBottom: endTextBottom,
            },
          };
        }

        // 如果没有拖拽，更新两个句柄
        // 如果句柄不在视口内，设置为null（隐藏句柄）
        return {
          start: startInViewport
            ? {
                x: startRect.left,
                y: startBottom + handleOffsetY,
                textBottom: startBottom,
              }
            : null,
          end: endInViewport
            ? {
                x: endRect.right,
                y: endBottom + handleOffsetY,
                textBottom: endBottom,
              }
            : null,
        };
      });
    } catch (e) {
      console.error("Error calculating handle positions:", e);
      setHandles({ start: null, end: null });
    }
  }, [selection, currentDragHandle]);

  // 处理拖拽开始，记录正在拖拽的句柄
  const handleDragStartInternal = useCallback(
    (handle: "start" | "end") => {
      draggingHandleRef.current = handle;
      // 如果没有初始位置，保存当前句柄位置作为初始位置
      if (!initialHandlesRef.current && handles.start && handles.end) {
        initialHandlesRef.current = {
          start: { ...handles.start },
          end: { ...handles.end },
        };
      }
      onDragStart(handle);
    },
    [handles, onDragStart],
  );

  // 监听拖拽结束，重置拖拽状态
  useEffect(() => {
    const handleDragEnd = () => {
      // 只有在正在拖拽时才重置
      if (draggingHandleRef.current) {
        draggingHandleRef.current = null;
        // 拖拽结束后，重置初始位置，下次更新时重新计算
        initialHandlesRef.current = null;
      }
    };

    document.addEventListener("mouseup", handleDragEnd);
    document.addEventListener("touchend", handleDragEnd);

    return () => {
      document.removeEventListener("mouseup", handleDragEnd);
      document.removeEventListener("touchend", handleDragEnd);
    };
  }, []);

  if (!selection) return null;

  const handleAnalyze = () => {
    onAnalyze(selection.text);
  };

  const handleCopy = () => {
    onCopy(selection.text);
  };

  return (
    <>
      {/* 自定义高亮 overlay */}
      {selection?.highlightRects && selection.highlightRects.length > 0 && (
        <div
          className="fixed inset-0 z-40 pointer-events-none"
          style={{ top: 0, left: 0, right: 0, bottom: 0 }}
        >
          {selection.highlightRects.map((rect, index) => (
            <div
              key={index}
              className="absolute rounded"
              style={{
                left: `${rect.left}px`,
                top: `${rect.top}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
                background: "rgba(59, 130, 246, 0.22)", // blue-500 with opacity
                pointerEvents: "none",
              }}
            />
          ))}
        </div>
      )}

      {/* 选择句柄 */}
      {handles.start && (
        <div
          className="fixed z-50 cursor-grab active:cursor-grabbing pointer-events-auto w-20 h-20"
          style={{
            left: `${handles.start.x}px`, // 8px 是句柄宽度的一半，让句柄中心对齐文本起始位置
            top: `${handles.start.y - (fromType === "marketing-opportunity" ? 26 : 36)}px`, // 加的数字是一行文字的大概高度加点padding让左边句柄在文字上方
            transform: "translate(-50%, -50%)",
          }}
          onMouseDown={(e) => {
            if (e.cancelable) {
              e.preventDefault();
            }
            e.stopPropagation();
            handleDragStartInternal("start");
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
            handleDragStartInternal("start");
          }}
        >
          {/* 句柄圆圈 - 使用absolute定位，确保位置精确 */}
          <div
            className="absolute bottom-0 left-1/2 w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center"
            style={{
              bottom: "50%",
              left: "calc(50% - 8px)",
            }}
          ></div>
          {/* 连接线 - 从文本底部到句柄 */}
          <div
            className="absolute left-1/2  bg-blue-500"
            style={{
              width: "2px",
              height: `${handles.start.y - handles.start.textBottom + 14}px`,
              top: `50%`,
              left: `calc(50% - 3px)`,
            }}
          />
        </div>
      )}
      {handles.end && (
        <div
          className="fixed z-50 cursor-grab active:cursor-grabbing pointer-events-auto w-20 h-20"
          style={{
            left: `${handles.end.x}px`, // 8px 是句柄宽度的一半，让句柄中心对齐文本结束位置
            top: `${handles.end.y - (fromType === "marketing-opportunity" ? 6 : 18)}px`, // 加的数字是一行文字的大概高度加点padding让右边句柄在文字上方
            transform: "translate(-50%, -50%)",
          }}
          onMouseDown={(e) => {
            if (e.cancelable) {
              e.preventDefault();
            }
            e.stopPropagation();
            handleDragStartInternal("end");
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
            handleDragStartInternal("end");
          }}
        >
          {/* 连接线 - 从文本底部到句柄 */}
          <div
            className="absolute -translate-x-1/2 bg-blue-500"
            style={{
              width: "2px",
              height: `${handles.end.y - handles.end.textBottom + 14}px`,
              bottom: `50%`,
              left: `calc(50% + 2px)`,
            }}
          />
          {/* 句柄圆圈 - 使用absolute定位，确保位置精确 */}
          <div
            className="absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center"
            style={{
              bottom: "calc(50% - 12px)",
              left: "calc(50% + 2px)",
            }}
          ></div>
        </div>
      )}

      {/* 菜单 */}
      <ConsultContextMenu
        open={!!selection}
        position={selection.position}
        onClose={onClose}
        onAnalyze={handleAnalyze}
        onCopy={handleCopy}
        showAnalyze={true}
        showCopy={true}
      />
    </>
  );
}
