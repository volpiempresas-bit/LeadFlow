
import React from 'react';
import { MessageCircle } from 'lucide-react';
import { DEFAULT_WHATSAPP_MESSAGE } from '../constants';

interface WhatsAppButtonProps {
  phone: string;
  name: string;
  className?: string;
  showText?: boolean;
  customMessage?: string;
}

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ 
  phone, 
  name, 
  className = "", 
  showText = true,
  customMessage
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanPhone = phone.replace(/\D/g, '');
    const messageTemplate = customMessage || DEFAULT_WHATSAPP_MESSAGE;
    const message = messageTemplate.replace(/{Nome}/g, name);
    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
    window.open(url, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center gap-2 bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-md active:scale-95 ${className}`}
    >
      <MessageCircle size={18} />
      {showText && <span className="font-bold uppercase tracking-widest text-[10px]">WhatsApp</span>}
    </button>
  );
};

export default WhatsAppButton;