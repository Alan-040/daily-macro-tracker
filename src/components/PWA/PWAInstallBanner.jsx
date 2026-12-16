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
      <div className="p-4 rounded-2xl bg-[#123C32] border border-[#C6FF4D]/60 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 shadow-glow-lime">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#123C32] border border-[#C6FF4D]/60 p-1 shrink-0 flex items-center justify-center">
            <img
              src="/macro-pulse-mark.png"
              alt="Macro Pulse Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-[#F5F7F2] flex items-center gap-1.5 truncate">
              <span>Install Macro Tracker</span>
              <span className="text-[10px] text-[#C6FF4D] font-semibold border border-[#C6FF4D]/40 px-1 rounded">Free PWA</span>
            </h4>
            <p className="text-[11px] text-[#F5F7F2]/75 truncate">Add to phone for offline full-screen mode</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onOpenInstallModal}
            className="px-3 py-1.5 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] font-extrabold text-xs rounded-xl transition shadow-glow-lime"
          >
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="p-1 text-[#F5F7F2]/75 hover:text-[#123C32] rounded-lg hover:bg-[#C6FF4D] transition"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
