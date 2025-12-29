import React from 'react';
import { Layers, ExternalLink } from 'lucide-react';

export function Header({ status }) {
    return (
        <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#0a0e1a]/90 border-b border-white/10 shadow-lg shadow-black/5">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                {/* Logo 区域 */}
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-900/30 group-hover:scale-105 transition-transform duration-300">
                            <Layers className="text-white w-6 h-6" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-xl font-black font-heading text-white leading-none tracking-tight">
                            FFmpeg <span className="text-gradient">Pro</span>
                        </h1>
                        <p className="text-[10px] text-slate-400 font-bold tracking-widest mt-0.5 uppercase">
                            Media Workstation
                        </p>
                    </div>
                </div>
                
                {/* 右侧操作区 */}
                <div className="flex items-center gap-4">
                    {/* 状态指示器 */}
                    <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-xl glass border-white/10 backdrop-blur-sm group hover:border-white/20 transition-all duration-300">
                        <div className="relative">
                            <div className={`w-2.5 h-2.5 rounded-full ${status === 'Online' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                            {status === 'Online' && (
                                <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
                            )}
                        </div>
                        <span className={`text-xs font-bold uppercase tracking-wider ${status === 'Online' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {status}
                        </span>
                    </div>

                    {/* 文档链接 */}
                    <a 
                        href="/api-docs" 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white transition-all duration-300 group"
                    >
                        <span className="text-sm font-semibold">文档</span>
                        <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                    </a>
                </div>
            </div>
        </header>
    );
}
