import { useState, useRef, useEffect, useCallback, RefObject } from "react";
import "rangy/lib/rangy-textrange";

interface TextSelection {
  text: string;
  range: Range | null;
  position: { x: number; y: number };
  highlightRects?: DOMRect[]; // 用于自定义高亮的矩形区域
}

interface UseTextSelectionOptions {
  onAnalyze?: (text: string) => void;
  onCopy?: (text: string) => void;
  enabled?: boolean;
  scrollContainerRef?: RefObject<HTMLElement>;
}

export function useTextSelection(options: UseTextSelectionOptions = {}) {
  const { onAnalyze, onCopy, enabled = true, scrollContainerRef } = options;
  const [selection, setSelection] = useState<TextSelection | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [currentDragHandle, setCurrentDragHandle] = useState<
    "start" | "end" | null
  >(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const selectionRangeRef = useRef<Range | null>(null);
  const isDraggingRef = useRef(false);
  const dragHandleRef = useRef<"start" | "end" | null>(null);
  const moveDistanceRef = useRef(0);
  const touchMoveHandlerRef = useRef<((e: TouchEvent) => void) | null>(null);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      if (touchMoveHandlerRef.current) {
        document.removeEventListener("touchmove", touchMoveHandlerRef.current);
      }
    };
  }, []);

  // 查找指定位置最近的文本节点（辅助函数）
  const findTextNodeAtPoint = (
    container: Node,
    offset: number,
  ): { node: Node; offset: number } | null => {
    if (container.nodeType === Node.TEXT_NODE) {
      return { node: container, offset };
    }

    if (container.nodeType === Node.ELEMENT_NODE) {
      const element = container as Element;
      const children = Array.from(element.childNodes);

      if (offset >= children.length) {
        // 超出范围，尝试最后一个子节点
        if (children.length > 0) {
          const lastChild = children[children.length - 1];
          if (lastChild.nodeType === Node.TEXT_NODE) {
            return {
              node: lastChild,
              offset: lastChild.textContent?.length || 0,
            };
          }
          return findTextNodeAtPoint(lastChild, 0);
        }
        return null;
      }

      const targetChild = children[offset];
      if (targetChild) {
        if (targetChild.nodeType === Node.TEXT_NODE) {
          return { node: targetChild, offset: 0 };
        }
        return findTextNodeAtPoint(targetChild, 0);
      }
    }

    return null;
  };

  // 降级方案：通过 elementFromPoint 和文本节点遍历创建 range
  // 当 caretRangeFromPoint 返回 null 时使用此方法
  const createRangeFromPointFallback = (x: number, y: number): Range | null => {
    // 1. 找到触摸点下的元素
    const element = document.elementFromPoint(x, y);
    if (!element) {
      console.warn("elementFromPoint returned null");
      return null;
    }

    // 2. 收集元素内所有非空文本节点
    const textNodes: Text[] = [];
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      null,
    );

    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) {
        const textNode = node as Text;
        const text = textNode.textContent || "";
        // 只收集有实际内容的文本节点（至少有一个非空白字符）
        if (text.trim().length > 0) {
          textNodes.push(textNode);
        }
      }
    }

    if (textNodes.length === 0) {
      console.warn("No text nodes found in element");
      return null;
    }

    console.log(`Found ${textNodes.length} text nodes`);

    // 3. 找到最接近触摸点的文本节点
    let closestNode: Text | null = null;
    let closestOffset = 0;
    let minDistance = Infinity;

    for (const textNode of textNodes) {
      const text = textNode.textContent || "";
      if (!text) continue;

      // 使用二分查找优化：先找到大概位置，再精确查找
      // 先检查整个文本节点的位置
      const nodeRange = document.createRange();
      nodeRange.selectNodeContents(textNode);
      const nodeRect = nodeRange.getBoundingClientRect();

      // 如果触摸点不在这个文本节点的范围内，跳过（除非没有其他节点）
      if (
        x < nodeRect.left - 50 ||
        x > nodeRect.right + 50 ||
        y < nodeRect.top - 50 ||
        y > nodeRect.bottom + 50
      ) {
        // 如果已经有更近的节点，跳过这个
        if (closestNode) continue;
      }

      // 遍历文本节点中的每个字符位置，找到最接近的
      // 为了性能，我们可以采样而不是遍历每个字符
      const step = Math.max(1, Math.floor(text.length / 50)); // 最多检查50个位置

      for (let i = 0; i <= text.length; i += step) {
        const offset = Math.min(i, text.length);
        const tempRange = document.createRange();
        try {
          tempRange.setStart(textNode, offset);
          tempRange.setEnd(textNode, offset);
          const rect = tempRange.getBoundingClientRect();

          if (rect.width === 0 && rect.height === 0) continue;

          // 计算触摸点到字符位置的距离（优先考虑垂直距离）
          const charX = rect.left + rect.width / 2;
          const charY = rect.top + rect.height / 2;
          const dx = x - charX;
          const dy = y - charY;
          // 垂直距离权重更高，因为文本选择主要关注行
          const distance = Math.sqrt(dx * dx + dy * dy * 2);

          if (distance < minDistance) {
            minDistance = distance;
            closestNode = textNode;
            closestOffset = offset;
          }
        } catch (e) {
          continue;
        }
      }

      // 在找到的粗略位置附近进行精确查找
      if (closestNode === textNode) {
        const startOffset = Math.max(0, closestOffset - step);
        const endOffset = Math.min(text.length, closestOffset + step);

        for (let i = startOffset; i <= endOffset; i++) {
          const tempRange = document.createRange();
          try {
            tempRange.setStart(textNode, i);
            tempRange.setEnd(textNode, i);
            const rect = tempRange.getBoundingClientRect();

            if (rect.width === 0 && rect.height === 0) continue;

            const charX = rect.left + rect.width / 2;
            const charY = rect.top + rect.height / 2;
            const dx = x - charX;
            const dy = y - charY;
            const distance = Math.sqrt(dx * dx + dy * dy * 2);

            if (distance < minDistance) {
              minDistance = distance;
              closestOffset = i;
            }
          } catch (e) {
            continue;
          }
        }
      }
    }

    if (!closestNode) {
      console.warn("Could not find closest text node");
      return null;
    }

    console.log("Found closest text node:", {
      text: closestNode.textContent?.substring(0, 50),
      offset: closestOffset,
      distance: minDistance,
    });

    // 4. 创建 range
    const range = document.createRange();
    range.setStart(closestNode, closestOffset);
    range.setEnd(closestNode, closestOffset);

    return range;
  };

  // 扩展 range 到一个单词（辅助函数）
  const expandToWord = (range: Range): Range | null => {
    const node = range.startContainer;
    if (!node || node.nodeType !== Node.TEXT_NODE) {
      console.warn("expandToWord: node is not a text node", node);
      return null;
    }

    const text = node.textContent || "";
    if (!text || text.length === 0) {
      console.warn("expandToWord: text is empty");
      return null;
    }

    let i = range.startOffset;
    // 确保 offset 在有效范围内
    if (i < 0 || i > text.length) {
      console.warn("expandToWord: offset out of range", {
        offset: i,
        textLength: text.length,
      });
      i = Math.max(0, Math.min(i, text.length));
    }

    let l = i;
    let r = i;

    // 单词边界：空格、标点、换行等
    const isWordBoundary = (ch: string) =>
      /[\s\n\r\t\u2000-\u206F\u2E00-\u2E7F\u3000-\u303F\uFF00-\uFFEF]/.test(ch);

    // 向左扩展
    while (l > 0 && !isWordBoundary(text[l - 1])) l--;
    // 向右扩展
    while (r < text.length && !isWordBoundary(text[r])) r++;

    // 如果扩展后没有文本，返回 null
    if (l >= r) {
      console.warn("expandToWord: no word found", { l, r, i });
      return null;
    }

    const newRange = document.createRange();
    newRange.setStart(node, l);
    newRange.setEnd(node, r);
    return newRange;
  };

  // 清除选择
  const clearSelection = useCallback(() => {
    setSelection(null);
    setIsSelecting(false);
    startPosRef.current = null;
    selectionRangeRef.current = null;
    isDraggingRef.current = false;
    dragHandleRef.current = null;
    setCurrentDragHandle(null);
    moveDistanceRef.current = 0;
  }, []);

  // 复制文本
  const handleCopy = useCallback(async () => {
    if (!selection) return;

    try {
      await navigator.clipboard.writeText(selection.text);
      if (onCopy) {
        onCopy(selection.text);
      }
      clearSelection();
    } catch (err) {
      console.error("Failed to copy text:", err);
      // 降级方案：使用传统方法
      const textArea = document.createElement("textarea");
      textArea.value = selection.text;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        if (onCopy) {
          onCopy(selection.text);
        }
        clearSelection();
      } catch (e) {
        console.error("Fallback copy failed:", e);
      }
      document.body.removeChild(textArea);
    }
  }, [selection, onCopy, clearSelection]);

  // 分析文本
  const handleAnalyze = useCallback(() => {
    if (!selection) return;
    if (onAnalyze) {
      onAnalyze(selection.text);
    }
    clearSelection();
  }, [selection, onAnalyze, clearSelection]);

  // 处理长按开始
  const handleLongPressStart = useCallback(
    (event: React.TouchEvent | React.MouseEvent, element: HTMLElement) => {
      if (!enabled) return;

      containerRef.current = element;
      moveDistanceRef.current = 0; // 重置移动距离

      // 立即阻止默认行为，不能等到 setTimeout
      if (event.cancelable) {
        event.preventDefault();
        event.stopPropagation();
      }

      const clientX =
        "touches" in event ? event.touches[0].clientX : event.clientX;
      const clientY =
        "touches" in event ? event.touches[0].clientY : event.clientY;

      startPosRef.current = { x: clientX, y: clientY };

      // 添加 touchmove 监听来检测手指移动
      const handleTouchMove = (e: TouchEvent) => {
        if (!startPosRef.current) return;

        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const distance = Math.sqrt(
          Math.pow(currentX - startPosRef.current.x, 2) +
            Math.pow(currentY - startPosRef.current.y, 2),
        );

        moveDistanceRef.current = distance;

        // 如果移动超过 10px，取消长按
        if (distance > 10) {
          console.log("enter touch move distance > 10");
          if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
          // 移除监听器
          document.removeEventListener("touchmove", handleTouchMove);
          touchMoveHandlerRef.current = null;
        }
      };

      touchMoveHandlerRef.current = handleTouchMove;
      document.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });

      longPressTimerRef.current = setTimeout(() => {
        // 检查移动距离，如果移动太多就不触发选择
        if (moveDistanceRef.current > 10) {
          document.removeEventListener("touchmove", handleTouchMove);
          touchMoveHandlerRef.current = null;
          return;
        }

        setIsSelecting(true);

        // 先清一次，避免系统同时产生 selection
        const nativeSel = window.getSelection();
        if (nativeSel) {
          nativeSel.removeAllRanges();
        }

        // 使用原生 API 创建 Range（不添加到 selection，只保存）
        try {
          let range: Range | null = null;
          range = createRangeFromPointFallback(clientX, clientY);
          // 验证 range 是否有效
          if (!range) {
            console.warn(
              "Failed to create range from point (all methods failed):",
            );
            return;
          }

          // 扩展选择到一个单词（类似 demo 的 expandToSentence）
          const expandedRange = expandToWord(range) || range;
          if (!expandedRange) {
            console.warn("Failed to expand range to word");
            return;
          }

          selectionRangeRef.current = expandedRange.cloneRange();

          // 创建选择信息并更新状态（触发自定义高亮）
          const text = expandedRange.toString().trim();
          if (text) {
            const rects = Array.from(
              expandedRange.getClientRects(),
            ) as DOMRect[];
            const filteredRects = rects.filter(
              (rect) => rect.width >= 1 && rect.height >= 1,
            );
            const mainRect = expandedRange.getBoundingClientRect();
            const position = {
              x: mainRect.left + mainRect.width / 2,
              y: mainRect.top,
            };

            setSelection({
              text,
              range: expandedRange.cloneRange(),
              position,
              highlightRects: filteredRects,
            });
          }
        } catch (e) {
          console.warn("Failed to create range:", e);
        }

        // 移除 touchmove 监听器
        document.removeEventListener("touchmove", handleTouchMove);
        touchMoveHandlerRef.current = null;
      }, 500);
    },
    [enabled],
  );

  // 处理长按结束
  const handleLongPressEnd = useCallback(
    (event?: React.TouchEvent | React.MouseEvent) => {
      // 移除 touchmove 监听器
      if (touchMoveHandlerRef.current) {
        document.removeEventListener("touchmove", touchMoveHandlerRef.current);
        touchMoveHandlerRef.current = null;
      }

      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }

      if (!isSelecting) {
        return;
      }

      // 延迟检查，确保选择已经完成
      setTimeout(() => {
        // 如果有保存的 range，使用它
        if (selectionRangeRef.current) {
          const range = selectionRangeRef.current;
          const text = range.toString().trim();
          if (text) {
            const rects = Array.from(range.getClientRects()) as DOMRect[];
            const filteredRects = rects.filter(
              (rect) => rect.width >= 1 && rect.height >= 1,
            );
            const mainRect = range.getBoundingClientRect();
            const position = {
              x: mainRect.left + mainRect.width / 2,
              y: mainRect.top,
            };

            setSelection({
              text,
              range: range.cloneRange(),
              position,
              highlightRects: filteredRects,
            });
          } else {
            setIsSelecting(false);
          }
        } else {
          // 如果没有选择文本，清除选择状态
          setIsSelecting(false);
        }
      }, 100);
    },
    [isSelecting],
  );

  // 处理鼠标/触摸移动（用于拖拽句柄）
  useEffect(() => {
    // 只要有选择就注册拖拽事件
    if (!selection && !selectionRangeRef.current) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingRef.current || !dragHandleRef.current) return;

      // 对于 touchmove，已经在 addEventListener 中设置了 { passive: false }
      // 对于 mousemove，可以安全调用 preventDefault
      if (e.type === "touchmove" || e.cancelable) {
        e.preventDefault();
      }
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      // 检测是否需要滚动：当拖动句柄时，如果鼠标/触摸位置接近页面底部或顶部，触发滚动
      let didScroll = false;
      if (scrollContainerRef?.current) {
        const scrollContainer = scrollContainerRef.current;
        const containerRect = scrollContainer.getBoundingClientRect();
        const scrollThreshold = 50; // 距离边界50px时开始滚动
        const scrollSpeed = 5; // 每次滚动的像素数

        // 检测是否接近底部
        const distanceFromBottom = containerRect.bottom - clientY;
        if (distanceFromBottom < scrollThreshold && distanceFromBottom > 0) {
          // 向下滚动
          const currentScrollTop = scrollContainer.scrollTop;
          const maxScrollTop =
            scrollContainer.scrollHeight - scrollContainer.clientHeight;
          if (currentScrollTop < maxScrollTop) {
            scrollContainer.scrollTop = Math.min(
              currentScrollTop + scrollSpeed,
              maxScrollTop,
            );
            didScroll = true;
          }
        }

        // 检测是否接近顶部
        const distanceFromTop = clientY - containerRect.top;
        if (distanceFromTop < scrollThreshold && distanceFromTop > 0) {
          // 向上滚动
          const currentScrollTop = scrollContainer.scrollTop;
          if (currentScrollTop > 0) {
            scrollContainer.scrollTop = Math.max(
              currentScrollTop - scrollSpeed,
              0,
            );
            didScroll = true;
          }
        }
      }

      // 如果发生了滚动，使用 requestAnimationFrame 确保在滚动完成后再更新位置
      // 这样可以避免使用滚动前的坐标导致位置不准确
      if (didScroll) {
        // 保存当前的坐标值，避免事件对象被回收
        const savedClientX = clientX;
        const savedClientY = clientY;
        requestAnimationFrame(() => {
          // 使用滚动后的坐标重新计算位置
          updateSelectionFromPoint(savedClientX, savedClientY);
        });
        return; // 滚动时先返回，等待 requestAnimationFrame 回调
      }

      // 正常情况：直接更新位置
      updateSelectionFromPoint(clientX, clientY);
    };

    // 提取位置更新逻辑到单独函数，方便在滚动后重新调用
    const updateSelectionFromPoint = (x: number, y: number) => {
      // 检查是否还在拖拽状态
      if (!isDraggingRef.current || !dragHandleRef.current) return;
      // 确保有选择范围
      let range = selectionRangeRef.current;
      if (!range && selection?.range) {
        range = selection.range.cloneRange();
        selectionRangeRef.current = range;
      }
      if (!range) return;

      try {
        let newRange: Range | null = null;

        // 临时禁用覆盖层和句柄的 pointer-events，避免检测到它们
        const overlays = document.querySelectorAll(
          '.fixed.inset-0.z-40, [class*="cursor-grab"]',
        );
        const originalPointerEvents: string[] = [];

        overlays.forEach((overlay) => {
          const el = overlay as HTMLElement;
          originalPointerEvents.push(el.style.pointerEvents);
          el.style.pointerEvents = "none";
        });

        try {
          // h5浏览器不给开发使用document.caretRangeFromPoint和document.caretPositionFromPoint，来获取文本
          // 所以使用降级方案，根据像素来尝试找文本
          newRange = createRangeFromPointFallback(x, y);
        } finally {
          // 恢复覆盖层和句柄的 pointer-events
          overlays.forEach((overlay, index) => {
            const el = overlay as HTMLElement;
            el.style.pointerEvents = originalPointerEvents[index] || "";
          });
        }

        if (newRange) {
          // 保存原始范围的边界
          const originalStartContainer = range.startContainer;
          const originalStartOffset = range.startOffset;
          const originalEndContainer = range.endContainer;
          const originalEndOffset = range.endOffset;

          // 创建两个点范围用于比较位置
          const newPoint = document.createRange();
          const comparePoint = document.createRange();

          let shouldSwap = false;

          try {
            if (dragHandleRef.current === "start") {
              // 拖拽开始句柄：比较新位置和原结束位置
              newPoint.setStart(newRange.startContainer, newRange.startOffset);
              newPoint.collapse(true); // 折叠到开始点

              comparePoint.setStart(originalEndContainer, originalEndOffset);
              comparePoint.collapse(true);

              // 如果新开始点在原结束点之后或相同位置，需要交换
              shouldSwap =
                newPoint.compareBoundaryPoints(
                  Range.START_TO_START,
                  comparePoint,
                ) >= 0;
            } else {
              // 拖拽结束句柄：比较新位置和原开始位置
              newPoint.setStart(newRange.endContainer, newRange.endOffset);
              newPoint.collapse(true);

              comparePoint.setStart(
                originalStartContainer,
                originalStartOffset,
              );
              comparePoint.collapse(true);

              // 如果新结束点在原开始点之前或相同位置，需要交换
              shouldSwap =
                newPoint.compareBoundaryPoints(
                  Range.START_TO_START,
                  comparePoint,
                ) <= 0;
            }
          } catch (e) {
            // 如果比较失败，使用简单的同容器检查
            if (dragHandleRef.current === "start") {
              if (newRange.startContainer === originalEndContainer) {
                shouldSwap = newRange.startOffset >= originalEndOffset;
              }
            } else {
              if (newRange.endContainer === originalStartContainer) {
                shouldSwap = newRange.endOffset <= originalStartOffset;
              }
            }
          }

          // 根据是否需要交换来设置新范围
          const clonedRange = range.cloneRange();

          if (shouldSwap) {
            if (dragHandleRef.current === "start") {
              // 开始句柄越过了结束位置：新位置成为结束，原结束成为开始
              clonedRange.setStart(originalEndContainer, originalEndOffset);
              clonedRange.setEnd(newRange.startContainer, newRange.startOffset);
              dragHandleRef.current = "end";
              setCurrentDragHandle("end");
            } else {
              // 结束句柄越过了开始位置：新位置成为开始，原开始成为结束
              clonedRange.setStart(newRange.endContainer, newRange.endOffset);
              clonedRange.setEnd(originalStartContainer, originalStartOffset);
              dragHandleRef.current = "start";
              setCurrentDragHandle("start");
            }
          } else {
            // 正常更新
            if (dragHandleRef.current === "start") {
              clonedRange.setStart(
                newRange.startContainer,
                newRange.startOffset,
              );
            } else {
              clonedRange.setEnd(newRange.endContainer, newRange.endOffset);
            }
          }

          // 更新 range（不添加到 selection，避免浏览器原生高亮）
          selectionRangeRef.current = clonedRange.cloneRange();

          // 更新状态（包含高亮矩形区域）
          const text = clonedRange.toString().trim();
          if (!text) return;

          const rects = Array.from(clonedRange.getClientRects()) as DOMRect[];
          const filteredRects = rects.filter(
            (rect) => rect.width >= 1 && rect.height >= 1,
          );

          const mainRect = clonedRange.getBoundingClientRect();

          // 验证 rect 是否有效
          if (
            mainRect &&
            !isNaN(mainRect.left) &&
            !isNaN(mainRect.top) &&
            mainRect.width >= 0 &&
            mainRect.height >= 0
          ) {
            const posX =
              mainRect.width > 0
                ? mainRect.left + mainRect.width / 2
                : mainRect.left;
            const posY = mainRect.top;

            const updatedSelection = {
              text,
              range: clonedRange.cloneRange(),
              position: {
                x: posX,
                y: posY,
              },
              highlightRects: filteredRects,
            };
            setSelection(updatedSelection);
          }
        }
      } catch (e) {
        console.error("Error updating selection:", e);
      }
    };

    const handleEnd = () => {
      isDraggingRef.current = false;
      dragHandleRef.current = null;
      setCurrentDragHandle(null);
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("touchmove", handleMove, { passive: false });
    document.addEventListener("mouseup", handleEnd);
    document.addEventListener("touchend", handleEnd);

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("touchmove", handleMove);
      document.removeEventListener("mouseup", handleEnd);
      document.removeEventListener("touchend", handleEnd);
    };
  }, [selection, isDraggingRef.current]); // 依赖 selection 和拖拽状态

  // 处理句柄拖拽开始
  const handleDragStart = useCallback(
    (handle: "start" | "end") => {
      isDraggingRef.current = true;
      dragHandleRef.current = handle;
      setCurrentDragHandle(handle);
      // 确保有选择范围
      if (!selectionRangeRef.current && selection?.range) {
        selectionRangeRef.current = selection.range.cloneRange();
      }
      // 确保在选择状态下，这样事件监听器能正常工作
      if (!isSelecting && selectionRangeRef.current) {
        setIsSelecting(true);
      }
    },
    [isSelecting, selection],
  );

  return {
    selection,
    isSelecting,
    handleLongPressStart,
    handleLongPressEnd,
    handleCopy,
    handleAnalyze,
    handleDragStart,
    clearSelection,
    currentDragHandle,
  };
}
