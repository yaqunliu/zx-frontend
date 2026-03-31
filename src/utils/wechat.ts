export function isInWechatBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent.toLowerCase();
  return ua.indexOf("micromessenger") !== -1;
}

export function isInMiniProgram(): boolean {
  if (typeof window === "undefined") return false;
  if (window.wx && window.wx.miniProgram) {
    try {
      window.wx.miniProgram.getEnv((res: { miniprogram: boolean }) => {
        console.log("[isInMiniProgram] getEnv 结果:", res);
      });
    } catch (e) {
      console.log("[isInMiniProgram] getEnv 调用失败:", e);
    }
    return true;
  }

  return false;
}

export function isInWechatEnv(): boolean {
  return isInWechatBrowser() || isInMiniProgram();
}

export function getMiniProgram(): typeof window.wx.miniProgram | null {
  if (typeof window === "undefined") return null;
  if (window.wx && window.wx.miniProgram) {
    return window.wx.miniProgram;
  }
  return null;
}

export function postMessageToMiniProgram(data: any): void {
  const miniProgram = getMiniProgram();
  if (miniProgram) {
    miniProgram.postMessage({ data });
  }
}
