import { useEffect, useRef } from 'react';

const PAGE_TITLES: Record<string, string> = {
  login: '智能研报助手',
  report: '智能研报',
  marketing: '营销机会',
  chat: '金融问答',
  default: '金融研报助手',
};

export function usePageTitle(pageKey: string) {
  const titleRef = useRef<string>('');
  const sendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const title = PAGE_TITLES[pageKey] || PAGE_TITLES.default;
    document.title = title;
    titleRef.current = title;
    
    const sendTitleToMiniProgram = () => {
      if (window.wx && window.wx.miniProgram && titleRef.current) {
        console.log('发送标题到小程序:', titleRef.current);
        window.wx.miniProgram.postMessage({
          data: {
            type: 'updateTitle',
            title: titleRef.current,
          },
        });
      }
    };
    
    // 立即发送
    sendTitleToMiniProgram();
    
    // 延迟再发送一次（确保消息被接收）
    if (sendTimerRef.current) {
      clearTimeout(sendTimerRef.current);
    }
    sendTimerRef.current = setTimeout(() => {
      sendTitleToMiniProgram();
    }, 500);
    
    // 监听页面可见性变化
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // 页面变为可见时发送
        setTimeout(sendTitleToMiniProgram, 300);
      } else {
        // 页面隐藏时也发送（postMessage 在页面隐藏时更容易触发）
        sendTitleToMiniProgram();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      if (sendTimerRef.current) {
        clearTimeout(sendTimerRef.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pageKey]);
}