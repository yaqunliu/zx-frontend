import { useCallback, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import { isPc } from "../utils/enum";
import { isInWechatBrowser } from "../utils/wechat";
import { uploadReportPdf, getReportDownloadStatus } from "../api/report";

interface UsePdfDownloadOptions {
  getElement: () => HTMLElement | null;
  buildFileName: () => string;
  onBeforeCapture?: (element: HTMLElement) => void | Promise<void>;
  onAfterCapture?: (element: HTMLElement) => void | Promise<void>;
  uploadPdf?: (pdfBlob: Blob, fileName: string) => Promise<string>;
}

export function usePdfDownload({
  getElement,
  buildFileName,
  onBeforeCapture,
  onAfterCapture,
  uploadPdf,
}: UsePdfDownloadOptions) {
  const pollingTimerRef = useRef<number | null>(null);

  // 清理轮询定时器
  const clearPollingTimer = () => {
    if (pollingTimerRef.current !== null) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
  };

  // 轮询任务状态
  const pollTaskStatus = async (
    taskId: string,
    fileName: string,
    loadingText: HTMLElement,
  ): Promise<void> => {
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          const statusResponse = await getReportDownloadStatus(taskId);
          const status = statusResponse?.status;

          if (status === "success") {
            // 成功，获取 download_url
            const downloadUrl = statusResponse?.download_url;
            if (!downloadUrl) {
              clearPollingTimer();
              reject(new Error("未获取到下载地址"));
              return;
            }

            clearPollingTimer();

            // 跳转到小程序下载页面
            (window.wx as any).miniProgram.navigateTo({
              url: `/pages/download/index?pdfUrl=${encodeURIComponent(downloadUrl)}&fileName=${encodeURIComponent(fileName)}#wechat_redirect`,
              success: () => {
                resolve();
              },
              fail: (err: any) => {
                reject(new Error(`跳转失败: ${err.errMsg || "未知错误"}`));
              },
            });
            return;
          }
          if (status === "failed") {
            // 失败
            clearPollingTimer();
            reject(new Error(statusResponse?.message || "上传任务失败"));
            return;
          }
          // 更新加载提示
          loadingText.textContent =
            "正在进行PDF下载，请稍候，预计耗时约20秒至1分钟…";
          // 1秒后继续轮询
          pollingTimerRef.current = window.setTimeout(poll, 1000);
        } catch (error: any) {
          clearPollingTimer();
          reject(error);
        }
      };

      // 立即开始第一次轮询
      poll();
    });
  };

  const handleDownload = useCallback(async () => {
    const element = getElement();
    if (!element) {
      alert("无法找到要导出的内容");
      return;
    }

    // 创建蒙层
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 9999;";
    document.body.appendChild(overlay);

    // 创建文字浮层
    const loadingText = document.createElement("div");
    loadingText.textContent = "正在生成PDF，请稍候...";
    loadingText.style.cssText =
      "position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 20px; border-radius: 8px; z-index: 10000;";
    document.body.appendChild(loadingText);

    const pcWidth = 1200;
    const originalMaxWidth = element.style.maxWidth;
    const originalWidth = element.style.width;
    const originalOverflow = element.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;

    try {
      if (!isPc) {
        element.style.maxWidth = `${pcWidth}px`;
        element.style.width = `${pcWidth}px`;
        element.style.overflow = "visible";
        // 临时隐藏body滚动，避免影响布局
        document.body.style.overflow = "hidden";

        // 等待布局重新渲染
        await new Promise((resolve) => setTimeout(resolve, 200));
      }

      if (onBeforeCapture) {
        await onBeforeCapture(element);
      }

      // 等待状态更新
      await new Promise((resolve) => setTimeout(resolve, 100));

      // 使用 html2canvas 将内容转换为 canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      // 计算 PDF 尺寸
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const pdfWidth = 210; // A4 宽度（mm）
      const pdfHeight = (imgHeight * pdfWidth) / imgWidth; // 按比例计算高度

      const pdf = new jsPDF({
        orientation: "p",
        unit: "mm",
        format: [pdfWidth, pdfHeight], // 自定义宽度和高度
        compress: true,
      });

      // 直接将整张图片添加到 PDF，不分页
      const imgData = canvas.toDataURL("image/jpeg", 1.0);
      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);

      const fileName = buildFileName();

      // 如果在小程序环境中，需要先上传PDF获取URL，然后跳转
      if (isInWechatBrowser()) {
        // 将PDF转换为blob
        const pdfBlob = pdf.output("blob");

        // 检查文件大小（限制50MB）
        const fileSizeMB = pdfBlob.size / (1024 * 1024);
        if (fileSizeMB > 50) {
          toast.error(
            `PDF文件过大（${fileSizeMB.toFixed(2)}MB），请减少内容后重试`,
          );
          return;
        }
        // 上传PDF到服务器（异步，返回 task_id）
        try {
          // 更新加载提示
          loadingText.textContent =
            "正在进行PDF下载，请稍候，预计耗时约20秒至1分钟…";

          const formData = new FormData();
          formData.append("file", pdfBlob, fileName);
          const uploadResponse = await uploadReportPdf(formData);

          // 获取 task_id
          const taskId = uploadResponse?.task_id;
          if (!taskId) {
            throw new Error("未获取到任务ID");
          }

          // 开始轮询任务状态
          await pollTaskStatus(taskId, fileName, loadingText);
        } catch (error: any) {
          console.error("上传或轮询失败:", error);
          const errorMsg = error?.message || "上传PDF失败，请稍后重试";
          toast.error(errorMsg);
        } finally {
          clearPollingTimer();
          // 错误时也需要清理 UI 和恢复布局
          element.style.maxWidth = originalMaxWidth;
          element.style.width = originalWidth;
          element.style.overflow = originalOverflow;
          document.body.style.overflow = originalBodyOverflow;

          if (onAfterCapture) {
            try {
              await onAfterCapture(element);
            } catch (e) {
              console.error("恢复导出前的状态失败", e);
            }
          }

          if (document.body.contains(loadingText)) {
            document.body.removeChild(loadingText);
          }
          if (document.body.contains(overlay)) {
            document.body.removeChild(overlay);
          }
        }
      } else {
        // 普通浏览器环境，直接下载
        pdf.save(fileName);
      }
    } catch (error) {
      clearPollingTimer();
      console.error("生成PDF失败", error);
      toast.error("生成PDF失败，请稍后重试");
    } finally {
      if (!isPc) {
        element.style.maxWidth = originalMaxWidth;
        element.style.width = originalWidth;
        element.style.overflow = originalOverflow;
        document.body.style.overflow = originalBodyOverflow;
      }

      if (onAfterCapture) {
        try {
          await onAfterCapture(element);
        } catch (e) {
          console.error("恢复导出前的状态失败", e);
        }
      }

      if (document.body.contains(loadingText)) {
        document.body.removeChild(loadingText);
      }
      if (document.body.contains(overlay)) {
        document.body.removeChild(overlay);
      }
    }
  }, [getElement, buildFileName, onBeforeCapture, onAfterCapture, uploadPdf]);

  return handleDownload;
}
