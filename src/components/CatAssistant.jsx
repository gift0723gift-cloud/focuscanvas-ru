import React, { useState } from 'react';
import { Heart } from 'lucide-react';

const PURR_MESSAGES = [
  "Мурр... Ты сегодня невероятно продуктивна! 🐾",
  "Время сделать паузу и потянуться, как котик 🐈",
  "Все дела подождут, котики разрешают выпить кофе ☕",
  "Мяу! Не забудь улыбнуться, у тебя всё под контролем 🌸",
  "Лапки устали? Сделай глубокий вдох и выдох 🤎",
  "Ты — главное украшение этого дня ✨",
  "Планы планами, а погладить котика — по расписанию! 🐾"
];

export const CatAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState(PURR_MESSAGES[0]);

  const handleCatClick = () => {
    if (!isOpen) {
      const randomMsg = PURR_MESSAGES[Math.floor(Math.random() * PURR_MESSAGES.length)];
      setMessage(randomMsg);
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className="fixed bottom-24 right-5 z-40 flex flex-col items-end pointer-events-auto">
      <style>
        {`
          @keyframes catBreathe {
            0%, 100% { transform: scaleY(1) translateY(0); }
            50% { transform: scaleY(1.03) translateY(-1px); }
          }
          @keyframes tailWag {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(15deg); }
          }
          @keyframes earTwitch {
            0%, 100% { transform: rotate(0deg); }
            10%, 30% { transform: rotate(-5deg); }
            20% { transform: rotate(5deg); }
          }
          @keyframes floatZzz {
            0% { opacity: 0; transform: translateY(0) scale(0.8) rotate(-10deg); }
            50% { opacity: 1; }
            100% { opacity: 0; transform: translateY(-20px) scale(1.2) rotate(10deg); }
          }
          .animate-cat-breathe { animation: catBreathe 3s ease-in-out infinite; transform-origin: center bottom; }
          .animate-tail-wag { animation: tailWag 2s ease-in-out infinite; transform-origin: 80px 80px; }
          .animate-ear-twitch { animation: earTwitch 4s ease-in-out infinite; transform-origin: bottom center; }
          .animate-float-zzz { animation: floatZzz 2.5s infinite linear; }
          .animate-float-zzz-delayed { animation: floatZzz 2.5s infinite linear 1.2s; }
        `}
      </style>

      {isOpen && (
        <div className="mb-3 max-w-[240px] rounded-3xl bg-[#1b1b24]/95 backdrop-blur-md border border-pink-500/40 p-3.5 shadow-[0_10px_40px_-10px_rgba(244,114,182,0.3)] text-xs text-stone-200 animate-in fade-in slide-in-from-bottom-4 origin-bottom-right">
          <div className="flex items-center gap-1.5 text-pink-400 font-bold mb-1.5 text-[13px]">
            <Heart size={14} className="fill-pink-400 animate-pulse" /> Ивушкин котик
          </div>
          <p className="leading-relaxed text-stone-300 font-medium">{message}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleCatClick}
        className={`relative flex h-16 w-16 items-center justify-center rounded-full bg-[#15151e] border-2 transition-all duration-300 shadow-2xl group ${
          isOpen ? 'border-pink-400 shadow-[0_0_20px_rgba(244,114,182,0.4)] scale-105' : 'border-stone-800 hover:border-pink-500/50 hover:scale-105'
        }`}
        title="Погладить котика 🐾"
      >
        {!isOpen && (
          <div className="absolute -top-4 -right-1 text-pink-400 font-bold text-xs pointer-events-none">
            <span className="absolute animate-float-zzz">z</span>
            <span className="absolute top-2 right-3 animate-float-zzz-delayed text-[10px]">Z</span>
          </div>
        )}

        {/* Крупная, узнаваемая кошачья мордочка */}
        <svg width="44" height="44" viewBox="0 0 100 100" className="overflow-visible mt-2">
          {/* Виляющий хвостик */}
          <path
            d="M 75 80 Q 100 85 90 50"
            fill="none"
            stroke={isOpen ? "#fbcfe8" : "#2a2a38"}
            strokeWidth="7"
            strokeLinecap="round"
            className={`transition-colors duration-500 ${isOpen ? "animate-tail-wag" : ""}`}
          />
          
          <g className={!isOpen ? "animate-cat-breathe" : ""}>
            {/* Острые кошачьи ушки */}
            <polygon points="18,50 12,12 45,35" fill={isOpen ? "#fbcfe8" : "#2a2a38"} className={`transition-colors duration-500 ${isOpen ? "animate-ear-twitch" : ""}`} />
            <polygon points="82,50 88,12 55,35" fill={isOpen ? "#fbcfe8" : "#2a2a38"} className={`transition-colors duration-500 ${isOpen ? "animate-ear-twitch" : ""}`} />
            
            {/* Внутренняя розовая часть ушек */}
            <polygon points="22,43 18,22 38,35" fill={isOpen ? "#f472b6" : "#1f1f2e"} className={`transition-colors duration-500 ${isOpen ? "animate-ear-twitch" : ""}`} />
            <polygon points="78,43 82,22 62,35" fill={isOpen ? "#f472b6" : "#1f1f2e"} className={`transition-colors duration-500 ${isOpen ? "animate-ear-twitch" : ""}`} />

            {/* Широкая кошачья мордочка */}
            <ellipse cx="50" cy="55" rx="36" ry="28" fill={isOpen ? "#fbcfe8" : "#2a2a38"} className="transition-colors duration-500" />

            {/* Усики */}
            <g stroke={isOpen ? "#f9a8d4" : "#4b5563"} strokeWidth="1.5" strokeLinecap="round" className="transition-colors duration-500">
              <line x1="2" y1="50" x2="16" y2="52" />
              <line x1="-1" y1="58" x2="15" y2="58" />
              <line x1="98" y1="50" x2="84" y2="52" />
              <line x1="101" y1="58" x2="85" y2="58" />
            </g>

            {isOpen ? (
              <g>
                {/* Открытые глаза */}
                <circle cx="33" cy="50" r="5.5" fill="#4c1d95" />
                <circle cx="67" cy="50" r="5.5" fill="#4c1d95" />
                <circle cx="31" cy="48" r="2" fill="#fff" />
                <circle cx="65" cy="48" r="2" fill="#fff" />
                
                {/* Румянец */}
                <ellipse cx="23" cy="58" rx="4" ry="2.5" fill="#f472b6" opacity="0.6" />
                <ellipse cx="77" cy="58" rx="4" ry="2.5" fill="#f472b6" opacity="0.6" />

                {/* Кошачий носик и рот (W) */}
                <polygon points="48,55 52,55 50,58" fill="#f472b6" />
                <path d="M 44 61 Q 50 65 50 58 Q 50 65 56 61" fill="none" stroke="#4c1d95" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                {/* Спящие глазки */}
                <path d="M 28 52 Q 33 57 38 52" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 62 52 Q 67 57 72 52" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" />
                <polygon points="48,58 52,58 50,60" fill="#4b5563" />
              </g>
            )}
            
            {/* Лапки, держащиеся за край */}
            <ellipse cx="35" cy="82" rx="7" ry="5" fill={isOpen ? "#f9a8d4" : "#20202a"} className="transition-colors duration-500" />
            <ellipse cx="65" cy="82" rx="7" ry="5" fill={isOpen ? "#f9a8d4" : "#20202a"} className="transition-colors duration-500" />
            
            {/* Пальчики на лапках (только когда проснулся) */}
            {isOpen && (
              <g stroke="#fbcfe8" strokeWidth="1">
                <line x1="33" y1="84" x2="33" y2="80" />
                <line x1="37" y1="84" x2="37" y2="80" />
                <line x1="63" y1="84" x2="63" y2="80" />
                <line x1="67" y1="84" x2="67" y2="80" />
              </g>
            )}
          </g>
        </svg>
      </button>
    </div>
  );
};
