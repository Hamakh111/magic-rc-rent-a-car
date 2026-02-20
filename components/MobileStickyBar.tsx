import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../constants';
import { useLocation } from 'react-router-dom';

const MobileStickyBar: React.FC = () => {
  const location = useLocation();

  if (location.pathname === '/reservation' || location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[45] bg-white/95 backdrop-blur-xl border-t border-gray-100 p-3 md:hidden flex gap-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      {/* Top gradient strip */}
      <div className="absolute top-0 left-0 right-0 h-[2px] gradient-burgundy"></div>

      <a
        href={`tel:${COMPANY_INFO.phone1}`}
        className="flex-1 bg-gradient-to-r from-gray-900 to-black text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg text-sm uppercase tracking-widest active:scale-95 transform transition-all hover:shadow-xl"
        aria-label="Call Us"
      >
        <Phone size={18} />
        Call
      </a>
      <a
        href={COMPANY_INFO.whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg text-sm uppercase tracking-widest active:scale-95 transform transition-all hover:shadow-xl"
        aria-label="WhatsApp Us"
      >
        <MessageCircle size={18} />
        WhatsApp
      </a>
    </div>
  );
};

export default MobileStickyBar;