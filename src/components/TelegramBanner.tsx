import React from 'react';
import { MessageCircle } from 'lucide-react';

const TelegramBanner: React.FC = () => {
  return (
    <a 
      href="https://t.me/uz_kiss" 
      target="_blank" 
      rel="noopener noreferrer"
      className="bg-cyan-400 text-white rounded p-3 mb-4 flex items-center justify-center gap-2 hover:bg-cyan-500 transition-colors cursor-pointer block"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="font-medium text-sm">Подпишитесь на наш Telegram</span>
    </a>
  );
};

export default TelegramBanner;