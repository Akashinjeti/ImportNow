import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/faq';

/**
 * Interactive 6-item FAQ accordion (1st item open by default).
 */
export const FaqAccordion: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-[#E4E4E7] border-b border-[#E4E4E7]">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-6">
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-6 text-left group cursor-pointer"
            >
              <span className="text-[18px] sm:text-[19px] font-bold text-[#111113] group-hover:text-[#E02424] transition-colors">
                {item.question}
              </span>
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isOpen
                    ? 'bg-[#111113] text-white'
                    : 'bg-white border border-[#E4E4E7] text-[#111113] group-hover:border-[#111113]'
                }`}
                aria-hidden="true"
              >
                {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {isOpen && (
              <div className="mt-3.5 pr-12 text-[15.5px] leading-relaxed text-[#52525B] max-w-[760px]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
