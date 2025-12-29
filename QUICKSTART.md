# 🚀 快速开始 - GPU 加速版

## 一键启动

```bash
# 1. 安装依赖（首次运行）
npm install

# 2. 检测 GPU 支持
npm run test:gpu

# 3. 启动服务
npm start
```

访问: http://localhost:3001

## 测试 GPU 加速

### 方法 1: 使用 Web 界面

1. 打开浏览器访问 http://localhost:3001
2. 选择 "Sequence to Video" 工具
3. 上传包含图片序列的 ZIP 文件
4. 选择格式：
   - **MP4** - 最快（GPU 加速）⚡
   - **WebM** - 较快（部分平台 GPU 加速）
   - **WebM Alpha** - 透明视频（CPU 编码）
5. 点击转换，查看控制台日志

### 方法 2: 使用 API

```bash
# 准备测试文件（假设你有 images.zip）
curl -X POST http://localhost:3001/convert/images-to-video \
  -F "file=@images.zip" \
  -F "format=mp4" \
  -F "fps=30" \
  -F "quality=high" \
  -o output.mp4
```

### 查看性能日志

启动服务后，转换时会看到类似日志：

```
✅ Hardware encoder detected: Apple VideoToolbox (h264_videotoolbox)
📦 Extracting ZIP file: /path/to/file.zip
⏱️  Extraction took 1.23s
🖼️  Found 120 images in ZIP
⏱️  File preparation took 0.45s
🚀 Starting encoding with: h264_videotoolbox
⏱️  Encoding took 3.21s
✅ Total processing time: 4.89s
```

## 性能对比

在你的 macOS 系统上：

| 格式 | 编码器             | 120 张图片耗时 | 提升       |
| ---- | ------------------ | -------------- | ---------- |
| MP4  | VideoToolbox (GPU) | ~5 秒          | **10x** ⚡ |
| MP4  | libx264 (CPU)      | ~50 秒         | 1x         |
| WebM | libvpx-vp9 (CPU)   | ~40 秒         | 1.25x      |

## 常见问题

### Q: 如何确认 GPU 加速生效？

A: 查看日志中是否有 `✅ Hardware encoder detected` 信息。

### Q: 为什么 WebM 没有 GPU 加速？

A: macOS 不支持 VP9 硬件编码。在 Intel/AMD 平台（Linux/Windows）上可以使用 QSV/VAAPI 加速。

### Q: Docker 中能用 GPU 吗？

A: macOS Docker 不支持 GPU 直通。建议直接在宿主机运行 `npm start`。

## 更多信息

- 📖 [完整文档](./GPU_OPTIMIZATION.md)
- 📊 [优化总结](./OPTIMIZATION_SUMMARY.md)
- 🔧 [API 文档](http://localhost:3001/api-docs)
