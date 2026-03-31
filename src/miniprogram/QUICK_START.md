# 微信小程序 WebView - 快速开始

## 🚀 5分钟快速部署

### 1️⃣ 部署 H5 应用

**最简单的方式 - 使用 Vercel（免费）：**

1. 将代码推送到 GitHub
2. 访问 [vercel.com](https://vercel.com)
3. 导入 GitHub 仓库
4. 自动部署，获得 HTTPS URL

示例 URL: `https://your-project.vercel.app`

---

### 2️⃣ 配置小程序（3个文件）

#### 📄 修改 `miniprogram/app.js` 第 25 行：
```javascript
h5Url: 'https://your-project.vercel.app'  // 改成你的 URL
```

#### 📄 修改 `miniprogram/project.config.json` 第 46 行：
```json
"appid": "wx1234567890abcdef"  // 改成你的小程序 AppID
```

#### 📄 小程序后台配置业务域名：
1. 登录 [mp.weixin.qq.com](https://mp.weixin.qq.com)
2. 开发 → 开发管理 → 开发设置 → 业务域名
3. 添加：`your-project.vercel.app`
4. 下载验证文件，放到服务器根目录

---

### 3️⃣ 测试运行

1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入 `/miniprogram` 目录
3. 点击「编译」查看效果
4. 真机调试测试完整功能

---

### 4️⃣ 上传发布

1. 点击「上传」按钮
2. 填写版本号（如 1.0.0）
3. 登录小程序后台
4. 版本管理 → 提交审核
5. 等待审核通过 → 发布

---

## ✅ 检查清单

- [ ] H5 已部署到 HTTPS 域名
- [ ] 小程序 AppID 已配置
- [ ] H5 URL 已更新到 app.js
- [ ] 业务域名已配置（需下载验证文件）
- [ ] 在微信开发者工具中测试成功
- [ ] 真机调试测试成功

---

## 🎯 开发环境快速测试

如果只是本地测试，可以：

1. 打开微信开发者工具
2. 点击「详情」→「本地设置」
3. 勾选「不校验合法域名」
4. 将 `h5Url` 改为本地地址（如 `http://localhost:3000`）

**注意：** 正式发布必须使用 HTTPS 域名！

---

## 📞 遇到问题？

- WebView 白屏 → 检查 URL 和域名配置
- 无法通信 → 确保使用 HTTPS
- 真机不显示 → 检查业务域名白名单

更多帮助请查看 `/miniprogram/README.md`
