import React, { useRef, useState } from 'react';
import { Upload, File, X, CheckCircle2 } from 'lucide-react';
import { cn } from './Layout';

export function FileUpload({ accept, onChange, label, className }) {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState(null);
    const inputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragging(true);
        } else if (e.type === "dragleave") {
            setIsDragging(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const selectedFile = e.dataTransfer.files[0];
            setFile(selectedFile);
            onChange({ target: { files: [selectedFile] } }); // Mimic event
        }
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            onChange(e);
        }
    };

    const clearFile = (e) => {
        e.stopPropagation();
        setFile(null);
        onChange({ target: { files: [] } });
        if (inputRef.current) inputRef.current.value = '';
    };

    return (
        <div className={className}>
            {!file ? (
                <div 
                    className={cn(
                        "relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-500 p-10 text-center",
                        isDragging 
                            ? "border-indigo-400 bg-indigo-500/20 scale-[1.02] shadow-lg shadow-indigo-500/20" 
                            : "border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-800/40 bg-slate-900/30 hover:shadow-lg hover:shadow-indigo-500/5"
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept={accept}
                        onChange={handleChange}
                        className="hidden"
                    />
                    
                    {/* 上传图标 */}
                    <div className="relative mb-4 inline-block">
                        <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                        <div className="relative p-4 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl border border-indigo-500/30 group-hover:border-indigo-400/50 transition-all duration-300 group-hover:scale-110">
                            <Upload className={cn(
                                "w-8 h-8 text-indigo-400 transition-all duration-300",
                                isDragging && "scale-110 text-indigo-300"
                            )} />
                        </div>
                    </div>

                    {/* 文字提示 */}
                    <p className="text-base font-semibold text-slate-200 group-hover:text-white transition-colors mb-2">
                        {isDragging ? "释放以上传文件" : (label || "点击上传或拖拽文件至此")}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">
                        {accept ? `支持格式: ${accept.split(',').join(' · ')}` : '支持所有文件格式'}
                    </p>
                </div>
            ) : (
                <div className="relative group overflow-hidden rounded-2xl border-2 border-indigo-500/40 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-5 flex items-center gap-4 transition-all hover:border-indigo-400/60 hover:shadow-lg hover:shadow-indigo-500/20 animate-slide-up">
                    {/* 背景装饰 */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"></div>
                    
                    {/* 文件图标 */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-indigo-500/30 rounded-xl blur-md"></div>
                        <div className="relative p-3 bg-gradient-to-br from-indigo-500/30 to-purple-500/30 rounded-xl border border-indigo-400/30">
                            <File className="w-6 h-6 text-indigo-300" />
                        </div>
                    </div>

                    {/* 文件信息 */}
                    <div className="flex-1 min-w-0 relative z-10">
                        <p className="text-sm font-bold text-white truncate mb-1">{file.name}</p>
                        <p className="text-xs text-indigo-300 font-semibold">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex items-center gap-3 relative z-10">
                        <div className="relative">
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            <div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-md animate-pulse"></div>
                        </div>
                        <button 
                            onClick={clearFile}
                            className="p-2 hover:bg-red-500/20 rounded-xl text-slate-400 hover:text-red-400 transition-all duration-300 hover:scale-110 active:scale-95"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
