// src/hooks/useMiniProgramHistory.ts
import { useEffect } from 'react';
import { isInMiniProgram } from '../utils/wechat';

/**
 * 监听小程序导航栏历史记录按钮点击
 * @param onOpen 打开历史记录的回调
 */
export function useMiniProgramHistory(onOpen: () => void) {
  useEffect(() => {
    // 只在小程序环境中监听
    if (!isInMiniProgram()) {
      return;
    }

    // 监听 hash 变化
    const handleHashChange = () => {
      if (window.location.hash === '#openHistory') {
        onOpen();
        // 通知小程序已打开（可选，用于清除 hash）
        if (window.wx && window.wx.miniProgram) {
          window.wx.miniProgram.postMessage({
            data: {
              type: 'historyOpened',
            },
          });
        }
        // 清除 hash（避免重复触发）
        window.history.replaceState(null, '', window.location.pathname);
      }
    };

    // 初始检查
    if (window.location.hash === '#openHistory') {
      handleHashChange();
    }

    // 监听 hash 变化
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [onOpen]);
}