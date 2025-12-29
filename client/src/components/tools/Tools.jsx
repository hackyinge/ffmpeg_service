import React, { useState } from 'react';
import axios from 'axios';
import { Video, FileVideo, Image, Settings } from 'lucide-react';
import { GlassCard, Button, Label, Select, Input } from '../ui/Layout';
import { FileUpload } from '../ui/FileUpload';
import { ResultDisplay } from '../ui/ResultDisplay';

export function SequenceToVideo() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    
    // Params
    const [format, setFormat] = useState('mp4');
    const [fps, setFps] = useState(30);
    const [quality, setQuality] = useState('high');

    const handleReset = () => {
        setFile(null);
        setResult(null);
        setError(null);
    };

    const handleSubmit = async () => {
        if (!file) return;
        setLoading(true); setError(null);
        
        const fd = new FormData();
        fd.append('file', file);
        fd.append('format', format);
        fd.append('fps', fps);
        fd.append('quality', quality);

        try {
            const resp = await axios.post('/convert/images-to-video', fd, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([resp.data]));
            setResult({
                type: 'video',
                url,
                filename: format === 'webm-alpha' ? 'video.webm' : 'video.mp4',
                size: (resp.data.size / 1024 / 1024).toFixed(2) + ' MB'
            });
        } catch (e) {
            setError("Conversion failed. Check your zip file.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <GlassCard className="h-full flex flex-col glass-hover group relative overflow-hidden">
            {/* 背景渐变装饰 */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500 -z-10"></div>
            
            <div className="flex items-start gap-4 mb-6">
                 <div className="relative">
                     <div className="absolute inset-0 bg-blue-500/30 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                     <div className="relative p-4 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-2xl border border-blue-500/20 group-hover:border-blue-400/40 transition-all duration-300">
                        <Video className="w-7 h-7 text-blue-400 group-hover:scale-110 transition-transform duration-300" />
                     </div>
                 </div>
                 <div className="flex-1">
                     <h3 className="text-xl font-black text-white font-heading group-hover:text-gradient transition-all duration-300">Sequence to Video</h3>
                     <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">将图像序列 (ZIP) 转换为高质量视频</p>
                 </div>
            </div>

            <div className="flex-1 space-y-5">
                <FileUpload accept=".zip" label="Upload Sequence (.zip)" onChange={(e) => setFile(e.target.files[0])} />
                
                {file && !result && !loading && (
                    <div className="animate-fade-in space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Format</Label>
                                <Select value={format} onChange={e => setFormat(e.target.value)}>
                                    <option value="mp4">MP4 (H.264)</option>
                                    <option value="webm-alpha">Diff. Transparency (WebM)</option>
                                </Select>
                            </div>
                            <div>
                                <Label>FPS</Label>
                                <Input type="number" value={fps} onChange={e => setFps(e.target.value)} min="1" max="120" />
                            </div>
                        </div>
                         <div>
                            <Label>Quality Preset</Label>
                            <Select value={quality} onChange={e => setQuality(e.target.value)}>
                                <option value="high">Premium (High Bitrate)</option>
                                <option value="medium">Balanced</option>
                                <option value="low">Compact Size</option>
                            </Select>
                        </div>
                        <Button className="w-full mt-2" onClick={handleSubmit}>Start Conversion</Button>
                    </div>
                )}
                
                <ResultDisplay result={result} error={error} loading={loading} onReset={handleReset} />
            </div>
        </GlassCard>
    );
}

export function ImageOptimizer() {
     const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    
    const [format, setFormat] = useState('webp');
    const [quality, setQuality] = useState(80);

    const handleSubmit = async () => {
         if (!file) return;
        setLoading(true); setError(null);
        
        const fd = new FormData();
        fd.append('image', file);
        fd.append('format', format);
        fd.append('quality', quality);

        try {
            const resp = await axios.post('/tool/compress-image', fd, { responseType: 'blob' });
            setResult({
                type: 'image',
                url: window.URL.createObjectURL(new Blob([resp.data])),
                filename: `image.${format}`,
                size: (resp.data.size / 1024).toFixed(2) + ' KB'
            });
        } catch (e) {
            setError("Image processing failed.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <GlassCard className="h-full flex flex-col glass-hover group relative overflow-hidden">
            {/* 背景渐变装饰 */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl group-hover:bg-pink-500/20 transition-all duration-500 -z-10"></div>
            
            <div className="flex items-start gap-4 mb-6">
                 <div className="relative">
                     <div className="absolute inset-0 bg-pink-500/30 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                     <div className="relative p-4 bg-gradient-to-br from-pink-500/20 to-rose-600/20 rounded-2xl border border-pink-500/20 group-hover:border-pink-400/40 transition-all duration-300">
                        <Image className="w-7 h-7 text-pink-400 group-hover:scale-110 transition-transform duration-300" />
                     </div>
                 </div>
                 <div className="flex-1">
                     <h3 className="text-xl font-black text-white font-heading group-hover:text-gradient-pink transition-all duration-300">Image Optimizer</h3>
                     <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">转换并压缩图像，优化文件大小</p>
                 </div>
            </div>
            
             <div className="flex-1 space-y-5">
                <FileUpload accept="image/*" label="Upload Image" onChange={(e) => setFile(e.target.files[0])} />
                
                {file && !result && !loading && (
                    <div className="animate-fade-in space-y-4">
                        <div>
                             <Label>Target Format</Label>
                             <Select value={format} onChange={e => setFormat(e.target.value)}>
                                <option value="webp">WebP (Modern)</option>
                                <option value="jpeg">JPEG</option>
                                <option value="png">PNG</option>
                             </Select>
                        </div>
                        <div>
                            <Label>Quality: <span className="text-indigo-400">{quality}%</span></Label>
                            <input 
                                type="range" min="10" max="100" value={quality} 
                                onChange={e => setQuality(e.target.value)}
                                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                        </div>
                        <Button className="w-full mt-2" onClick={handleSubmit}>Optimize</Button>
                    </div>
                )}

                <ResultDisplay result={result} error={error} loading={loading} onReset={() => { setFile(null); setResult(null); }} />
             </div>
        </GlassCard>
    )
}

export function VideoCompressor() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null); 
    const [crf, setCrf] = useState(28);

    const handleSubmit = async () => {
         if (!file) return;
        setLoading(true); setError(null);
        const fd = new FormData();
        fd.append('media', file);
        fd.append('crf', crf);
        try {
            const resp = await axios.post('/tool/compress', fd, { responseType: 'blob' });
            setResult({
                type: 'video',
                url: window.URL.createObjectURL(new Blob([resp.data])),
                filename: 'compressed.mp4',
                size: (resp.data.size / 1024 / 1024).toFixed(2) + ' MB'
            });
        } catch(e) { setError("Compression failed."); }
        finally { setLoading(false); }
    }

    return (
        <GlassCard className="h-full flex flex-col glass-hover group relative overflow-hidden">
            {/* 背景渐变装饰 */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-500 -z-10"></div>
            
            <div className="flex items-start gap-4 mb-6">
                 <div className="relative">
                     <div className="absolute inset-0 bg-emerald-500/30 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                     <div className="relative p-4 bg-gradient-to-br from-emerald-500/20 to-teal-600/20 rounded-2xl border border-emerald-500/20 group-hover:border-emerald-400/40 transition-all duration-300">
                        <Settings className="w-7 h-7 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                     </div>
                 </div>
                 <div className="flex-1">
                     <h3 className="text-xl font-black text-white font-heading group-hover:text-gradient-emerald transition-all duration-300">Video Compressor</h3>
                     <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">智能 H.264 压缩，保持高质量</p>
                 </div>
            </div>
             
             <div className="flex-1 space-y-5">
                <FileUpload accept="video/*" label="Upload Video" onChange={(e) => setFile(e.target.files[0])} />
                
                {file && !result && !loading && (
                    <div className="animate-fade-in space-y-4">
                        <div>
                            <Label>Compression Level (CRF): <span className="text-emerald-400">{crf}</span></Label>
                             <div className="flex items-center gap-3">
                                <span className="text-xs text-slate-500">Quality</span>
                                <input 
                                    type="range" min="18" max="51" value={crf} 
                                    onChange={e => setCrf(e.target.value)}
                                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                                <span className="text-xs text-slate-500">Size</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1 text-center">Lower CRF = Better Quality | Higher CRF = Smaller Size</p>
                        </div>
                        <Button className="w-full mt-2" onClick={handleSubmit}>Compress</Button>
                    </div>
                )}
                 <ResultDisplay result={result} error={error} loading={loading} onReset={() => { setFile(null); setResult(null); }} />
             </div>
        </GlassCard>
    )
}
