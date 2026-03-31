import { useState, useEffect } from "react";
import { Smartphone } from "lucide-react";
import { ApiError, login, sendCode } from "../../api";
import { isPhoneNumberValid } from "../../utils/util";
import { storage } from "../../utils/storage";
import { isPc } from "../../utils/enum";
import { cn } from "../../components/ui/utils";
import { toast } from "sonner";
import { isInMiniProgram } from "../../utils/util";
interface LoginProps {
  onComplete: (phone: string) => void;
  onNavigate: (page: string) => void;
}

export function Login({ onComplete, onNavigate }: LoginProps) {
  const [loginMethod, setLoginMethod] = useState<"wechat" | "code">("wechat");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isWechatAuthLoading, setIsWechatAuthLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const isWechat = isInMiniProgram();

  useEffect(() => {
    // 倒计时逻辑
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // H5 内不再直接发起微信手机号授权登录：
  // - 在小程序环境下，登录已经在原生页完成，并通过 token 进入 H5
  // - 这里保留一个兜底入口，主要用于非小程序环境的提示
  const handleWechatAuthorize = () => {
    if (isWechatAuthLoading || isLoading) return;
    alert("请在微信小程序内使用手机号一键授权登录");
  };

  // 发送验证码
  const handleSendCode = async () => {
    if (isLoading || isWechatAuthLoading) return;
    if (!phone) {
      toast.error("请输入手机号");
      return;
    }
    if (!isPhoneNumberValid(phone)) {
      toast.error("请输入正确的手机号");
      return;
    }

    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      toast.error("请输入正确的手机号");
      return;
    }

    try {
      await sendCode(phone);
      setCountdown(60);
      toast.success("验证码已发送，请注意查收");
    } catch (error) {
      console.error(error);
      toast.error("发送验证码失败，请稍后重试");
    }
  };

  // 验证码登录
  const handleCodeLogin = async () => {
    if (isLoading || isWechatAuthLoading) return;
    if (!agreed) {
      toast.error("请先阅读并同意服务协议和隐私政策");
      return;
    }
    if (!phone) {
      toast.error("请输入手机号");
      return;
    }

    if (!isPhoneNumberValid(phone)) {
      toast.error("请输入正确的手机号");
      return;
    }

    if (!code) {
      toast.error("请输入验证码");
      return;
    }

    try {
      const response = await login(phone, code);
      const { token, user } = response?.data || {};
      if (token) {
        storage.setToken(token);
      }
      if (user) {
        storage.setUserInfo(user);
      }
      setIsLoading(true);
      setTimeout(() => {
        const maskedPhone = phone.slice(0, 3) + "****" + phone.slice(7);
        onComplete(maskedPhone);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error(error);
      const errorMessage =
        error instanceof ApiError ? error.message : "登录失败，请稍后重试";
      toast.error(errorMessage);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center w-full bg-gradient-to-b from-[var(--background-gradient-start)] to-[var(--background-gradient-end)] h-full",
        isPc ? "justify-center gap-[30px]" : "justify-between",
      )}
    >
      {/* 顶部Logo和标题 */}
      <div
        className={cn(
          "flex flex-col items-center justify-center",
          isPc ? "" : "flex-1",
        )}
      >
        <div className="w-24 h-24 bg-white rounded-3xl mb-6 flex items-center justify-center shadow-lg">
          <Smartphone className="w-12 h-12 text-[var(--primary-blue)]" />
        </div>
        <h1 className="text-white mb-2">金融研报助手</h1>
        <p className="text-blue-100 text-center">
          智能研报生成 · 营销机会分析 · AI问答
        </p>
      </div>

      {/* 底部登录卡片 */}
      <div className="w-full max-w-md">
        <div
          className={cn(
            "bg-white/95 backdrop-blur rounded-2xl p-8 shadow-xl",
            isPc ? "" : "rounded-br-none rounded-bl-none",
          )}
        >
          <div className="space-y-4">
            {/* 手机号输入 */}
            <div>
              <label className="block text-slate-700 mb-2 text-sm">
                手机号
              </label>
              <input
                type="tel"
                maxLength={11}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="请输入手机号"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* 验证码输入 */}
            <div>
              <label className="block text-slate-700 mb-2 text-sm">
                验证码
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="请输入验证码"
                  className="flex-1 min-w-0 px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={handleSendCode}
                  disabled={countdown > 0 || isLoading || isWechatAuthLoading}
                  className="flex-shrink-0 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-sm min-w-[90px]"
                >
                  {countdown > 0 ? `${countdown}s` : "获取验证码"}
                </button>
              </div>
            </div>

            {/* 登录按钮 */}
            <button
              onClick={handleCodeLogin}
              disabled={isLoading || isWechatAuthLoading || !agreed}
              className="w-full bg-[var(--primary-blue)] text-white py-4 px-6 rounded-xl hover:bg-[var(--primary-blue-dark)] transition-colors shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "登录中..." : "登录"}
            </button>
          </div>
          {/* )} */}
          <label className="flex items-start gap-2 mt-6 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[var(--primary-blue)] focus:ring-[var(--primary-blue)] cursor-pointer flex-shrink-0"
            />
            <span className="text-slate-400 text-sm leading-snug">
              我已阅读并同意{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("service-agreement");
                }}
                className="text-[var(--primary-blue)] hover:underline"
              >
                服务协议
              </button>
              {" "}和{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("privacy-policy");
                }}
                className="text-[var(--primary-blue)] hover:underline"
              >
                隐私政策
              </button>
            </span>
          </label>
        </div>
      </div>
      {isPc && (
        <a
          href="https://beian.mps.gov.cn/#/query/websearch?code=31010102008594"
          rel="noreferrer"
          target="_blank"
          style={{
            color: "#fff",
            fontSize: "12px",
            textDecoration: "underline",
            marginTop: "10px",
          }}
        >
          沪公网安备31010102008594号
        </a>
      )}
    </div>
  );
}
