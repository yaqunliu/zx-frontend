# 智能研报助手 - 微信小程序

## 📱 项目简介

这是一个基于**微信小程序 WebView**的智能研报助手应用，包含三大核心功能：

1. **智能研报生成** - 支持核心摘要报告和深度研究报告
2. **营销机会生成** - 基于痛点库分析上市公司营销机会
3. **金融问答** - AI 驱动的金融问题交互

## 🏗️ 技术架构

```
┌─────────────────────────────────┐
│   微信小程序 (WebView 容器)      │
│                                 │
│  ┌─────────────────────────┐   │
│  │  H5 应用 (React + TS)    │   │
│  │  • 智能研报生成          │   │
│  │  • 营销机会分析          │   │
│  │  • 金融问答助手          │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘
        ↕️ PostMessage 通信
```

### 前端技术栈
- React 18
- TypeScript
- Tailwind CSS 4.0
- Lucide Icons

### 小程序
- 微信小程序原生框架
- WebView 组件

## 🎨 设计特点

- **蓝色主题配色**
  - 主色调：`#2E7CF6` (智能研报、金融问答)
  - 次要色：`#FFA726` (营销机会模块)
- **现代化渐变背景**
- **移动端优先设计**
- **流畅的动画效果**

## 📁 项目结构

```
.
├── /                          # H5 应用根目录
│   ├── App.tsx               # 应用入口（含微信环境检测）
│   ├── components/           # React 组件
│   │   ├── Login.tsx         # 登录页面
│   │   ├── InviteCode.tsx    # 邀请码验证
│   │   ├── MainApp.tsx       # 主应用（底部导航）
│   │   ├── ReportGeneration.tsx     # 研报生成
│   │   ├── MarketingOpportunity.tsx # 营销机会
│   │   └── FinancialChat.tsx        # 金融问答
│   ├── styles/
│   │   └── globals.css       # 全局样式（蓝色主题）
│   └── types/
│       └── wechat.d.ts       # 微信 API 类型声明
│
└── /miniprogram/             # 微信小程序代码
    ├── app.js                # 小程序入口
    ├── app.json              # 小程序配置
    ├── app.wxss              # 全局样式
    ├── project.config.json   # 项目配置
    ├── pages/
    │   └── webview/          # WebView 页面
    │       ├── webview.wxml  # 页面结构
    │       ├── webview.js    # 页面逻辑
    │       ├── webview.wxss  # 页面样式
    │       └── webview.json  # 页面配置
    ├── README.md             # 详细部署文档
    └── QUICK_START.md        # 快速开始指南
```

## 🚀 快速开始

### 方式一：查看快速开始指南
```bash
查看文件: /miniprogram/QUICK_START.md
```

### 方式二：完整部署流程
```bash
查看文件: /miniprogram/README.md
```

## 🔗 小程序与 H5 通信

### H5 → 小程序

H5 应用可以向小程序发送消息：

```typescript
// 已在 App.tsx 中实现
if (window.wx && window.wx.miniProgram) {
  window.wx.miniProgram.postMessage({ 
    data: { 
      event: 'login',
      phone: '13800138000'
    } 
  });
}
```

### 小程序 → H5

小程序接收 H5 消息：

```javascript
// 已在 pages/webview/webview.js 中实现
handleMessage(e) {
  const data = e.detail.data[0];
  if (data.event === 'login') {
    console.log('用户登录:', data.phone);
  }
}
```

## 🎯 核心功能

### 1. 智能研报生成
- 搜索上市公司（股票代码/公司名称）
- 选择报告类型（三页纸/深度研究报告）
- 查看生成的研报内容
- 导出 PDF（需后端支持）
- 历史记录查看

### 2. 营销机会生成
- 分析上市公司痛点
- 识别营销切入点
- 分类展示（资本运作、财富管理等）
- 优先级标记
- 解决方案建议

### 3. 金融问答
- AI 驱动的金融问答
- 对话式交互
- 历史会话管理
- 预设问题快速开始

## 🔧 本地开发

### H5 应用
```bash
# 在 Figma Make 中直接编辑
# 或者导出代码后本地运行
npm install
npm run dev
```

### 小程序
1. 下载微信开发者工具
2. 导入 `/miniprogram` 目录
3. 配置 AppID
4. 点击「编译」运行

## 📝 配置说明

### 必须修改的配置

#### 1. H5 部署 URL
文件：`/miniprogram/app.js`
```javascript
h5Url: 'https://your-domain.com'  // 改为实际部署地址
```

#### 2. 小程序 AppID
文件：`/miniprogram/project.config.json`
```json
"appid": "wx1234567890"  // 改为您的 AppID
```

#### 3. 业务域名
在微信小程序后台配置业务域名白名单

## ⚠️ 注意事项

1. **HTTPS 必须**
   - 生产环境必须使用 HTTPS
   - 开发环境可关闭域名校验

2. **域名白名单**
   - 所有 URL 必须在小程序后台配置
   - 包括 H5 页面、API、CDN 等

3. **隐私保护**
   - 当前为 UI 原型，无真实后端
   - 不要用于收集真实用户敏感信息

4. **WebView 限制**
   - 微信支付需要用原生 API
   - 分享功能需要用原生 API
   - 部分 H5 API 受限

## 📦 部署推荐

### H5 应用推荐平台
- **Vercel** - 免费，自动 HTTPS，部署简单
- **Netlify** - 免费，性能好
- **腾讯云 COS** - 国内访问快
- **阿里云 OSS** - 稳定可靠

### 小程序发布流程
1. 上传代码到微信后台
2. 提交审核（一般 1-3 天）
3. 审核通过后发布
4. 用户可在微信中搜索使用

## 🎨 主题配色

```css
/* 主色调 - 蓝色 */
--primary-blue: #2E7CF6;
--primary-blue-light: #4A90FF;
--primary-blue-dark: #1E5FCC;

/* 次要色 - 橙色（营销模块） */
--secondary-orange: #FFA726;
--secondary-orange-light: #FFB74D;

/* 背景 */
--background: #F0F4F8;
--background-gradient-start: #3B82F6;
--background-gradient-end: #93C5FD;
```

## 🆘 常见问题

### Q: 如何测试小程序？
A: 使用微信开发者工具，选择「预览」→ 扫码真机测试

### Q: H5 需要适配小程序吗？
A: 已自动适配，包含微信环境检测和通信功能

### Q: 能否不使用 WebView？
A: 可以，但需要用小程序原生框架重写所有页面（工作量大）

### Q: 如何调试 H5 页面？
A: 在微信开发者工具中点击「调试」→「打开调试器」

## 📞 技术文档

- [微信小程序文档](https://developers.weixin.qq.com/miniprogram/dev/)
- [WebView 组件文档](https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html)
- [React 文档](https://react.dev/)
- [Tailwind CSS 文档](https://tailwindcss.com/)

## ✨ 特性亮点

- ✅ 完整的用户认证流程（手机号登录 + 邀请码）
- ✅ 三大核心功能模块
- ✅ 历史记录管理
- ✅ PDF 导出接口（需后端）
- ✅ 响应式设计
- ✅ 流畅的动画效果
- ✅ 蓝色主题配色
- ✅ 小程序与 H5 通信

## 📄 许可证

MIT License

---

**开发完成** ✅ 现在您可以开始部署了！

查看快速开始指南: `/miniprogram/QUICK_START.md`
