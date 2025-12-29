/**
 * FFmpeg 转换服务 (Enhanced Version v1.1)
 * 提供 HTTP API 供外部调用本地 FFmpeg/FFprobe 命令
 * 支持 Docker 部署
 */

import express from "express";
import multer from "multer";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import cors from "cors";
import { fileURLToPath } from "url";
import AdmZip from "adm-zip";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";

// ES Module dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// 加载 Swagger 文档
// 注意：确保 swagger.yaml 与此文件在同一目录
let swaggerDocument;
try {
  swaggerDocument = YAML.load(path.join(__dirname, 'swagger.yaml'));
} catch (e) {
  console.warn('⚠️ Swagger file not found or invalid.');
}

// 启用 CORS
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务 (Demo 页面)
app.use(express.static(path.join(__dirname, 'public')));
if (swaggerDocument) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

// 配置文件上传
const UPLOAD_DIR = path.join(process.cwd(), "temp-uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const upload = multer({ storage });

/**
 * 通用工具函数：执行命令
 */
const runCommand = (command, args) => {
  return new Promise((resolve, reject) => {
    console.log(`🚀 Executing: ${command} ${args.join(" ")}`);
    
    const child = spawn(command, args);
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(`Command failed with code ${code}\n${stderr}`));
      }
    });

    child.on("error", (err) => {
      reject(err);
    });
  });
};

/**
 * 帮助函数：清理文件或目录
 */
const cleanupFiles = (files) => {
  files.forEach((file) => {
    if (file && fs.existsSync(file)) {
      try {
        fs.rmSync(file, { recursive: true, force: true });
        console.log(`🗑️ Deleted temp item: ${file}`);
      } catch (e) {
        console.error(`⚠️ Failed to delete ${file}:`, e);
      }
    }
  });
};

// ==========================================
// 核心接口 (Core)
// ==========================================

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "FFmpeg Service is running", timestamp: new Date() });
});

app.get("/check-ffmpeg", async (req, res) => {
  try {
    const { stdout } = await runCommand("ffmpeg", ["-version"]);
    res.json({ available: true, version: stdout.split("\n")[0] });
  } catch (error) {
    res.status(500).json({ available: false, error: error.message });
  }
});

// 通用 FFmpeg 执行接口
app.post("/api/ffmpeg", upload.single("media"), async (req, res) => {
  let inputFile = req.file ? req.file.path : null;
  let outputFile = null;

  try {
    let args = [];
    if (req.body.args) {
      try {
        args = JSON.parse(req.body.args);
      } catch (e) {
        return res.status(400).json({ error: "args must be a valid JSON array string" });
      }
    }

    let outputFilename = "output";
    const processedArgs = args.map((arg) => {
      if (inputFile && arg === "{INPUT}") return inputFile;
      if (arg.startsWith("{OUTPUT}")) {
        const ext = arg.replace("{OUTPUT}", "") || ".mkv";
        outputFilename = `processed-${Date.now()}${ext}`;
        outputFile = path.join(UPLOAD_DIR, outputFilename);
        return outputFile;
      }
      return arg;
    });

    if (!processedArgs.length) return res.status(400).json({ error: "No arguments provided" });

    const startTime = Date.now();
    await runCommand("ffmpeg", processedArgs);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    if (outputFile && fs.existsSync(outputFile)) {
      res.download(outputFile, outputFilename, (err) => cleanupFiles([inputFile, outputFile]));
    } else {
      res.json({ success: true, message: "Command executed", duration });
      cleanupFiles([inputFile]);
    }
  } catch (error) {
    cleanupFiles([inputFile, outputFile]);
    res.status(500).json({ error: "FFmpeg failed", details: error.message });
  }
});

// 通用 FFprobe
app.post("/api/ffprobe", upload.single("media"), async (req, res) => {
  let inputFile = req.file ? req.file.path : null;
  try {
    let args = ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams"];
    if (req.body.args) {
      const customArgs = JSON.parse(req.body.args);
      args = customArgs.map((arg) => arg === "{INPUT}" ? inputFile || "" : arg);
    } else if (inputFile) {
      args.push(inputFile);
    } else {
      return res.status(400).json({ error: "File or args required" });
    }

    const { stdout } = await runCommand("ffprobe", args);
    try {
      res.json(JSON.parse(stdout));
    } catch (e) {
      res.send(stdout);
    }
    cleanupFiles([inputFile]);
  } catch (error) {
    cleanupFiles([inputFile]);
    res.status(500).json({ error: "FFprobe failed", details: error.message });
  }
});


// ==========================================
// 常用转换接口 (Common Tools)
// ==========================================

/**
 * 检测可用的硬件编码器（GPU 加速）
 * 优先级：VideoToolbox (macOS) > NVENC (NVIDIA) > AMF (AMD) > QSV (Intel) > 软件编码
 */
let cachedHWEncoder = null;
let cachedVP9Encoder = null;

const detectHardwareEncoder = async () => {
  if (cachedHWEncoder !== null) return cachedHWEncoder;
  
  const encodersToTest = [
    { name: 'h264_videotoolbox', platform: 'darwin', desc: 'Apple VideoToolbox' },
    { name: 'h264_nvenc', platform: 'all', desc: 'NVIDIA NVENC' },
    { name: 'h264_amf', platform: 'all', desc: 'AMD AMF' },
    { name: 'h264_qsv', platform: 'all', desc: 'Intel Quick Sync' },
  ];

  for (const encoder of encodersToTest) {
    if (encoder.platform !== 'all' && process.platform !== encoder.platform) continue;
    
    try {
      // 测试编码器是否可用
      await runCommand('ffmpeg', [
        '-f', 'lavfi', '-i', 'color=c=black:s=256x256:d=0.1',
        '-c:v', encoder.name, '-f', 'null', '-'
      ]);
      console.log(`✅ Hardware encoder detected: ${encoder.desc} (${encoder.name})`);
      cachedHWEncoder = encoder.name;
      return encoder.name;
    } catch (e) {
      // 编码器不可用，继续测试下一个
    }
  }
  
  console.log('⚠️  No hardware encoder available, using software encoding (libx264)');
  cachedHWEncoder = 'libx264';
  return 'libx264';
};

/**
 * 检测 VP9 硬件编码器（用于 WebM）
 * 注意：NVENC/VideoToolbox/AMF 不支持 VP9，只有 Intel QSV 和 VAAPI 支持
 */
const detectVP9Encoder = async () => {
  if (cachedVP9Encoder !== null) return cachedVP9Encoder;
  
  const vp9Encoders = [
    { name: 'vp9_qsv', desc: 'Intel Quick Sync VP9' },
    { name: 'vp9_vaapi', desc: 'VAAPI VP9 (Intel/AMD Linux)' },
  ];

  for (const encoder of vp9Encoders) {
    try {
      await runCommand('ffmpeg', [
        '-f', 'lavfi', '-i', 'color=c=black:s=256x256:d=0.1',
        '-c:v', encoder.name, '-f', 'null', '-'
      ]);
      console.log(`✅ VP9 Hardware encoder detected: ${encoder.desc} (${encoder.name})`);
      cachedVP9Encoder = encoder.name;
      return encoder.name;
    } catch (e) {
      // 编码器不可用，继续测试
    }
  }
  
  console.log('ℹ️  No VP9 hardware encoder, using libvpx-vp9 (CPU)');
  cachedVP9Encoder = 'libvpx-vp9';
  return 'libvpx-vp9';
};

/**
 * 序列帧合成视频（GPU 加速优化版）
 */
app.post('/convert/images-to-video', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No zip file uploaded' });

  const zipPath = req.file.path;
  const extractDir = path.join(UPLOAD_DIR, `unzip-${Date.now()}`);
  
  // 支持三种格式：mp4, webm, webm-alpha
  const format = req.body.format || 'mp4';
  const outputExt = (format === 'webm' || format === 'webm-alpha') ? '.webm' : '.mp4';
  const outputPath = path.join(UPLOAD_DIR, `sequence-${Date.now()}${outputExt}`);
  
  try {
    console.log('📦 Extracting ZIP file:', zipPath);
    const startTime = Date.now();
    const zip = new AdmZip(zipPath);
    zip.extractAllTo(extractDir, true);
    console.log(`⏱️  Extraction took ${((Date.now() - startTime) / 1000).toFixed(2)}s`);

    // 递归查找所有图像文件
    const findImagesRecursively = (dir) => {
      let imageFiles = [];
      const items = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const item of items) {
        // 跳过隐藏文件和 macOS 系统文件
        if (item.name.startsWith('.') || item.name === '__MACOSX') continue;
        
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

    const imagePaths = findImagesRecursively(extractDir);
    console.log(`🖼️  Found ${imagePaths.length} images in ZIP`);
    
    if (imagePaths.length === 0) {
      const allFiles = fs.readdirSync(extractDir, { recursive: true });
      console.error('❌ No images found. ZIP contents:', allFiles);
      throw new Error('No images found in zip');
    }

    // 按文件名排序（保持原始顺序）
    imagePaths.sort();

    const tempImgDir = path.join(extractDir, 'sequence');
    if (!fs.existsSync(tempImgDir)) fs.mkdirSync(tempImgDir);

    // 重命名为连续序列
    const renameStart = Date.now();
    imagePaths.forEach((imagePath, index) => {
      const ext = path.extname(imagePath);
      const newName = `img_${String(index).padStart(5, '0')}${ext}`;
      fs.copyFileSync(imagePath, path.join(tempImgDir, newName));
    });
    console.log(`⏱️  File preparation took ${((Date.now() - renameStart) / 1000).toFixed(2)}s`);

    const firstExt = path.extname(imagePaths[0]);
    console.log(`✅ Prepared ${imagePaths.length} images for conversion`);
    
    const fps = req.body.fps || 30;
    const isWebMAlpha = req.body.format === 'webm-alpha';
    const quality = req.body.quality || 'high';

    // 默认 pattern input，添加多线程支持
    let inputArgs = [
      '-framerate', String(fps),
      '-pattern_type', 'glob',
      '-i', path.join(tempImgDir, `img_*${firstExt}`)
    ];
    let outputArgs = [];

    if (isWebMAlpha) {
      // VP9 透明视频编码（支持硬件加速）
      const vp9Encoder = await detectVP9Encoder();
      const crfVal = quality === 'low' ? '45' : (quality === 'medium' ? '30' : '15');
      
      if (vp9Encoder === 'libvpx-vp9') {
        // CPU 软件编码（支持透明通道）
        outputArgs = [
          '-c:v', 'libvpx-vp9',
          '-pix_fmt', 'yuva420p',
          '-b:v', '0',
          '-crf', crfVal,
          '-row-mt', '1',           // 启用行级多线程
          '-threads', '0',          // 自动使用所有 CPU 核心
          '-auto-alt-ref', '0',
          '-y', outputPath
        ];
      } else if (vp9Encoder === 'vp9_qsv') {
        // Intel QSV VP9（硬件加速，但不支持透明通道）
        console.log('⚠️  Intel QSV VP9 不支持透明通道，回退到 libvpx-vp9');
        outputArgs = [
          '-c:v', 'libvpx-vp9',
          '-pix_fmt', 'yuva420p',
          '-b:v', '0',
          '-crf', crfVal,
          '-row-mt', '1',
          '-threads', '0',
          '-auto-alt-ref', '0',
          '-y', outputPath
        ];
      } else if (vp9Encoder === 'vp9_vaapi') {
        // VAAPI VP9（硬件加速，但不支持透明通道）
        console.log('⚠️  VAAPI VP9 不支持透明通道，回退到 libvpx-vp9');
        outputArgs = [
          '-c:v', 'libvpx-vp9',
          '-pix_fmt', 'yuva420p',
          '-b:v', '0',
          '-crf', crfVal,
          '-row-mt', '1',
          '-threads', '0',
          '-auto-alt-ref', '0',
          '-y', outputPath
        ];
      }
    } else if (outputExt === '.webm') {
      // 普通 WebM（无透明通道）- 可使用硬件加速
      const vp9Encoder = await detectVP9Encoder();
      const crfVal = quality === 'low' ? '45' : (quality === 'medium' ? '30' : '15');
      
      if (vp9Encoder === 'libvpx-vp9') {
        // CPU 软件编码
        outputArgs = [
          '-c:v', 'libvpx-vp9',
          '-pix_fmt', 'yuv420p',
          '-b:v', '0',
          '-crf', crfVal,
          '-row-mt', '1',
          '-threads', '0',
          '-y', outputPath
        ];
      } else if (vp9Encoder === 'vp9_qsv') {
        // Intel QSV VP9 硬件加速
        const bitrateMap = { low: '2M', medium: '5M', high: '10M' };
        outputArgs = [
          '-c:v', 'vp9_qsv',
          '-b:v', bitrateMap[quality],
          '-pix_fmt', 'yuv420p',
          '-global_quality', crfVal,
          '-y', outputPath
        ];
      } else if (vp9Encoder === 'vp9_vaapi') {
        // VAAPI VP9 硬件加速
        const bitrateMap = { low: '2M', medium: '5M', high: '10M' };
        outputArgs = [
          '-vaapi_device', '/dev/dri/renderD128',
          '-c:v', 'vp9_vaapi',
          '-b:v', bitrateMap[quality],
          '-pix_fmt', 'yuv420p',
          '-y', outputPath
        ];
      }
    } else {
      // H.264 编码：优先使用硬件加速
      const hwEncoder = await detectHardwareEncoder();
      const crfVal = quality === 'low' ? '28' : (quality === 'medium' ? '23' : '18');
      
      if (hwEncoder === 'libx264') {
        // 软件编码：优化多线程
        outputArgs = [
          '-c:v', 'libx264',
          '-pix_fmt', 'yuv420p',
          '-crf', crfVal,
          '-preset', 'faster',      // 使用更快的预设（ultrafast/superfast/veryfast/faster/fast）
          '-threads', '0',          // 自动使用所有 CPU 核心
          '-y', outputPath
        ];
      } else if (hwEncoder === 'h264_videotoolbox') {
        // Apple VideoToolbox (macOS GPU 加速)
        const bitrateMap = { low: '2M', medium: '5M', high: '10M' };
        outputArgs = [
          '-c:v', 'h264_videotoolbox',
          '-b:v', bitrateMap[quality],
          '-pix_fmt', 'yuv420p',
          '-allow_sw', '1',         // 允许回退到软件编码
          '-realtime', '0',         // 非实时模式，优先质量
          '-y', outputPath
        ];
      } else if (hwEncoder === 'h264_nvenc') {
        // NVIDIA NVENC (GPU 加速)
        const cqVal = quality === 'low' ? '28' : (quality === 'medium' ? '23' : '18');
        outputArgs = [
          '-c:v', 'h264_nvenc',
          '-preset', 'p4',          // p1-p7，p4 平衡速度和质量
          '-cq', cqVal,             // 恒定质量模式
          '-pix_fmt', 'yuv420p',
          '-gpu', '0',              // 使用第一个 GPU
          '-y', outputPath
        ];
      } else if (hwEncoder === 'h264_amf') {
        // AMD AMF (GPU 加速)
        outputArgs = [
          '-c:v', 'h264_amf',
          '-quality', quality === 'low' ? 'speed' : (quality === 'high' ? 'quality' : 'balanced'),
          '-rc', 'cqp',
          '-qp_i', crfVal,
          '-qp_p', crfVal,
          '-pix_fmt', 'yuv420p',
          '-y', outputPath
        ];
      } else if (hwEncoder === 'h264_qsv') {
        // Intel Quick Sync (GPU 加速)
        outputArgs = [
          '-c:v', 'h264_qsv',
          '-preset', 'faster',
          '-global_quality', crfVal,
          '-pix_fmt', 'yuv420p',
          '-y', outputPath
        ];
      }
    }

    console.log(`🚀 Starting encoding with: ${outputArgs[1]}`);
    const encodeStart = Date.now();
    await runCommand('ffmpeg', [...inputArgs, ...outputArgs]);
    console.log(`⏱️  Encoding took ${((Date.now() - encodeStart) / 1000).toFixed(2)}s`);
    console.log(`✅ Total processing time: ${((Date.now() - startTime) / 1000).toFixed(2)}s`);

    res.download(outputPath, `video${outputExt}`, (err) => {
      cleanupFiles([zipPath, extractDir, outputPath]);
    });
  } catch (error) {
    console.error('❌ Conversion error:', error.message);
    cleanupFiles([zipPath, extractDir, outputPath]);
    res.status(500).json({ error: 'Sequence conversion failed', details: error.message });
  }
});

/**
 * 图片压缩/转换
 */
app.post('/tool/compress-image', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

  const inputPath = req.file.path;
  const targetFormat = req.body.format || 'webp';
  const outputPath = path.join(UPLOAD_DIR, `compressed-${Date.now()}.${targetFormat}`);
  const quality = parseInt(req.body.quality) || 80;

  try {
    const args = ['-i', inputPath];
    if (req.body.width) args.push('-vf', `scale=${req.body.width}:-1`);

    if (targetFormat === 'webp') {
      args.push('-c:v', 'libwebp', '-q:v', String(quality));
    } else if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
      // Map 1-100 to qscale 31-2 (approx) or just use default jpeg quality if supported via specific encoder options
      // Simplest: just use q:v 2-31 range directly or -qscale:v
      // For mjpeg, -q:v is 2-31. 
      // Let's use standard -q:v. 
      // 100 quality -> q:v 2. 0 quality -> q:v 31.
      const q = Math.max(2, Math.floor(31 - (quality/100 * 29)));
      args.push('-q:v', String(q));
    }

    args.push('-y', outputPath);
    await runCommand('ffmpeg', args);

    res.download(outputPath, `image.${targetFormat}`, (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: 'Image compression failed', details: error.message });
  }
});

// 通用 MP4（GPU 加速优化）
app.post('/convert/to-mp4', upload.single('media'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const inputPath = req.file.path;
  const outputPath = path.join(UPLOAD_DIR, `converted-${Date.now()}.mp4`);
  try {
    const hwEncoder = await detectHardwareEncoder();
    let videoArgs = [];
    
    if (hwEncoder === 'libx264') {
      videoArgs = ['-c:v', 'libx264', '-preset', 'faster', '-crf', '23', '-threads', '0'];
    } else if (hwEncoder === 'h264_videotoolbox') {
      videoArgs = ['-c:v', 'h264_videotoolbox', '-b:v', '5M', '-allow_sw', '1'];
    } else if (hwEncoder === 'h264_nvenc') {
      videoArgs = ['-c:v', 'h264_nvenc', '-preset', 'p4', '-cq', '23'];
    } else if (hwEncoder === 'h264_amf') {
      videoArgs = ['-c:v', 'h264_amf', '-quality', 'balanced', '-rc', 'cqp', '-qp_i', '23', '-qp_p', '23'];
    } else if (hwEncoder === 'h264_qsv') {
      videoArgs = ['-c:v', 'h264_qsv', '-preset', 'faster', '-global_quality', '23'];
    }
    
    await runCommand('ffmpeg', ['-i', inputPath, ...videoArgs, '-c:a', 'aac', '-b:a', '128k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-y', outputPath]);
    res.download(outputPath, 'video.mp4', (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: 'Conversion failed', details: error.message });
  }
});

// GIF
app.post('/convert/to-gif', upload.single('media'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const inputPath = req.file.path;
  const outputPath = path.join(UPLOAD_DIR, `gif-${Date.now()}.gif`);
  const fps = parseInt(req.body.fps) || 15;
  const width = parseInt(req.body.width) || 480;
  try {
    const filter = `fps=${fps},scale=${width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`;
    await runCommand('ffmpeg', ['-i', inputPath, '-vf', filter, '-y', outputPath]);
    res.download(outputPath, 'animated.gif', (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: 'GIF generation failed', details: error.message });
  }
});

// Audio Extract
app.post('/convert/extract-audio', upload.single('media'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const inputPath = req.file.path;
  const outputPath = path.join(UPLOAD_DIR, `audio-${Date.now()}.mp3`);
  try {
    await runCommand('ffmpeg', ['-i', inputPath, '-vn', '-c:a', 'libmp3lame', '-q:a', '2', '-y', outputPath]);
    res.download(outputPath, 'extracted-audio.mp3', (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: 'Audio extraction failed', details: error.message });
  }
});

// Thumbnail
app.post('/tool/thumbnail', upload.single('media'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const inputPath = req.file.path;
  const outputPath = path.join(UPLOAD_DIR, `thumb-${Date.now()}.jpg`);
  const time = req.body.time || '00:00:01';
  try {
    await runCommand('ffmpeg', ['-ss', time, '-i', inputPath, '-frames:v', '1', '-q:v', '2', '-y', outputPath]);
    res.download(outputPath, 'thumbnail.jpg', (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: 'Thumbnail failed', details: error.message });
  }
});

// Video Compress（GPU 加速优化）
app.post('/tool/compress', upload.single('media'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const inputPath = req.file.path;
  const outputPath = path.join(UPLOAD_DIR, `compressed-${Date.now()}.mp4`);
  
  // CRF 值：18 (高质量), 23 (默认平衡), 28 (高压缩)
  const crf = req.body.crf || '23';
  const preset = req.body.preset || 'medium';
  
  try {
    const hwEncoder = await detectHardwareEncoder();
    let videoArgs = [];
    
    if (hwEncoder === 'libx264') {
      videoArgs = [
        '-c:v', 'libx264',
        '-crf', String(crf),
        '-preset', preset === 'medium' ? 'faster' : preset,
        '-threads', '0',
        '-b:v', '0'
      ];
    } else if (hwEncoder === 'h264_videotoolbox') {
      // VideoToolbox 使用码率控制
      const bitrateMap = { '18': '10M', '23': '5M', '28': '2M' };
      videoArgs = [
        '-c:v', 'h264_videotoolbox',
        '-b:v', bitrateMap[crf] || '5M',
        '-allow_sw', '1'
      ];
    } else if (hwEncoder === 'h264_nvenc') {
      videoArgs = [
        '-c:v', 'h264_nvenc',
        '-preset', 'p4',
        '-cq', String(crf)
      ];
    } else if (hwEncoder === 'h264_amf') {
      videoArgs = [
        '-c:v', 'h264_amf',
        '-quality', 'balanced',
        '-rc', 'cqp',
        '-qp_i', String(crf),
        '-qp_p', String(crf)
      ];
    } else if (hwEncoder === 'h264_qsv') {
      videoArgs = [
        '-c:v', 'h264_qsv',
        '-preset', 'faster',
        '-global_quality', String(crf)
      ];
    }
    
    await runCommand('ffmpeg', [
      '-i', inputPath,
      ...videoArgs,
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      '-y', outputPath
    ]);
    res.download(outputPath, 'compressed-video.mp4', (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: 'Compression failed', details: error.message });
  }
});

// ==========================================
// 业务特定接口 (Legacy)
// ==========================================

app.post("/convert/webm-to-mov", upload.single("video"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const inputPath = req.file.path;
  const outputPath = path.join(UPLOAD_DIR, `${path.basename(inputPath, path.extname(inputPath))}.mov`);
  try {
    const args = ["-i", inputPath, "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-vendor", "apl0", "-bits_per_mb", "8000", "-y", outputPath];
    await runCommand("ffmpeg", args);
    res.download(outputPath, (err) => cleanupFiles([inputPath, outputPath]));
  } catch (error) {
    cleanupFiles([inputPath, outputPath]);
    res.status(500).json({ error: "Conversion failed", details: error.message });
  }
});

app.post("/verify-alpha", upload.single("video"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const inputPath = req.file.path;
  try {
    const { stdout } = await runCommand("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,pix_fmt,width,height", "-of", "json", inputPath]);
    const probeData = JSON.parse(stdout);
    const stream = probeData.streams?.[0];
    if (!stream) throw new Error("No video stream found");
    const pixFmt = stream.pix_fmt || "";
    const hasAlpha = ["yuva", "rgba", "gbra", "abgr", "bgra"].some((fmt) => pixFmt.includes(fmt));
    res.json({
      filename: req.file.originalname,
      codec: stream.codec_name,
      pixelFormat: pixFmt,
      hasAlpha: hasAlpha,
      resolution: `${stream.width}x${stream.height}`,
      message: hasAlpha ? "✅ Found Alpha Channel" : "❌ No Alpha Channel"
    });
    cleanupFiles([inputPath]);
  } catch (error) {
    cleanupFiles([inputPath]);
    res.status(500).json({ error: "Verification failed", details: error.message });
  }
});

// 启动服务
app.listen(PORT, () => {
  console.log(`
🚀 FFmpeg Service Started on port ${PORT}
=======================================
API Endpoints:
  GET  /health           - Check service status
  GET  /api-docs         - Swagger Docs
  GET  /                 - Web Demo Dashboard

  [Advanced]
  POST /convert/images-to-video - Sequence to Video (Full/Transparent)
  POST /tool/compress-image     - Image Compress
  POST /tool/compress           - Video Compress (CRF)

  [Standard]
  POST /convert/to-mp4
  POST /convert/to-gif
  POST /convert/extract-audio
  POST /tool/thumbnail
  POST /convert/webm-to-mov
=======================================
  `);
});
