import React, { useState, useEffect } from 'react';
import { Download, Smartphone, X, Sparkles } from 'lucide-react';

export default function PWAInstallBanner({ onOpenInstallModal, isStandalone }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if already running as installed standalone app
    if (isStandalone) {
      setIsVisible(false);
      return;
    }

    // Check if user dismissed recently in this session
    const dismissed = sessionStorage.getItem('pwa_banner_dismissed');
    if (!dismissed) {
      // Delay showing banner slightly for smooth UX
      const timer = setTimeout(() => setIsVisible(true), 2500);
      return () => clearTimeout(timer);
    }
  }, [isStandalone]);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('pwa_banner_dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 animate-bounce-in">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#141e33] to-[#0f172a] border border-emerald-500/40 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 shadow-glow-green">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 p-0.5 shrink-0 flex items-center justify-center">
            <div className="w-full h-full bg-[#0b0f19] rounded-[10px] flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
              <span>Install Macro Tracker</span>
              <span className="text-[10px] text-emerald-400 font-normal border border-emerald-500/30 px-1 rounded">Free PWA</span>
            </h4>
            <p className="text-[11px] text-slate-400 truncate">Add to phone for offline full-screen mode</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onOpenInstallModal}
            className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs rounded-xl transition shadow-glow-green"
          >
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
