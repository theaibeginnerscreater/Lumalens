import {Download, Share, PlusSquare, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#F5B700] px-4 py-2 text-xs font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#32323A] bg-[#141417] px-3.5 py-2 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-[#F5B700]/60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
          <span>Add to iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#26262B] bg-[#141417] p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 id="ios-install-title" className="text-lg font-semibold text-[#F5F5F7]">
                  Install on iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#9A9AA3] transition-colors hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
                  aria-label="Close install instructions"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#9A9AA3]">
                Keep LumaLens offline on your Home Screen so it launches full screen like a native camera app.
              </p>
              <ol className="mt-5 space-y-3 text-sm text-[#F5F5F7]">
                <li className="flex items-center gap-3 rounded-xl bg-[#0A0A0B] p-3">
                  <Share className="h-4 w-4 shrink-0 text-[#F5B700]" aria-hidden="true" />
                  <span>Tap the Share icon in Safari</span>
                </li>
                <li className="flex items-center gap-3 rounded-xl bg-[#0A0A0B] p-3">
                  <PlusSquare className="h-4 w-4 shrink-0 text-[#F5B700]" aria-hidden="true" />
                  <span>Select Add to Home Screen</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#F5B700] text-sm font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
