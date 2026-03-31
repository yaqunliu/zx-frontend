// pages/download/index.js
Page({
  data: {
    loading: true,
    status: "downloading", // downloading, success, error
    message: "正在下载PDF...",
  },

  onLoad(options) {
    console.log("下载页面接收参数:", options);
    wx.showToast({
      title: "进入download",
      icon: "none",
    });

    const { pdfUrl, fileName } = options;

    if (!pdfUrl) {
      this.setData({
        loading: false,
        status: "error",
        message: "缺少PDF地址参数",
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1000);
      return;
    }

    // 解码 URL 和文件名
    const decodedUrl = decodeURIComponent(pdfUrl);
    const decodedFileName = fileName ? decodeURIComponent(fileName) : null;

    this.handleUrlDownload(decodedUrl, decodedFileName);
  },

  /**
   * 打开PDF文档
   */
  openPdfDocument(filePath) {
    wx.openDocument({
      filePath: filePath,
      fileType: "pdf",
      showMenu: true,
      success: () => {
        console.log("打开PDF成功");
        this.setData({
          loading: false,
          status: "success",
          message: "PDF已下载并打开",
        });

        // 1秒后返回上一页
        setTimeout(() => {
          wx.navigateBack();
        }, 1000);
      },
      fail: (err) => {
        console.error("打开PDF失败:", err);
        this.setData({
          loading: false,
          status: "error",
          message: "打开文件失败",
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1000);
      },
    });
  },

  /**
   * 处理 URL 下载
   */
  handleUrlDownload(pdfUrl, fileName) {
    wx.showLoading({
      title: "正在下载PDF...",
      mask: true,
    });

    // 处理自定义文件名
    let customFileName = fileName || "report.pdf";
    // 清理文件名：只替换路径分隔符等不合法字符，保留中文和其他Unicode字符
    customFileName = customFileName.replace(/[/\\:*?"<>|]/g, "_");
    // 确保是 .pdf 扩展名
    if (!customFileName.endsWith(".pdf")) {
      customFileName += ".pdf";
    }

    // 先下载到临时目录
    wx.downloadFile({
      url: pdfUrl,
      success: (res) => {
        const tempFilePath = res.tempFilePath;
        if (!tempFilePath) {
          wx.hideLoading();
          this.setData({
            loading: false,
            status: "error",
            message: "下载文件失败: 未获取到文件路径",
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1000);
          return;
        }

        // 使用文件系统API将文件保存到用户目录，使用自定义文件名
        const fs = wx.getFileSystemManager();

        // 检查是否支持用户数据目录（基础库 2.2.0+）
        if (wx.env && wx.env.USER_DATA_PATH) {
          const userDataPath = wx.env.USER_DATA_PATH;
          const targetFilePath = `${userDataPath}/${customFileName}`;

          // 将临时文件复制到用户目录
          fs.copyFile({
            srcPath: tempFilePath,
            destPath: targetFilePath,
            success: () => {
              console.log("PDF保存成功:", targetFilePath);
              wx.hideLoading();
              this.openPdfDocument(targetFilePath);
            },
            fail: (err) => {
              console.error("保存文件失败:", err);
              // 如果保存失败，尝试直接使用临时文件打开
              console.log("使用临时文件打开:", tempFilePath);
              wx.hideLoading();
              this.openPdfDocument(tempFilePath);
            },
          });
        } else {
          // 基础库版本过低，直接使用临时文件
          console.log(
            "基础库版本不支持用户数据目录，使用临时文件:",
            tempFilePath,
          );
          wx.hideLoading();
          this.openPdfDocument(tempFilePath);
        }
      },
      fail: (err) => {
        console.error("下载PDF失败:", err);
        wx.hideLoading();
        this.setData({
          loading: false,
          status: "error",
          message: "下载文件失败: " + (err.errMsg || "未知错误"),
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1000);
      },
    });
  },

  /**
   * 返回按钮点击
   */
  onBackTap() {
    wx.navigateBack();
  },
});
