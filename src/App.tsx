import { useState, useEffect } from "react";
import { Login } from "./pages/login";
import { MainApp } from "./pages/home";
import { ServiceAgreement } from "./pages/legal/service-agreement";
import { PrivacyPolicy } from "./pages/legal/privacy-policy";
import { storage } from "./utils/storage";
import { Toaster } from "sonner";

type AppState = "login" | "main" | "service-agreement" | "privacy-policy";

export default function App() {
  const [appState, setAppState] = useState<AppState>("login");
  const [userPhone, setUserPhone] = useState("");

  useEffect(() => {
    const token = storage.getToken();
    if (token) {
      setAppState("main");
    } else {
      setAppState("login");
    }
    // 禁用页面滚动（在小程序中由容器控制）
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    // 如果 URL 中带有小程序注入的登录 token，则直接认为已经登录
    try {
      const url = new URL(window.location.href);
      const miniappToken = url.searchParams.get("miniappToken");

      if (miniappToken) {
        console.log("检测到来自小程序的登录 token，直接进入主应用");
        // TODO：如有需要，可在此处调用后端接口校验 token 并获取用户信息
        setAppState("main");
      }
    } catch (e) {
      console.warn("解析 URL 失败:", e);
    }
  }, []);

  const handleLoginComplete = (phone: string) => {
    setUserPhone(phone);
    setAppState("main");
  };

  return (
    <>
      <div className="h-screen w-full overflow-hidden">
        {appState === "login" && (
          <Login
            onComplete={handleLoginComplete}
            onNavigate={(page: string) => setAppState(page as AppState)}
          />
        )}
        {appState === "main" && <MainApp userPhone={userPhone} />}
        {appState === "service-agreement" && (
          <ServiceAgreement onBack={() => setAppState("login")} />
        )}
        {appState === "privacy-policy" && (
          <PrivacyPolicy onBack={() => setAppState("login")} />
        )}
      </div>
      <Toaster
        position="top-center"
        richColors
        closeButton
      />
    </>
  );
}
