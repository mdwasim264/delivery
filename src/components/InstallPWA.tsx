import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';

const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    });

    window.addEventListener('appinstalled', () => {
      setShowBanner(false);
      setDeferredPrompt(null);
    });
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowBanner(false);
    }
  };

  if (!showBanner) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-[100] animate-in slide-in-from-top duration-500">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border-2 border-[#FF6B00] p-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-[#FF6B00] rounded-xl flex items-center justify-center flex-shrink-0">
          <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-sm text-gray-800 dark:text-white">Install Dipraj App</h4>
          <p className="text-[10px] text-gray-500">Fast access to your orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleInstall}
            className="bg-[#FF6B00] hover:bg-[#e66000] text-white text-xs font-bold h-9 px-4 rounded-xl"
          >
            INSTALL
          </Button>
          <button onClick={() => setShowBanner(false)} className="text-gray-400 p-1">
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallPWA;