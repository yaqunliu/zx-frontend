// 微信小程序 WebView 类型声明
interface WechatMiniProgram {
  navigateTo: (options: { 
    url: string;
    success?: (res?: any) => void;
    fail?: (err?: any) => void;
    complete?: (res?: any) => void;
  }) => void;
  navigateBack: (options?: { delta?: number }) => void;
  redirectTo: (options: { 
    url: string;
    success?: (res?: any) => void;
    fail?: (err?: any) => void;
    complete?: (res?: any) => void;
  }) => void;
  switchTab: (options: { url: string }) => void;
  reLaunch: (options: { 
    url: string;
    success?: (res?: any) => void;
    fail?: (err?: any) => void;
    complete?: (res?: any) => void;
  }) => void;
  postMessage: (options: { data: any }) => void;
  getEnv: (callback: (res: { miniprogram: boolean }) => void) => void;
}

interface Window {
  wx?: {
    miniProgram: WechatMiniProgram;
  };
}
