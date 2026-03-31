import { useState, useRef, useEffect } from "react";
import { Send, Plus, Sparkles, History, ArrowLeft } from "lucide-react";
import { HistorySidebar } from "../../components/HistorySidebar";
import type { UnifiedHistoryItem } from "../../api/type";
import { sendChartMessage, getChartList, ApiError } from "../../api";
import { Textarea } from "../../components/ui/textarea";
import { cn, isInMiniProgram } from "../../utils/util";
import { isPc } from "../../utils/enum";
import Markdown from "react-markdown";
import type { Message } from "../../api/type";

interface ChatSession {
  id: string;
  title: string;
  timestamp: number;
  messages: Message[];
}

interface FinancialChatProps {
  selectedHistoryItem: UnifiedHistoryItem | null;
  handleClearCurSession?: () => void;
  setShowHistory: (show: boolean) => void;
}

const welcomeMessage: Message = {
  key: "welcome",
  id: "welcome",
  role: "assistant",
  content:
    "您好！我是金融问答助手，专注于回答金融相关问题。您可以向我咨询股票分析、财务指标、投资策略等金融领域的问题。",
  timestamp: Date.now(),
};

const suggestedQuestions = [
  "如何分析一家公司的财务健康状况？",
  "什么是市盈率PE？如何使用？",
  "如何评估股票的投资价值？",
  "ROE和ROA的区别是什么？",
];

export function FinancialChat({
  setShowHistory,
  selectedHistoryItem,
  handleClearCurSession,
}: FinancialChatProps) {
  const [currentSession, setCurrentSession] = useState<ChatSession>({
    id: "",
    title: "新对话",
    timestamp: Date.now(),
    messages: [welcomeMessage],
  });
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [reportId, setReportId] = useState("");
  const isInWechatEnv = isInMiniProgram();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentSession.messages]);

  // 自动调整 textarea 高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputValue]);

  // 监听从其他Tab切换过来时选中的历史记录
  useEffect(() => {
    if (selectedHistoryItem && selectedHistoryItem.type === "qa") {
      // 从 API 加载完整的会话数据
      const loadSessionFromHistory = async () => {
        try {
          const conversationId = selectedHistoryItem.record_id;
          const curReportId = selectedHistoryItem.report_id;
          const question = selectedHistoryItem.question;
          if (curReportId) {
            if (curReportId !== reportId) {
              setCurrentSession({
                id: "",
                title: "新对话",
                timestamp: Date.now(),
                messages: [welcomeMessage],
              });
            }
            question && setInputValue(question);
            setReportId(curReportId);
          } else {
            const response = await getChartList(conversationId);
            const messages = response?.data?.messages || [];

            const sessionMessages: Message[] = [welcomeMessage];
            messages.forEach((msg: any) => {
              const {
                user_question,
                assistant_answer,
                created_at,
                message_id,
              } = msg;
              sessionMessages.push({
                key: `${message_id}-user`,
                id: message_id,
                role: "user",
                content: user_question,
                timestamp: created_at,
              });
              sessionMessages.push({
                key: `${message_id}-assistant`,
                id: message_id,
                role: "assistant",
                content: assistant_answer,
                timestamp: created_at,
              });
            });

            setCurrentSession({
              id: conversationId,
              title: selectedHistoryItem.title,
              timestamp: selectedHistoryItem.created_at,
              messages: sessionMessages,
            });
            setShowHistory(false);
            setIsLoading(false);
          }
        } catch (error) {
          console.error("加载历史会话失败:", error);
        }
      };

      loadSessionFromHistory();
    }
  }, [
    selectedHistoryItem?.record_id,
    selectedHistoryItem?.report_id,
    selectedHistoryItem?.question,
  ]);

  // 轮询获取消息列表
  const pollMessages = async (conversationId: string) => {
    try {
      const response = await getChartList(conversationId);
      const messages = response?.data?.messages || [];

      const latestAssistantMessage = messages[messages.length - 1];
      if (latestAssistantMessage && latestAssistantMessage.is_complete) {
        // 找到回答，停止轮询
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        // 更新界面：添加助手回复
        setCurrentSession((prev) => {
          const messageId = latestAssistantMessage.message_id;
          const existingMessage = prev.messages.find(
            (msg) => msg.id === messageId,
          );

          if (existingMessage) {
            // 如果已存在但内容不同，更新内容
            if (
              existingMessage.content !==
              latestAssistantMessage.assistant_answer
            ) {
              return {
                ...prev,
                messages: prev.messages.map((msg) =>
                  msg.id === messageId
                    ? {
                        ...msg,
                        content: latestAssistantMessage.assistant_answer,
                      }
                    : msg,
                ),
              };
            }
            return prev;
          }

          const assistantMessage: Message = {
            key: `${messageId || (Date.now() + 1).toString()}-assistant`,
            id: messageId || (Date.now() + 1).toString(),
            role: "assistant",
            content: latestAssistantMessage.assistant_answer,
            timestamp: latestAssistantMessage.created_at || Date.now(),
          };

          return {
            ...prev,
            messages: [...prev.messages, assistantMessage],
          };
        });

        setIsLoading(false);
        return true;
      }
      return false;
    } catch (error) {
      console.error("轮询消息失败:", error);
      return false;
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const question = inputValue.trim();
    const userMessage: Message = {
      key: `${Date.now().toString()}-user`,
      id: "",
      role: "user",
      content: question,
      timestamp: Date.now(),
    };

    // 先更新界面显示用户消息
    setCurrentSession((prev) => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      title: prev.messages.length === 1 ? question.slice(0, 20) : prev.title,
    }));
    setInputValue("");
    setIsLoading(true);

    try {
      const conversationId =
        currentSession.messages.length === 1 && !currentSession.id
          ? undefined
          : currentSession.id;

      const response = await sendChartMessage({
        conversation_id: conversationId,
        question: question,
        report_id: reportId || undefined,
      });

      const newConversationId =
        response?.data?.conversation_id || response?.conversation_id;

      if (!newConversationId) {
        throw new Error("未获取到会话ID");
      }

      // 更新会话ID（如果是新会话）
      const finalConversationId = newConversationId;
      if (!currentSession.id || currentSession.messages.length === 1) {
        setCurrentSession((prev) => ({
          ...prev,
          id: finalConversationId,
        }));
      }

      const hasAnswer = await pollMessages(finalConversationId);
      if (!hasAnswer) {
        pollingIntervalRef.current = setInterval(async () => {
          const gotAnswer = await pollMessages(finalConversationId);
          if (gotAnswer && pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
        }, 1000);
      }
    } catch (error) {
      console.error("发送消息失败:", error);

      // 停止轮询
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }

      // 显示错误消息
      const errorMessage: Message = {
        key: `${(Date.now() + 1).toString()}-assistant`,
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          error instanceof ApiError
            ? `抱歉，${error.message || "发送消息失败，请稍后重试"}`
            : "抱歉，发送消息失败，请稍后重试",
        timestamp: Date.now(),
      };

      setCurrentSession((prev) => ({
        ...prev,
        messages: [...prev.messages, errorMessage],
      }));

      setIsLoading(false);
    }
  };

  // 清理轮询
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: "",
      title: "新对话",
      timestamp: Date.now(),
      messages: [welcomeMessage],
    };
    setCurrentSession(newSession);
    setShowHistory(false);
    handleClearCurSession?.();
  };

  return (
    <div className="h-full flex">
      <div className="flex-1 flex flex-col bg-card overflow-y-auto">
        {/* 头部 */}
        <div
          className={cn(
            "flex items-center justify-between px-4 py-1",
            isPc ? "px-14" : "",
          )}
        >
          <button
            onClick={() => setShowHistory(true)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <History className="w-6 h-6 text-primary-blue" />
          </button>

          {!isInWechatEnv && (
            <div className="flex items-center gap-2">
              <h1 className="text-card-foreground">智能研报</h1>
            </div>
          )}
          <div className="w-9">
            {currentSession.messages.length > 1 && (
              <button
                onClick={handleNewChat}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5 text-slate-600" />
              </button>
            )}
          </div>
        </div>

        {/* 消息区域 - 仅当有多条消息时显示 */}
        {currentSession.messages.length > 1 && (
          <div className="flex-1 overflow-auto p-4">
            <div
              className={cn(
                "max-w-3xl mx-auto space-y-4",
                isPc ? "max-w-5xl space-y-5" : "",
              )}
            >
              {currentSession.messages.map((message) => (
                <div
                  key={message.key}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[95%] rounded-2xl p-3 ${
                      message.role === "user"
                        ? "bg-[var(--primary-blue)] text-white shadow-lg shadow-blue-500/20"
                        : "bg-slate-100 text-card-foreground"
                    }`}
                  >
                    {message.role === "assistant" &&
                      message.id === "welcome" && (
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-[var(--primary-blue)]" />
                          <span className="text-[var(--primary-blue)]">
                            AI助手
                          </span>
                        </div>
                      )}
                    {message.content &&
                      (isPc ? (
                        <div className="whitespace-pre-wrap">
                          <Markdown>{message.content}</Markdown>
                        </div>
                      ) : (
                        <div className="[&_p]:mb-2 [&_ul]:mb-2 [&_li]:mb-1 [&_ol]:mb-2 [&_h1]:mb-3 [&_h2]:mb-2 [&_h3]:mb-2 first:[&_*]:mt-0">
                          <Markdown>
                            {message.content
                              .replace(/\n+\s*-{2,}\s*\n+/g, "\n")
                              .replace(/^\s*-{2,}\s*\n+/g, "")
                              .replace(/\n+\s*-{2,}\s*$/g, "\n")
                              .replace(/\n{2,}/g, "\n")
                              .trim()}
                          </Markdown>
                        </div>
                      ))}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <div
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      />
                      <div
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* 欢迎界面 - 仅当只有欢迎消息时显示 */}
        {currentSession.messages.length === 1 && (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl mb-4 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-[var(--primary-blue)]" />
            </div>
            <h2 className="text-card-foreground mb-2">AI金融助手</h2>
            <p className="text-muted-foreground text-center mb-6">
              专注于回答金融相关问题
            </p>

            {/* 推荐问题 */}
            <div className="w-full max-w-2xl">
              <div className="text-muted-foreground mb-3 text-center">
                您可以问我：
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInputValue(question);
                      setTimeout(() => {
                        handleSend();
                      }, 400);
                    }}
                    className="text-left p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-card-foreground text-sm"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 底部输入框 - 当有多条消息时显示 */}
        <div
          className={`${currentSession.messages.length > 1 ? "border-t border-border p-4" : "p-6 pt-0"}`}
        >
          <div className={cn("max-w-3xl mx-auto", isPc ? "max-w-5xl" : "")}>
            <div className="relative">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="输入您的金融问题..."
                className="w-full px-4 py-3 pr-12 rounded-xl focus:ring-2 focus:ring-[var(--primary-blue)] focus:border-transparent text-card-foreground min-h-[48px] max-h-[200px] overflow-y-auto"
                disabled={isLoading && currentSession.messages.length > 1}
                rows={1}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className="absolute right-2 bottom-[-10px] transform -translate-y-1/2 p-2 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4 text-[var(--primary-blue)]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
