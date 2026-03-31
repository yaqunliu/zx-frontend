// app.js
App({
  onLaunch() {
    // 小程序启动时执行
    console.log("小程序启动");

    // 检查微信版本是否支持 WebView
    const systemInfo = wx.getSystemInfoSync();
    console.log("系统信息:", systemInfo);

    // 获取用户信息（如果需要）
    this.getUserInfo();
  },

  onShow() {
    console.log("小程序显示");
  },

  onHide() {
    console.log("小程序隐藏");
  },

  getUserInfo() {
    // 获取用户信息的逻辑
    const userInfo = wx.getStorageSync("userInfo");
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
  },

  globalData: {
    userInfo: null,
    h5Url: "https://www.zxproai.com.cn/index.html?v=" + Date.now(),
    apiBaseUrl: "https://api.zxproai.com.cn",
    // apiBaseUrl: "http://192.168.189.48:8080",
    // h5Url: "http://192.168.189.48:3002/index.html",
  },
});
