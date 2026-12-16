import React from 'react';
import { X, Smartphone, Download, Share, MoreVertical, PlusSquare, CheckCircle, ShieldCheck } from 'lucide-react';

export default function InstallGuideModal({ isOpen, onClose, onInstallClick, isInstallPromptAvailable }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-white">Install Mobile App</h3>
              <p className="text-xs text-slate-400">Download for free on Android & iPhone (No App Store needed)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          
          {/* Quick One-Click Button for Chrome / Android if prompt is active */}
          {isInstallPromptAvailable && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 text-center space-y-2">
              <span className="text-xs text-emerald-300 font-semibold block">Browser ready for instant install:</span>
              <button
                onClick={() => {
                  onInstallClick();
                  onClose();
                }}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm rounded-xl transition shadow-glow-green flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 stroke-[3]" />
                Install Daily Macro Tracker Now
              </button>
            </div>
          )}

          {/* Android Chrome Instructions */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-xs">
                A
              </div>
              <h4 className="text-sm font-bold text-white">Android (Google Chrome)</h4>
            </div>

            <ol className="text-xs text-slate-300 space-y-2 pl-2">
              <li className="flex items-start gap-2">
                <span className="font-mono text-emerald-400 font-bold shrink-0">1.</span>
                <span>Open this link in <strong>Google Chrome</strong> on your Android phone.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-emerald-400 font-bold shrink-0">2.</span>
                <span className="flex items-center gap-1 flex-wrap">
                  Tap the Chrome menu button <MoreVertical className="w-3.5 h-3.5 text-slate-400 inline" /> in the top-right corner.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-emerald-400 font-bold shrink-0">3.</span>
                <span>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-emerald-400 font-bold shrink-0">4.</span>
                <span>Tap <strong>Install</strong>. The app icon appears on your home screen and launches without browser bars!</span>
              </li>
            </ol>
          </div>

          {/* iPhone Safari Instructions */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center font-bold text-xs">
                iOS
              </div>
              <h4 className="text-sm font-bold text-white">iPhone / iPad (Apple Safari)</h4>
            </div>

            <ol className="text-xs text-slate-300 space-y-2 pl-2">
              <li className="flex items-start gap-2">
                <span className="font-mono text-sky-400 font-bold shrink-0">1.</span>
                <span>Open this link in <strong>Safari</strong> on your iPhone.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-sky-400 font-bold shrink-0">2.</span>
                <span className="flex items-center gap-1 flex-wrap">
                  Tap the <strong>Share</strong> button <Share className="w-3.5 h-3.5 text-sky-400 inline" /> at the bottom toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-sky-400 font-bold shrink-0">3.</span>
                <span className="flex items-center gap-1 flex-wrap">
                  Scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare className="w-3.5 h-3.5 text-slate-400 inline" />.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-sky-400 font-bold shrink-0">4.</span>
                <span>Tap <strong>Add</strong> in the top-right corner. The app will launch as a full-screen native standalone app!</span>
              </li>
            </ol>
          </div>

          {/* Benefits summary */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-900/40 border border-slate-800/60">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Works 100% Offline</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-900/40 border border-slate-800/60">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Full-screen, No address bar</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 text-center">
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
}
