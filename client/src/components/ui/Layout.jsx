import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function GlassCard({ children, className, ...props }) {
  return (
    <div 
      className={cn(
        "glass rounded-3xl p-7 transition-all duration-500 hover:scale-[1.01]", 
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({ children, className, variant = 'primary', disabled, ...props }) {
    const variants = {
        primary: "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 text-white shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 border border-transparent font-bold",
        secondary: "glass hover:bg-slate-800/70 text-slate-200 hover:text-white border-white/10 hover:border-white/20 font-semibold",
        danger: "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 font-semibold",
    };

    return (
        <button 
            className={cn(
                "px-5 py-3 rounded-xl transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2.5 text-sm relative overflow-hidden group",
                variants[variant],
                className
            )}
            disabled={disabled}
            {...props}
        >
            {variant === 'primary' && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            )}
            <span className="relative z-10">{children}</span>
        </button>
    );
}

export function Label({ children, className }) {
    return (
        <label className={cn("block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 ml-1", className)}>
            {children}
        </label>
    );
}

export function Input({ className, ...props }) {
    return (
        <input 
            className={cn(
                "w-full bg-slate-950/70 border border-slate-700/50 rounded-xl px-4 py-3 text-slate-100 text-sm font-medium focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/30 transition-all placeholder:text-slate-600 hover:border-slate-600/70",
                className
            )} 
            {...props} 
        />
    );
}

export function Select({ className, children, ...props }) {
    return (
        <div className="relative">
            <select 
                className={cn(
                    "w-full appearance-none bg-slate-950/70 border border-slate-700/50 rounded-xl px-4 py-3 pr-10 text-slate-100 text-sm font-medium focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer hover:border-slate-600/70",
                    className
                )} 
                {...props} 
            >
                {children}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
            </div>
        </div>
    );
}
