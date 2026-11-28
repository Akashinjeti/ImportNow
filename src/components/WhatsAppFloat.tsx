import React from 'react';
import { IMPORTNOW_WHATSAPP_NUMBER } from '../utils/whatsapp';

/**
 * Fixed bottom-right circular green WhatsApp quick-chat button.
 */
export const WhatsAppFloat: React.FC = () => {
  return (
    <a
      href={`https://wa.me/${IMPORTNOW_WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ImportNow on WhatsApp"
      className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_10px_28px_rgba(37,211,102,0.4)] flex items-center justify-center transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
    >
      <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current" aria-hidden="true">
        <path d="M16.01 4C9.39 4 4 9.38 4 16c0 2.12.56 4.19 1.62 6.01L4 28l6.17-1.61A11.93 11.93 0 0 0 16.01 28C22.63 28 28 22.62 28 16S22.63 4 16.01 4zm6.96 16.95c-.29.82-1.71 1.56-2.36 1.66-.61.09-1.39.13-2.24-.14-.52-.16-1.18-.38-2.03-.75-3.57-1.54-5.9-5.13-6.08-5.37-.18-.24-1.45-1.93-1.45-3.68 0-1.75.92-2.61 1.24-2.97.33-.35.71-.44.95-.44.24 0 .47 0 .68.01.22.01.51-.08.8.61.3.71 1.01 2.46 1.1 2.64.09.18.15.39.03.62-.12.24-.18.39-.36.59-.18.21-.37.46-.53.62-.18.18-.37.37-.16.73.21.35.93 1.53 1.99 2.48 1.37 1.22 2.52 1.6 2.88 1.78.36.18.56.15.77-.09.21-.24.89-1.04 1.13-1.39.24-.36.47-.3.8-.18.33.12 2.08.98 2.43 1.16.36.18.59.27.68.42.09.15.09.86-.2 1.68z" />
      </svg>
    </a>
  );
};
