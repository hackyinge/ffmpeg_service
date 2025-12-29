#!/bin/bash

# FFmpeg 安装脚本（无需 Homebrew）

echo "📦 开始下载 FFmpeg..."

# 创建临时目录
TEMP_DIR="/tmp/ffmpeg-install"
mkdir -p "$TEMP_DIR"
cd "$TEMP_DIR"

# 下载 FFmpeg 静态构建版本
echo "⬇️ 正在下载 FFmpeg 静态构建版本..."
curl -L https://evermeet.cx/ffmpeg/getrelease/ffmpeg/zip -o ffmpeg.zip

# 解压
echo "📂 正在解压..."
unzip -q ffmpeg.zip

# 移动到用户本地 bin 目录
mkdir -p ~/bin
mv ffmpeg ~/bin/

# 添加执行权限
chmod +x ~/bin/ffmpeg

# 添加到 PATH（如果还没有）
if ! grep -q 'export PATH="$HOME/bin:$PATH"' ~/.zshrc; then
    echo 'export PATH="$HOME/bin:$PATH"' >> ~/.zshrc
    echo "✅ 已添加 ~/bin 到 PATH"
fi

# 清理临时文件
cd ~
rm -rf "$TEMP_DIR"

echo ""
echo "🎉 FFmpeg 安装完成！"
echo ""
echo "请运行以下命令使 PATH 生效："
echo "  source ~/.zshrc"
echo ""
echo "然后验证安装："
echo "  ffmpeg -version"
