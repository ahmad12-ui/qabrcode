import { X, Download, Printer, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface QrDisplayProps {
  qrUrl: string;
  shortCode: string;
  graveName: string;
  onClose: () => void;
}

export function QrDisplay({ qrUrl, shortCode, graveName, onClose }: QrDisplayProps) {
  const downloadPng = () => {
    const link = document.createElement('a');
    link.href = `/api/v1/graves/${shortCode}/qr/download?format=png`;
    link.download = `qabrcode-${shortCode}.png`;
    link.click();
  };

  const downloadSvg = () => {
    const link = document.createElement('a');
    link.href = `/api/v1/graves/${shortCode}/qr/download?format=svg`;
    link.download = `qabrcode-${shortCode}.svg`;
    link.click();
  };

  const share = async () => {
    const url = `${window.location.origin}/g/${shortCode}`;
    if (navigator.share) {
      await navigator.share({ title: `${graveName} – QabrCode`, url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl animate-slide-up"
        style={{ background: 'white' }}
      >
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center justify-between border-b"
          style={{ borderColor: 'var(--color-cream-200)' }}
        >
          <div>
            <h2 className="font-bold text-lg" style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}>
              QR Code
            </h2>
            <p className="text-xs" style={{ color: 'var(--color-stone-400)' }}>
              Place this at the graveside
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* QR Code display */}
        <div className="p-8 flex flex-col items-center">
          <div
            className="p-4 rounded-2xl mb-4 shadow-inner"
            style={{ background: 'var(--color-cream-100)', border: '2px solid var(--color-cream-300)' }}
          >
            <img
              src={qrUrl}
              alt={`QR code for ${graveName}`}
              className="w-52 h-52 rounded-lg"
            />
          </div>

          {/* Name and code */}
          <h3
            className="text-xl font-bold text-center mb-1"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-stone-800)' }}
          >
            {graveName}
          </h3>
          <div
            className="text-sm font-mono px-3 py-1 rounded-full"
            style={{ background: 'var(--color-cream-200)', color: 'var(--color-stone-600)' }}
          >
            {shortCode}
          </div>

          {/* URL */}
          <div
            className="mt-3 text-xs text-center px-3 py-1.5 rounded-lg w-full"
            style={{ background: 'var(--color-cream-100)', color: 'var(--color-stone-500)' }}
          >
            qabrcode.com/g/{shortCode}
          </div>

          {/* Info */}
          <p className="text-xs text-center mt-4 leading-relaxed" style={{ color: 'var(--color-stone-400)' }}>
            High error-correction QR code · Weather-resistant · Scan to visit memorial page
          </p>
        </div>

        {/* Actions */}
        <div
          className="px-5 py-4 border-t grid grid-cols-3 gap-2"
          style={{ borderColor: 'var(--color-cream-200)' }}
        >
          <button
            onClick={downloadPng}
            className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-gray-50 transition-colors text-xs"
            style={{ color: 'var(--color-stone-600)' }}
          >
            <Download size={18} />
            PNG
          </button>
          <button
            onClick={downloadSvg}
            className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-gray-50 transition-colors text-xs"
            style={{ color: 'var(--color-stone-600)' }}
          >
            <Printer size={18} />
            SVG
          </button>
          <button
            onClick={share}
            className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-gray-50 transition-colors text-xs"
            style={{ color: 'var(--color-stone-600)' }}
          >
            <Share2 size={18} />
            Share
          </button>
        </div>

        {/* Print tip */}
        <div
          className="px-5 py-3 text-xs text-center"
          style={{ background: 'var(--color-primary-700)', color: 'white' }}
        >
          💡 Print on waterproof material for outdoor use · Min. 5×5 cm recommended
        </div>
      </div>
    </div>
  );
}
