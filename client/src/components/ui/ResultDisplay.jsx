import React from 'react';
import { Download, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from './Layout';

export function ResultDisplay({ result, error, onReset, loading }) {
    if (loading) {
        return (
            <div className="mt-6 rounded-2xl glass p-8 text-center animate-fade-in relative overflow-hidden">
                 {/* 背景动画 */}
                 <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-indigo-500/5 animate-shimmer"></div>
                 
                 <div className="flex justify-center mb-5 relative">
                    <div className="absolute inset-0 bg-indigo-500/30 blur-2xl rounded-full animate-pulse-slow"></div>
                    <div className="w-16 h-16 border-4 border-slate-700/50 border-t-indigo-500 rounded-full animate-spin relative z-10 shadow-lg shadow-indigo-500/20"></div>
                 </div>
                 <p className="text-base font-bold text-white mb-2 relative z-10">处理媒体文件中...</p>
                 <p className="text-sm text-slate-400 relative z-10">根据文件大小，这可能需要一些时间</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mt-6 rounded-2xl bg-gradient-to-br from-red-500/10 to-rose-500/10 border-2 border-red-500/30 p-6 flex items-start gap-4 animate-slide-up relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl"></div>
                
                <div className="relative">
                    <div className="absolute inset-0 bg-red-500/30 rounded-xl blur-md"></div>
                    <div className="relative p-3 bg-red-500/20 rounded-xl border border-red-500/30">
                        <AlertTriangle className="w-6 h-6 text-red-400" />
                    </div>
                </div>
                
                <div className="flex-1 relative z-10">
                    <h4 className="text-red-300 font-bold text-base mb-2">处理失败</h4>
                    <p className="text-red-400/90 text-sm leading-relaxed mb-4">{error}</p>
                    <button 
                        onClick={onReset} 
                        className="text-sm text-red-300 hover:text-red-200 underline font-semibold transition-colors"
                    >
                        重新尝试
                    </button>
                </div>
            </div>
        );
    }

    if (result) {
        return (
            <div className="mt-6 space-y-5 animate-slide-up">
                <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-2 border-emerald-500/30 p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
                    
                    <div className="flex items-center gap-3 mb-5 relative z-10">
                        <div className="relative">
                            <CheckCircle className="w-6 h-6 text-emerald-400" />
                            <div className="absolute inset-0 bg-emerald-400/30 rounded-full blur-md animate-pulse"></div>
                        </div>
                        <span className="text-emerald-300 font-bold text-base">处理成功</span>
                    </div>

                     {/* 预览区域 */}
                    <div className="rounded-xl overflow-hidden glass-strong relative group mb-5">
                        {result.type === 'image' && (
                             <div className="aspect-video relative flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
                                <img src={result.url} className="max-h-72 object-contain shadow-2xl rounded-lg" alt="Preview" />
                             </div>
                        )}
                        {result.type === 'video' && (
                             <video src={result.url} controls className="w-full max-h-80 bg-black" />
                        )}
                        <div className="absolute inset-0 ring-1 ring-inset ring-white/10 pointer-events-none rounded-xl"></div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <a href={result.url} download={result.filename} className="col-span-1">
                        <Button className="w-full" variant="primary">
                            <Download className="w-4 h-4" />
                            <span>下载 ({result.size})</span>
                        </Button>
                    </a>
                     <Button className="col-span-1" variant="secondary" onClick={onReset}>
                        <RefreshCw className="w-4 h-4" />
                        <span>处理新文件</span>
                    </Button>
                </div>
            </div>
        );
    }

    return null;
}
