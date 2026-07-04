import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'error', onClose }) {
  // Auto-close toast after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [message, type, onClose]);

  const iconMap = {
    error: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    success: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-indigo-400 shrink-0" />
  };

  const borderGlowMap = {
    error: 'border-rose-500/30 shadow-rose-950/20 bg-slate-900/90 text-rose-200',
    success: 'border-emerald-500/30 shadow-emerald-950/20 bg-slate-900/90 text-emerald-200',
    info: 'border-indigo-500/30 shadow-indigo-950/20 bg-slate-900/90 text-indigo-200'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, x: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95, transition: { duration: 0.15 } }}
      className={`fixed top-6 right-6 z-[9999] flex items-center gap-3.5 px-4 py-3.5 rounded-xl border backdrop-blur-xl shadow-2xl max-w-sm w-full md:w-[360px] ${borderGlowMap[type]}`}
    >
      {iconMap[type]}
      <div className="flex-1">
        <p className="text-xs font-semibold leading-relaxed">{message}</p>
      </div>
      <button 
        onClick={onClose} 
        className="p-1 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
