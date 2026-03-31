# 微信小程序 WebView 部署指南

## 📋 方案说明

本项目采用 **微信小程序 WebView** 方案，将 H5 应用嵌入到小程序中运行。

### 架构
```
微信小程序 (WebView 容器)
    ↓
H5 应用 (React + Tailwind CSS)
```

---

## 🚀 部署步骤

### 第一步：部署 H5 应用

1. **构建 H5 应用**
   ```bash
   # 在 Figma Make 中导出项目代码
   # 或使用构建命令
   npm run build
   ```

2. **上传到服务器**
   - 将 H5 应用部署到您的服务器或云存储
   - 确保支持 HTTPS（微信小程序要求）
   - 推荐服务：
     - 腾讯云 COS
     - 阿里云 OSS
     - Vercel
     - Netlify

3. **配置域名**
   - 获取部署后的 URL，例如：`https://your-domain.com`
   - 确保域名已备案（中国大陆）

---

### 第二步：配置微信小程序

1. **注册小程序**
   - 前往 [微信公众平台](https://mp.weixin.qq.com/)
   - 注册小程序账号
   - 获取 AppID

2. **配置业务域名**
   - 登录小程序后台
   - 进入「开发」→「开发管理」→「开发设置」
   - 在「业务域名」中添加您的 H5 域名
   - 下载验证文件并上传到服务器根目录

3. **配置服务器域名**
   - 在「开发设置」→「服务器域名��中
   - 添加 `request 合法域名`（如需调用 API）
   - 添加 `downloadFile 合法域名`（如需下载文件）

---

### 第三步：配置小程序代码

1. **下载微信开发者工具**
   - [下载地址](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

2. **创建小程序项目**
   - 打开微信开发者工具
   - 选择「导入项目」
   - 选择 `/miniprogram` 目录
   - 填入您的 AppID

3. **修改配置**
   
   打开 `miniprogram/app.js`，修改 H5 URL：
   ```javascript
   globalData: {
     userInfo: null,
     // 替换为您的 H5 地址
     h5Url: 'https://your-domain.com/index.html'
   }
   ```

   打开 `miniprogram/project.config.json`，修改 appid：
   ```json
   {
     "appid": "your-appid-here"
   }
   ```

4. **测试运行**
   - 在微信开发者工具中点击「编译」
   - 预览效果
   - 使用真机调试测试完整功能

---

### 第四步：提交审核

1. **版本管理**
   - 在微信开发者工具中点击「上传」
   - 填写版本号和项目备注

2. **提交审核**
   - 登录小程序后台
   - 进入「版本管理」
   - 选择开发版本提交审核
   - 填写审核信息

3. **发布上线**
   - 审核通过后，点击「发布」
   - 小程序正式上线

---

## 🔧 小程序与 H5 通信

### H5 向小程序发送消息

在 H5 中使用：
```javascript
if (window.wx && window.wx.miniProgram) {
  window.wx.miniProgram.postMessage({ 
    data: { 
      event: 'eventName',
      payload: {} 
    } 
  });
}
```

### 小程序接收 H5 消息

在 `pages/webview/webview.js` 中：
```javascript
handleMessage(e) {
  const messages = e.detail.data;
  // 处理消息
}
```

---

## 📱 支持的功能

### ✅ 已支持
- 完整的 H5 应用界面
- 触摸交互
- 页面滚动
- 本地存储
- 小程序与 H5 通信

### ❌ 不支持（WebView 限制）
- 微信支付（需要使用小程序原生 API）
- 微信分享（需要使用小程序原生 API）
- 摄像头/相册（需要使用小程序原生 API）
- 地理定位（需要使用小程序原生 API）

---

## 🔐 注意事项

1. **HTTPS 要求**
   - H5 页面必须使用 HTTPS
   - 本地开发可以在开发者工具中关闭域名校验

2. **域名白名单**
   - 所有请求的域名都需要在小程序后台配置
   - 包括 API 域名、图片域名等

3. **用户隐私**
   - Figma Make 不适合收集 PII 或敏感数据
   - 如需真实登录，请使用后端服务

4. **性能优化**
   - H5 页面越小越好
   - 图片使用 CDN
   - 减少第三方库引用

---

## 🆘 常见问题

### Q: WebView 白屏？
A: 检查：
- H5 URL 是否正确
- 域名是否在业务域名白名单
- H5 是否正常部署

### Q: 无法通信？
A: 确保：
- H5 已引入 `wx` 对象
- 使用 `postMessage` 发送消息
- 在小程序中正确监听 `bindmessage`

### Q: 真机调试失败？
A: 注意：
- 开发者工具和真机表现可能不同
- 必须使用 HTTPS
- 域名必须配置白名单

---

## 📞 技术支持

- 微信小程序官方文档：https://developers.weixin.qq.com/miniprogram/dev/
- WebView 组件文档：https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html

---

## 📂 项目结构

```
/miniprogram/                 # 小程序代码目录
  ├── app.js                 # 小程序入口
  ├── app.json               # 小程序配置
  ├── app.wxss               # 全局样式
  ├── project.config.json    # 项目配置
  ├── sitemap.json           # 索引配置
  └── pages/
      └── webview/           # WebView 页面
          ├── webview.wxml   # 页面结构
          ├── webview.js     # 页面逻辑
          ├── webview.wxss   # 页面样式
          └── webview.json   # 页面配置

/                             # H5 应用代码（React）
  ├── App.tsx                # H5 入口
  ├── components/            # 组件目录
  └── styles/                # 样式目录
```

---

## 🎉 完成

现在您已经成功配置了微信小程序 WebView 方案！
