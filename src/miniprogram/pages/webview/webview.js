// pages/webview/webview.js
const app = getApp();

Page({
  data: {
    webviewUrl: "",
    loading: true,
    //  navTitle: "智能研报助手",
    showHistoryButton: false,
    statusBarHeight: 0,
    navbarHeight: 88,
    webviewContext: null, // WebView 上下文
    hasLoginToken: false, // 是否已经通过小程序完成登录
    isLoginLoading: false, // 小程序原生登录 loading 状态
  },

  onLoad(options) {
    const systemInfo = wx.getSystemInfoSync();
    const statusBarHeight = systemInfo.statusBarHeight || 0;
    const navbarHeight = statusBarHeight + 44;

    this.setData({
      statusBarHeight: statusBarHeight,
      navbarHeight: navbarHeight,
    });
    // 如果本地已有登录 token，直接认为已登录 下面是授权登录的逻辑，去掉
    // const storedToken = wx.getStorageSync("loginToken");

    // if (storedToken) {
    //   // 已登录：构造带 token 的 H5 URL，直接进入 H5，此时保持 loading=true，等 web-view onLoad 再关闭
    //   const h5UrlWithToken = this.buildH5UrlWithToken(storedToken, options);
    //   console.log("检测到已登录，直接进入 H5:", h5UrlWithToken);
    //   this.setData({
    //     hasLoginToken: true,
    //     webviewUrl: h5UrlWithToken,
    //     loading: true,
    //   });
    // } else {
    //   // 未登录：先展示原生登录卡片，不显示 loading 遮罩
    //   console.log("当前为未登录状态，将展示小程序原生手机号登录卡片");
    //   this.setData({
    //     hasLoginToken: false,
    //     loading: false,
    //   });
    // }
    // 获取 H5 页面 URL
    let h5Url = app.globalData.h5Url;

    // 如果是开发环境，可以从参数获取 URL
    if (options.url) {
      h5Url = decodeURIComponent(options.url);
    }
    // 确保 URL 完整
    if (!h5Url.endsWith(".html") && !h5Url.endsWith("/")) {
      h5Url = h5Url + "/index.html";
    }

    console.log("准备加载 WebView URL:", h5Url);

    // 设置 WebView URL
    this.setData({
      webviewUrl: h5Url,
    });

    console.log("加载 WebView URL:", h5Url);
  },

  onShow() {
    console.log("WebView 页面显示");
  },

  onHide() {
    console.log("WebView 页面隐藏");
  },

  /**
   * 构造带登录 token 的 H5 URL
   * - 优先使用 app.globalData.h5Url
   * - 允许通过 options.url 覆盖（例如开发环境）
   * - 统一在查询参数中附带 token，供 H5 读取并视为已登录
   */
  buildH5UrlWithToken(token, options = {}) {
    let h5Url = app.globalData.h5Url;

    if (options.url) {
      h5Url = decodeURIComponent(options.url);
    }

    if (!h5Url.endsWith(".html") && !h5Url.endsWith("/")) {
      h5Url = h5Url + "/index.html";
    }

    // 小程序环境不支持 URL 构造函数，手动拼接 URL
    const separator = h5Url.includes("?") ? "&" : "?";
    return h5Url + separator + "miniappToken=" + encodeURIComponent(token);
  },

  onReady() {
    // 获取 web-view 上下文，用于向 H5 发送消息
    const query = wx.createSelectorQuery().in(this);
    query
      .select("web-view")
      .context((res) => {
        if (res && res.context) {
          this.setData({
            webviewContext: res.context,
          });
        }
      })
      .exec();
  },

  // 监听 H5 页面发送的消息（保留历史逻辑，例如更新标题、保存手机号等）
  handleMessage(e) {
    console.log("收到 H5 消息:", e.detail.data);

    const messages = e.detail.data;
    if (messages && messages.length > 0) {
      const latestMessage = messages[messages.length - 1];

      // 处理标题更新
      if (latestMessage.type === "updateTitle") {
        console.log("更新导航栏标题:", latestMessage.title);
        wx.setNavigationBarTitle({
          title: latestMessage.title,
        });
        return;
      }

      // 处理PDF下载（从H5生成的PDF）
      if (latestMessage.type === "downloadPdf") {
        const { fileName, base64Data } = latestMessage;
        console.log("收到PDF下载请求:", fileName);

        if (!base64Data) {
          wx.showToast({
            title: "PDF数据为空",
            icon: "none",
          });
          return;
        }

        wx.showLoading({
          title: "正在生成PDF...",
          mask: true,
        });

        try {
          // 移除base64前缀（data:application/pdf;base64,）
          const base64String = base64Data.split(",")[1] || base64Data;

          // 将base64转换为ArrayBuffer
          // wx.base64ToArrayBuffer 是官方API，虽然从基础库2.4.0开始不再维护，但应该仍可使用
          if (typeof wx.base64ToArrayBuffer !== "function") {
            wx.hideLoading();
            wx.showToast({
              title: "当前微信版本不支持",
              icon: "none",
            });
            return;
          }

          const arrayBuffer = wx.base64ToArrayBuffer(base64String);

          // 生成临时文件路径（使用时间戳避免文件名冲突）
          const timestamp = Date.now();
          const safeFileName = (fileName || "document.pdf").replace(
            /[^a-zA-Z0-9._-]/g,
            "_",
          );

          // 获取文件系统管理器
          const fs = wx.getFileSystemManager();

          // 使用 wx.env.USER_DATA_PATH 获取用户数据目录（如果可用）
          // 否则使用临时文件名，小程序会自动处理路径
          let tempFilePath;
          if (wx.env && wx.env.USER_DATA_PATH) {
            tempFilePath = `${wx.env.USER_DATA_PATH}/${timestamp}_${safeFileName}`;
          } else {
            // 使用相对路径，小程序会写入到用户数据目录
            tempFilePath = `${timestamp}_${safeFileName}`;
          }

          // 写入文件
          fs.writeFile({
            filePath: tempFilePath,
            data: arrayBuffer,
            success: () => {
              console.log("PDF文件写入成功:", tempFilePath);
              wx.hideLoading();

              // 打开PDF文档
              wx.openDocument({
                filePath: tempFilePath,
                fileType: "pdf",
                success: () => {
                  console.log("打开PDF成功");
                  wx.showToast({
                    title: "PDF已生成",
                    icon: "success",
                    duration: 2000,
                  });
                },
                fail: (err) => {
                  console.error("打开PDF失败:", err);
                  wx.showToast({
                    title: "打开文件失败",
                    icon: "none",
                    duration: 2000,
                  });
                },
              });
            },
            fail: (err) => {
              console.error("写入PDF文件失败:", err);
              wx.hideLoading();
              wx.showToast({
                title: "保存文件失败",
                icon: "none",
                duration: 2000,
              });
            },
          });
        } catch (error) {
          console.error("处理PDF下载失败:", error);
          wx.hideLoading();
          wx.showToast({
            title: "处理PDF失败",
            icon: "none",
            duration: 2000,
          });
        }
        return;
      }

      // 根据消息类型处理
      if (latestMessage.event === "login") {
        console.log("用户登录:", latestMessage.phone);
        // 可以将登录信息保存到小程序
        wx.setStorageSync("userPhone", latestMessage.phone);
      } else if (latestMessage.event === "enterMain") {
        console.log("进入主应用");
      }
    }
  },

  // WebView 加载完成
  handleLoad(e) {
    console.log("WebView 加载完成");
    this.setData({
      loading: false,
    });
  },

  // WebView 加载失败
  handleError(e) {
    console.error("WebView 加载失败:", e);
    console.error("失败详情:", JSON.stringify(e, null, 2));
    this.setData({
      loading: false,
    });

    wx.showModal({
      title: "加载失败",
      content: `页面加载失败: ${JSON.stringify(e)}`,
      showCancel: false,
    });
  },

  /**
   * 小程序原生手机号授权登录：
   * - 1. 通过 open-type=getPhoneNumber 拿到 phoneAuthCode
   * - 2. 调用 wx.login 拿到 loginCode
   * - 3. 把 loginCode + phoneAuthCode 发给后端换取登录 token
   * - 4. 将 token 缓存到本地，并拼接到 H5 URL 上，然后展示 web-view
   */
  async handleNativePhoneLogin(e) {
    console.log("handleNativePhoneLogin getPhoneNumber 回调:", e);

    const detail = e.detail || {};
    const errMsg = detail.errMsg || "";
    const phoneAuthCode = detail.code; // 微信 2.21+ 返回的手机号凭证 code

    if (!phoneAuthCode || !errMsg.includes("getPhoneNumber:ok")) {
      wx.showToast({
        title: "手机号授权失败",
        icon: "none",
      });
      return;
    }

    this.setData({ isLoginLoading: true });

    try {
      // 1. 调用 wx.login 获取登录 code
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          timeout: 10000,
          success(res) {
            if (res.code) {
              resolve(res);
            } else {
              reject(new Error("未获取到登录凭证"));
            }
          },
          fail(err) {
            reject(err);
          },
        });
      });

      const loginCode = loginRes.code;

      // 2. 向你的后端发起请求，换取登录 token
      //    这里给出一个示例请求，你需要根据实际后端接口地址和参数名进行修改
      const that = this;
      wx.request({
        url: app.globalData.apiBaseUrl + "/wechat/miniapp/phone-login",
        method: "POST",
        header: {
          "content-type": "application/json",
        },
        data: {
          loginCode,
          phoneAuthCode,
        },
        success(res) {
          console.log("小程序原生手机号登录成功:", res);
          const data = res.data || {};

          // 假设后端返回 { token, phoneNumber } 结构，请根据实际调整字段
          const token = data.token;
          const phoneNumber =
            data.phoneNumber || data.phone || data.mobile || "";

          if (!token) {
            wx.showToast({
              title: "登录失败：未获取到 token",
              icon: "none",
            });
            return;
          }

          // 将 token 与手机号缓存到本地
          wx.setStorageSync("loginToken", token);
          if (phoneNumber) {
            wx.setStorageSync("userPhone", phoneNumber);
          }

          // 构造带 token 的 H5 URL 并展示 web-view
          const h5UrlWithToken = that.buildH5UrlWithToken(token, {});
          that.setData({
            hasLoginToken: true,
            webviewUrl: h5UrlWithToken,
            // 显示 loading，等 web-view 加载完成后在 handleLoad 中关闭
            loading: true,
          });
        },
        fail(err) {
          console.error("小程序原生手机号登录请求失败:", err);
          wx.showToast({
            title: "登录失败，请稍后重试",
            icon: "none",
          });
        },
        complete() {
          that.setData({ isLoginLoading: false });
        },
      });

      // const testToken = 'test_token_' + Date.now();
      // wx.setStorageSync("loginToken", testToken);
      // const h5UrlWithToken = this.buildH5UrlWithToken(testToken, {});
      // that.setData({
      //   hasLoginToken: true,
      //   webviewUrl: h5UrlWithToken,
      //   // 显示 loading，等 web-view 加载完成后在 handleLoad 中关闭
      //   loading: true,
      // });
    } catch (error) {
      console.error("调用 wx.login 失败:", error);
      this.setData({ isLoginLoading: false });
      wx.showToast({
        title: "登录失败，请稍后重试",
        icon: "none",
      });
    }
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: "智能研报助手",
      path: "/pages/webview/webview",
      imageUrl: "", // 分享图片 URL
    };
  },
});
