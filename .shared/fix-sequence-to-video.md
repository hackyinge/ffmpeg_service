# 图像序列转视频功能修复说明

## 问题描述

用户上传 ZIP 文件后，后端返回错误：`No images found in zip`

## 根本原因

原代码只在 ZIP 解压后的**根目录**查找图像文件，无法处理以下情况：

1. **嵌套目录结构**：图像文件位于子文件夹中
2. **macOS 系统文件**：`__MACOSX` 等隐藏目录干扰

## 修复方案

### 1. 递归查找算法

新增 `findImagesRecursively()` 函数，递归遍历所有子目录：

```javascript
const findImagesRecursively = (dir) => {
  let imageFiles = [];
  const items = fs.readdirSync(dir, { withFileTypes: true });

  for (const item of items) {
    // 跳过隐藏文件和 macOS 系统文件
    if (item.name.startsWith(".") || item.name === "__MACOSX") continue;

    const fullPath = path.join(dir, item.name);

    if (item.isDirectory()) {
      // 递归查找子目录
      imageFiles = imageFiles.concat(findImagesRecursively(fullPath));
    } else if (item.isFile() && /\.(png|jpg|jpeg|webp)$/i.test(item.name)) {
      imageFiles.push(fullPath);
    }
  }

  return imageFiles;
};
```

### 2. 增强的日志输出

添加详细的调试日志，方便排查问题：

- ✅ 找到的图像数量
- ❌ 错误时显示 ZIP 内容
- 📦 解压过程提示

### 3. 支持的 ZIP 结构

#### ✅ 现在支持

```
animation.zip
├── frame_001.png
├── frame_002.png
└── frame_003.png
```

```
animation.zip
└── frames/
    ├── img_001.png
    ├── img_002.png
    └── img_003.png
```

```
animation.zip
└── project/
    └── output/
        └── sequence/
            ├── 0001.png
            ├── 0002.png
            └── 0003.png
```

## 测试步骤

1. **准备测试 ZIP 文件**

   - 创建包含图像序列的 ZIP 文件
   - 可以是扁平结构或嵌套目录

2. **上传测试**

   - 访问 http://localhost:5173
   - 选择 "Sequence to Video" 工具
   - 上传 ZIP 文件
   - 选择格式、FPS、质量
   - 点击 "Start Conversion"

3. **查看日志**
   服务器终端会显示：
   ```
   📦 Extracting ZIP file: /path/to/file.zip
   🖼️  Found 30 images in ZIP
   ✅ Prepared 30 images for conversion
   ```

## 技术细节

### 支持的图像格式

- PNG (.png)
- JPEG (.jpg, .jpeg)
- WebP (.webp)

### 输出格式

- **MP4 (H.264)**：通用格式，兼容性好
- **WebM (VP9)**：支持透明通道

### 质量控制

- **High**: CRF 18 (H.264) / 15 (VP9)
- **Medium**: CRF 23 (H.264) / 30 (VP9)
- **Low**: CRF 28 (H.264) / 45 (VP9)

## 相关文件

- `/Users/bytedance/Documents/ffmpeg_service/ffmpeg-service.mjs` (210-284 行)
