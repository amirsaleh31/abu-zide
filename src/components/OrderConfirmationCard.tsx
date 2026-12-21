import { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import type { ConfirmedOrder } from '../types/chat';
import { RESTAURANT_INFO } from '../data/restaurant';

interface OrderConfirmationCardProps {
  order: ConfirmedOrder;
}

export function OrderConfirmationCard({ order }: OrderConfirmationCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked inside iframe
    }
  };

  return (
    <div className="mt-3 rounded-xl border border-[#E7E5E0] bg-[#FAF9F7] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-[#E7E5E0] bg-white">
        <div>
          <p className="text-xs text-[#6B655D]">طلب جديد جاهز للإرسال</p>
          <p className="font-display font-bold text-base text-[#1A1816] tabular-nums">
            رقم الطلب: {order.orderNumber}
          </p>
        </div>
        <div className="text-left text-xs text-[#6B655D] shrink-0">
          <p>استلام الطلب على</p>
          <p dir="ltr" className="font-bold text-[#15803D] tabular-nums">
            {RESTAURANT_INFO.whatsappDisplay}
          </p>
        </div>
      </div>

      <pre
        dir="rtl"
        className="px-4 py-3 text-xs leading-relaxed text-[#1A1816] whitespace-pre-wrap font-sans bg-[#FAF9F7] overflow-x-auto"
      >
        {order.whatsappMessage}
      </pre>

      <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-t border-[#E7E5E0] bg-white">
        <a
          href={order.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 flex-1 min-w-[200px] px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]/50"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>ابعت الطلب على واتساب ({RESTAURANT_INFO.whatsappDisplay})</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#E7E5E0] bg-white hover:bg-[#F3F1EC] text-[#1A1816] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1816]/20"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#15803D]" />
              <span>تم النسخ</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>نسخ الرسالة</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
