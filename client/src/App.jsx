import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SequenceToVideo, ImageOptimizer, VideoCompressor } from './components/tools/Tools';
import { FileVideo, Zap, Shield, Sparkles } from 'lucide-react';

function App() {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    fetch('/health')
        .then(() => setStatus("Online"))
        .catch(() => setStatus("Offline"));
  }, []);

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden relative">
      {/* 动态背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '0s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      <Header status={status} />

      <main className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        
        {/* Hero Section */}
        <div className="text-center mb-20 animate-fade-in relative">
          {/* 背景光晕 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 rounded-full blur-3xl -z-10 opacity-60 animate-pulse-slow"></div>
          
          {/* 徽章 */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/20 mb-8 animate-slide-down group hover:scale-105 transition-transform duration-300 cursor-default">
            <div className="relative">
              <FileVideo className="w-4 h-4 text-indigo-400" />
              <div className="absolute inset-0 bg-indigo-400/20 blur-md rounded-full"></div>
            </div>
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">v1.2 Pro Max</span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50"></div>
          </div>

          {/* 主标题 */}
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-black font-heading text-white mb-6 tracking-tight leading-none">
            Media Processing
            <br />
            <span className="text-gradient inline-block mt-2 animate-glow">Beyond Limits</span>
          </h1>

          {/* 副标题 */}
          <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed mb-10 font-medium">
            专业级 FFmpeg 自动化处理平台。转换图像序列、压缩 4K 视频、优化资源文件，
            <span className="text-indigo-400 font-semibold"> 零延迟，极致性能</span>。
          </p>

          {/* 特性标签 */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm group hover:bg-blue-500/20 transition-all duration-300">
              <Zap className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-blue-300">闪电速度</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 backdrop-blur-sm group hover:bg-purple-500/20 transition-all duration-300">
              <Shield className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-purple-300">安全可靠</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm group hover:bg-emerald-500/20 transition-all duration-300">
              <Sparkles className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-emerald-300">专业品质</span>
            </div>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <SequenceToVideo />
          </div>
          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <ImageOptimizer />
          </div>
          <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <VideoCompressor />
          </div>
        </div>

        {/* 统计信息区域 */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="text-center p-6 rounded-2xl glass-hover group cursor-default">
            <div className="text-3xl md:text-4xl font-bold text-gradient mb-2">99.9%</div>
            <div className="text-sm text-slate-400 font-medium">正常运行时间</div>
          </div>
          <div className="text-center p-6 rounded-2xl glass-hover group cursor-default">
            <div className="text-3xl md:text-4xl font-bold text-gradient-emerald mb-2">10x</div>
            <div className="text-sm text-slate-400 font-medium">处理速度</div>
          </div>
          <div className="text-center p-6 rounded-2xl glass-hover group cursor-default">
            <div className="text-3xl md:text-4xl font-bold text-gradient-pink mb-2">4K</div>
            <div className="text-sm text-slate-400 font-medium">超高清支持</div>
          </div>
          <div className="text-center p-6 rounded-2xl glass-hover group cursor-default">
            <div className="text-3xl md:text-4xl font-bold text-gradient mb-2">∞</div>
            <div className="text-sm text-slate-400 font-medium">无限可能</div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 mt-24 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
                <FileVideo className="text-white w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">FFmpeg Pro</div>
                <div className="text-xs text-slate-500">Media Workstation</div>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-slate-400 text-sm mb-2">
                Powered by <span className="text-white font-semibold">FFmpeg</span> & <span className="text-white font-semibold">Node.js</span>
              </p>
              <a 
                href="https://ffmpeg.org" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-slate-500 hover:text-indigo-400 transition-colors duration-300 underline"
              >
                FFmpeg License & Documentation
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
