#!/usr/bin/env node

/**
 * 性能对比测试脚本
 * 对比硬件加速 vs 软件编码的性能差异
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const runCommand = (command, args) => {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const child = spawn(command, args);
    let stderr = '';

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', (code) => {
      const duration = (Date.now() - startTime) / 1000;
      if (code === 0) {
        resolve({ duration, stderr });
      } else {
        reject(new Error(`Command failed: ${stderr}`));
      }
    });

    child.on('error', (err) => {
      reject(err);
    });
  });
};

const main = async () => {
  console.log('\n⚡ FFmpeg 性能对比测试\n');
  console.log('测试场景: 生成 120 帧测试视频 (1920x1080, 30fps)\n');
  console.log('='.repeat(60));

  const testFile = '/tmp/ffmpeg-test-output.mp4';
  
  // 测试 1: 硬件加速 (VideoToolbox)
  console.log('\n🚀 测试 1: 硬件加速 (h264_videotoolbox)');
  try {
    const { duration: hwDuration } = await runCommand('ffmpeg', [
      '-f', 'lavfi',
      '-i', 'testsrc=duration=4:size=1920x1080:rate=30',
      '-c:v', 'h264_videotoolbox',
      '-b:v', '5M',
      '-y', testFile
    ]);
    console.log(`   ✅ 完成时间: ${hwDuration.toFixed(2)}s`);
    
    // 测试 2: 软件编码 (libx264)
    console.log('\n🐌 测试 2: 软件编码 (libx264)');
    const { duration: swDuration } = await runCommand('ffmpeg', [
      '-f', 'lavfi',
      '-i', 'testsrc=duration=4:size=1920x1080:rate=30',
      '-c:v', 'libx264',
      '-preset', 'faster',
      '-crf', '23',
      '-y', testFile
    ]);
    console.log(`   ✅ 完成时间: ${swDuration.toFixed(2)}s`);
    
    // 清理测试文件
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
    
    // 结果对比
    console.log('\n' + '='.repeat(60));
    console.log('\n📊 性能对比结果:\n');
    console.log(`   硬件加速: ${hwDuration.toFixed(2)}s`);
    console.log(`   软件编码: ${swDuration.toFixed(2)}s`);
    console.log(`   性能提升: ${(swDuration / hwDuration).toFixed(1)}x 🚀\n`);
    
    if (swDuration / hwDuration > 2) {
      console.log('✨ 硬件加速效果显著！建议在生产环境中使用。\n');
    } else {
      console.log('ℹ️  硬件加速有一定提升，但差异不大。\n');
    }
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.log('\n可能原因:');
    console.log('  - FFmpeg 未安装或不在 PATH 中');
    console.log('  - 硬件编码器不可用\n');
  }
};

main().catch(console.error);
