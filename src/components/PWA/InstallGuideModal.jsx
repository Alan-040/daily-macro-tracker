import React from 'react';
import { X, Smartphone, Download, Share, MoreVertical, PlusSquare, CheckCircle, ShieldCheck } from 'lucide-react';

export default function InstallGuideModal({ isOpen, onClose, onInstallClick, isInstallPromptAvailable }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123C32]/65 dark:bg-[#123C32]/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] border border-[#123C32]/25 dark:border-[#F5F7F2]/25 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 flex items-center justify-between bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.05]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Install Mobile App</h3>
              <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">Download for free on Android & iPhone (No App Store needed)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#123C32]/75 dark:text-[#F5F7F2]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          
          {/* Quick One-Click Button for Chrome / Android if prompt is active */}
          {isInstallPromptAvailable && (
            <div className="p-4 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2]/[0.08] border border-[#C6FF4D]/50 text-center space-y-2">
              <span className="text-xs text-[#C6FF4D] font-semibold block">Browser ready for instant install:</span>
              <button
                onClick={() => {
                  onInstallClick();
                  onClose();
                }}
                className="w-full py-2.5 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] font-extrabold text-sm rounded-xl transition shadow-glow-lime flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 stroke-[3]" />
                Install Daily Macro Tracker Now
              </button>
            </div>
          )}

          {/* Android Chrome Instructions */}
          <div className="p-4 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32]/15 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#C6FF4D] text-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D] flex items-center justify-center font-bold text-xs">
                A
              </div>
              <h4 className="text-sm font-bold">Android (Google Chrome)</h4>
            </div>

            <ol className="text-xs text-[#F5F7F2]/90 dark:text-[#123C32]/85 space-y-2 pl-2">
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">1.</span>
                <span>Open this link in <strong>Google Chrome</strong> on your Android phone.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">2.</span>
                <span className="flex items-center gap-1 flex-wrap">
                  Tap the Chrome menu button <MoreVertical className="w-3.5 h-3.5 inline" /> in the top-right corner.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">3.</span>
                <span>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">4.</span>
                <span>Tap <strong>Install</strong>. The app icon appears on your home screen and launches without browser bars!</span>
              </li>
            </ol>
          </div>

          {/* iPhone Safari Instructions */}
          <div className="p-4 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32]/15 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#C6FF4D] text-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D] flex items-center justify-center font-bold text-xs">
                iOS
              </div>
              <h4 className="text-sm font-bold">iPhone / iPad (Apple Safari)</h4>
            </div>

            <ol className="text-xs text-[#F5F7F2]/90 dark:text-[#123C32]/85 space-y-2 pl-2">
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">1.</span>
                <span>Open this link in <strong>Safari</strong> on your iPhone.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">2.</span>
                <span className="flex items-center gap-1 flex-wrap">
                  Tap the <strong>Share</strong> button <Share className="w-3.5 h-3.5 inline" /> at the bottom toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">3.</span>
                <span className="flex items-center gap-1 flex-wrap">
                  Scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare className="w-3.5 h-3.5 inline" />.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-[#C6FF4D] dark:text-[#123C32] font-bold shrink-0">4.</span>
                <span>Tap <strong>Add</strong> in the top-right corner. The app will launch as a full-screen native standalone app!</span>
              </li>
            </ol>
          </div>

          {/* Benefits summary */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#123C32] dark:text-[#F5F7F2]/85 pt-1">
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-[#123C32]/[0.06] dark:bg-[#F5F7F2]/[0.08] border border-[#123C32]/15 dark:border-[#F5F7F2]/15">
              <CheckCircle className="w-3.5 h-3.5 text-[#123C32] dark:text-[#C6FF4D] shrink-0" />
              <span>Works 100% Offline</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-[#123C32]/[0.06] dark:bg-[#F5F7F2]/[0.08] border border-[#123C32]/15 dark:border-[#F5F7F2]/15">
              <ShieldCheck className="w-3.5 h-3.5 text-[#123C32] dark:text-[#C6FF4D] shrink-0" />
              <span>Full-screen, No address bar</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15 bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.04] text-center">
          <button
            onClick={onClose}
            className="w-full py-2 bg-[#123C32]/10 hover:bg-[#123C32]/20 text-[#123C32] dark:bg-[#F5F7F2]/15 dark:hover:bg-[#F5F7F2]/25 dark:text-[#F5F7F2] text-xs font-semibold rounded-xl transition"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
}
