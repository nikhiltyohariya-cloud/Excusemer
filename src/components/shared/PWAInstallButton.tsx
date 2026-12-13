import { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isEmbeddedFrame, install } =
    usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Suppress button automatically when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install CBSE Class 12 Prep App"
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
        <span className="hidden sm:inline">Install App</span>
        <span className="sm:hidden">Install</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="CBSE 12 Prep icon"
                  className="w-8 h-8 rounded-lg shrink-0"
                />
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
                  >
                    Install CBSE 12 Prep App
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Offline-ready study companion · 2027 Boards
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-slate-700 dark:text-slate-300">
              {isIOS ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    Install on iPhone or iPad (Safari)
                  </p>
                  <ol className="space-y-2 text-xs leading-relaxed list-decimal pl-4">
                    <li>
                      Tap the{' '}
                      <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-slate-100">
                        <Share className="w-3.5 h-3.5" /> Share
                      </strong>{' '}
                      button in Safari&apos;s toolbar.
                    </li>
                    <li>
                      Scroll down and tap{' '}
                      <strong className="text-slate-900 dark:text-slate-100">
                        Add to Home Screen
                      </strong>
                      .
                    </li>
                    <li>
                      Tap <strong className="text-slate-900 dark:text-slate-100">Add</strong>{' '}
                      to launch CBSE 12 Prep like a native app with offline access.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    {isEmbeddedFrame
                      ? 'Install from Full Browser Tab'
                      : 'Install on Desktop or Android'}
                  </p>
                  <ol className="space-y-2 text-xs leading-relaxed list-decimal pl-4">
                    {isEmbeddedFrame && (
                      <li>
                        Open this app in its own browser tab (browsers restrict native app install prompts inside embedded preview frames).
                      </li>
                    )}
                    <li>
                      On <strong className="text-slate-900 dark:text-slate-100">Chrome / Edge Desktop</strong>: click the{' '}
                      <strong className="text-slate-900 dark:text-slate-100">Install App</strong>{' '}
                      icon on the right side of the address bar, or click this button in the standalone tab.
                    </li>
                    <li>
                      On <strong className="text-slate-900 dark:text-slate-100">Android Chrome</strong>: tap the menu (⋮) and choose{' '}
                      <strong className="text-slate-900 dark:text-slate-100">
                        Install app / Add to Home screen
                      </strong>
                      .
                    </li>
                  </ol>
                </div>
              )}

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5 text-xs">
                <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Works 100% Offline After First Load
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Your 60-Day Study Planner, all 330 PYQs, Topper Study Notes, Quick Capsules, scores, and PDF export stay cached on your device without needing internet.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
