import { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isEmbeddedFrame, install } =
    usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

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
        aria-label="Install VENI•VIDI•VICI App"
        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#2B060B] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#FBF5E9] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
        <span className="hidden sm:inline">Install App</span>
        <span className="sm:hidden">Install</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306]">
              <div className="flex items-center gap-3">
                <img
                  src="/logo-square.png"
                  alt="VENI•VIDI•VICI app icon"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-lg border border-[#D4AF37]/40 object-cover shrink-0"
                />
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="font-display text-sm font-bold tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158]"
                  >
                    VENI•VIDI•VICI
                  </h2>
                  <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                    Install offline-ready study app · Android &amp; iOS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C3B40] dark:text-[#D5BFA8] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-[#38161B] dark:text-[#EADAC7]">
              {isIOS ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                    Install on iPhone or iPad (Safari)
                  </p>
                  <ol className="space-y-2 text-xs leading-relaxed list-decimal pl-4">
                    <li>
                      Tap the{' '}
                      <strong className="inline-flex items-center gap-1 text-[#1F080C] dark:text-[#FBF5E9]">
                        <Share className="w-3.5 h-3.5" /> Share
                      </strong>{' '}
                      button in Safari&apos;s toolbar.
                    </li>
                    <li>
                      Scroll down and tap{' '}
                      <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
                        Add to Home Screen
                      </strong>
                      .
                    </li>
                    <li>
                      Tap{' '}
                      <strong className="text-[#1F080C] dark:text-[#FBF5E9]">Add</strong> to
                      launch VENI•VIDI•VICI full-screen offline.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                    {isEmbeddedFrame
                      ? 'Install from Full Browser Tab'
                      : 'Install on Android or Desktop'}
                  </p>
                  <ol className="space-y-2 text-xs leading-relaxed list-decimal pl-4">
                    {isEmbeddedFrame && (
                      <li>
                        Open this app in its own browser tab (embedded preview frames block browser install prompts).
                      </li>
                    )}
                    <li>
                      On <strong className="text-[#1F080C] dark:text-[#FBF5E9]">Android Chrome</strong>: tap the menu (⋮) and choose{' '}
                      <strong className="text-[#1F080C] dark:text-[#FBF5E9]">
                        Install app / Add to Home screen
                      </strong>
                      .
                    </li>
                    <li>
                      On <strong className="text-[#1F080C] dark:text-[#FBF5E9]">Desktop Chrome / Edge</strong>: click the Install icon in the address bar.
                    </li>
                  </ol>
                </div>
              )}

              <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1.5 text-xs">
                <div className="font-semibold text-[#1F080C] dark:text-[#FBF5E9] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  100% Offline &amp; APK-Ready Manifest
                </div>
                <p className="text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
                  Your Board 2027 countdown, PYQ papers, study planner, focus timer logs, streaks, and English Grammar mastery stay saved locally on your device.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#E5D8C5] dark:border-[#D4AF37]/20 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-semibold transition-colors cursor-pointer"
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
