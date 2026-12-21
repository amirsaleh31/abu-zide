import { useEffect, useRef, useState } from 'react';
import {
  MessageCircle,
  RotateCcw,
  SendHorizontal,
  AlertCircle,
  Clock,
} from 'lucide-react';
import {
  QUICK_ACTIONS,
  RESTAURANT_INFO,
  buildWhatsAppUrl,
  type CairoTimeInfo,
  type OrderDraft,
} from '../data/restaurant';
import type { ChatMessage } from '../types/chat';
import { OrderConfirmationCard } from './OrderConfirmationCard';
import { OrderDraftStrip } from './OrderDraftStrip';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  orderDraft: OrderDraft;
  isLoading: boolean;
  timeInfo: CairoTimeInfo;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSendMessage: (text: string) => void;
  onResetChat: () => void;
  onClearDraft: () => void;
  onRetryLast: () => void;
}

export function ChatWorkspace({
  messages,
  orderDraft,
  isLoading,
  timeInfo,
  inputRef,
  onSendMessage,
  onResetChat,
  onClearDraft,
  onRetryLast,
}: ChatWorkspaceProps) {
  const [inputValue, setInputValue] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;
    setInputValue('');
    onSendMessage(trimmed);
  };

  const lastMessage = messages[messages.length - 1];
  const contextualReplies =
    !isLoading && lastMessage?.role === 'assistant' && !lastMessage.isError
      ? lastMessage.suggestedQuickReplies ?? []
      : [];

  return (
    <section
      aria-label="محادثة موظف المطعم"
      className="flex flex-col h-full bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden"
    >
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E7E5E0] bg-white shrink-0">
        <div className="min-w-0">
          <h1 className="font-display font-bold text-lg text-[#1A1816] leading-tight">
            {RESTAURANT_INFO.assistantName}
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#6B655D] mt-0.5 flex-wrap">
            <span>{RESTAURANT_INFO.name}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-medium ${
                timeInfo.isOpen ? 'text-[#15803D]' : 'text-[#B8332A]'
              }`}
            >
              {timeInfo.statusText}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline tabular-nums">
              {RESTAURANT_INFO.hoursLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F7] hover:bg-[#F3F1EC] text-xs font-medium text-[#1A1816] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>محادثة جديدة</span>
        </button>
      </div>

      {/* Closed Hours Notice */}
      {!timeInfo.isOpen && (
        <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-[#FAF3F2] border-b border-[#EED7D5] text-xs text-[#8E231C] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 shrink-0" />
            <span className="font-medium">
              المطعم مقفول دلوقتي — {timeInfo.nextOpenText} (الطلبات موقوفة حالياً)
            </span>
          </div>
          <a
            href={buildWhatsAppUrl('السلام عليكم، حابب استفسر عن مواعيد مطعم أبو زيد')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline underline-offset-2 whitespace-nowrap shrink-0"
          >
            واتساب
          </a>
        </div>
      )}

      {/* Active Order Progress Strip */}
      <OrderDraftStrip
        draft={orderDraft}
        onEditClick={() => {
          onSendMessage('عايز أعدل الطلب');
        }}
        onClearDraft={onClearDraft}
      />

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto soft-scroll px-4 sm:px-5 py-4 space-y-4 bg-[#FAF9F7]/50">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col animate-msg-enter ${
                isUser ? 'items-start' : 'items-end'
              }`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line ${
                  isUser
                    ? 'bg-[#1A1816] text-white rounded-br-sm'
                    : msg.isError
                      ? 'bg-[#FAF3F2] text-[#8E231C] border border-[#EED7D5] rounded-bl-sm'
                      : 'bg-white text-[#1A1816] border border-[#E7E5E0] rounded-bl-sm'
                }`}
              >
                {msg.isError && (
                  <div className="flex items-center gap-1.5 text-xs font-bold mb-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>تعذّر إتمام الرد</span>
                  </div>
                )}

                <p>{msg.text}</p>

                {msg.isError && (
                  <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-[#EED7D5]">
                    <button
                      type="button"
                      onClick={onRetryLast}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1816] text-white text-xs font-medium hover:bg-[#322E2A] transition-colors cursor-pointer"
                    >
                      <span>حاول تاني</span>
                    </button>
                    <a
                      href={buildWhatsAppUrl('السلام عليكم، عايز أتواصل مع مطعم أبو زيد')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>كلم المطعم على واتساب</span>
                    </a>
                  </div>
                )}

                {msg.showWhatsAppContact && !msg.confirmedOrder && !msg.isError && (
                  <div className="mt-3 pt-2.5 border-t border-[#F3F1EC]">
                    <a
                      href={buildWhatsAppUrl('السلام عليكم، عندي استفسار بخصوص مطعم أبو زيد')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>
                        {msg.whatsappContactLabel || 'كلم المطعم على واتساب'}
                      </span>
                    </a>
                  </div>
                )}

                {msg.confirmedOrder && (
                  <OrderConfirmationCard order={msg.confirmedOrder} />
                )}
              </div>

              <span className="text-[11px] text-[#8C857B] mt-1 px-1 tabular-nums">
                {isUser ? 'أنت' : RESTAURANT_INFO.assistantName} · {msg.timestamp}
              </span>
            </div>
          );
        })}

        {contextualReplies.length > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {contextualReplies.map((replyText) => (
              <button
                key={replyText}
                type="button"
                onClick={() => onSendMessage(replyText)}
                className="px-3 py-1.5 rounded-lg border border-[#B8332A]/35 bg-white hover:bg-[#B8332A] hover:text-white text-[#B8332A] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {replyText}
              </button>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-end animate-msg-enter">
            <div className="bg-white border border-[#E7E5E0] rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-[#6B655D] flex items-center gap-2">
              <span className="text-xs font-medium">بيكتب الرد...</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8332A]/60 animate-bounce [animation-delay:-0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8332A]/60 animate-bounce [animation-delay:-0.1s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8332A]/60 animate-bounce" />
              </span>
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Quick Actions + Input Composer */}
      <div className="border-t border-[#E7E5E0] bg-white px-4 pt-3 pb-3.5 shrink-0 space-y-2.5">
        <div
          className="flex items-center gap-2 overflow-x-auto soft-scroll pb-0.5"
          role="group"
          aria-label="أزرار سريعة"
        >
          {QUICK_ACTIONS.map((action) => {
            const isPrimaryOrder = action.id === 'order';
            return (
              <button
                key={action.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSendMessage(action.message)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isPrimaryOrder
                    ? 'bg-[#B8332A] hover:bg-[#9B2820] text-white'
                    : 'bg-[#FAF9F7] hover:bg-[#F3F1EC] text-[#1A1816] border border-[#E7E5E0]'
                }`}
              >
                {action.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="اكتب سؤالك أو طلبك هنا..."
            disabled={isLoading}
            className="flex-1 min-w-0 h-11 px-4 rounded-xl border border-[#E7E5E0] bg-[#FAF9F7] focus:bg-white text-sm text-[#1A1816] placeholder:text-[#8C857B] focus:outline-none focus:border-[#B8332A] focus:ring-2 focus:ring-[#B8332A]/15 transition-colors disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            aria-label="إرسال الرسالة"
            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-[#1A1816] hover:bg-[#B8332A] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#1A1816]"
          >
            <SendHorizontal className="w-4 h-4 rotate-180" />
            <span className="hidden sm:inline">إرسال</span>
          </button>
        </form>
      </div>
    </section>
  );
}
