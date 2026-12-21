import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EMPTY_ORDER_DRAFT,
  RESTAURANT_INFO,
  getCairoTimeInfo,
  type CairoTimeInfo,
  type MenuItem,
  type OrderDraft,
} from './data/restaurant';
import type { ChatApiResponse, ChatMessage } from './types/chat';
import { ChatWorkspace } from './components/ChatWorkspace';
import { MenuAndInfoPanel } from './components/MenuAndInfoPanel';
import { AmirxLogo } from './components/AmirxLogo';

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getShortTimestamp(): string {
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: RESTAURANT_INFO.timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

function buildInitialGreeting(timeInfo: CairoTimeInfo): ChatMessage {
  if (!timeInfo.isOpen) {
    return {
      id: createMessageId(),
      role: 'assistant',
      text: `${timeInfo.greeting}! أهلاً بيك في ${RESTAURANT_INFO.name}.\nللأسف المطعم مقفول دلوقتي، ومواعيدنا يومياً من 12 ظهراً إلى 12 بالليل (${timeInfo.nextOpenText}).\nتقدر تتصفح المنيو أو تكلم المطعم على واتساب لو عندك أي استفسار.`,
      timestamp: getShortTimestamp(),
      showWhatsAppContact: true,
      whatsappContactLabel: 'كلم المطعم على واتساب',
      suggestedQuickReplies: ['المنيو', 'المواعيد'],
    };
  }

  return {
    id: createMessageId(),
    role: 'assistant',
    text: `${timeInfo.greeting}! أهلاً بيك في ${RESTAURANT_INFO.name}.\nأنا ${RESTAURANT_INFO.assistantName}، تحت أمرك لو عايز تشوف المنيو، تسأل عن المواعيد أو التوصيل، أو تطلب أوردر دلوقتي.`,
    timestamp: getShortTimestamp(),
    suggestedQuickReplies: [],
  };
}

export default function App() {
  const [timeInfo, setTimeInfo] = useState<CairoTimeInfo>(() => getCairoTimeInfo());
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildInitialGreeting(getCairoTimeInfo()),
  ]);
  const [orderDraft, setOrderDraft] = useState<OrderDraft>(EMPTY_ORDER_DRAFT);
  const [isLoading, setIsLoading] = useState(false);
  const [sideTab, setSideTab] = useState<'menu' | 'info'>('menu');
  const [mobileView, setMobileView] = useState<'chat' | 'menu' | 'info'>('chat');
  const lastUserTextRef = useRef<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Sync live Cairo status from server on load & every 60 seconds
  useEffect(() => {
    let active = true;
    const syncStatus = async () => {
      try {
        const res = await fetch('/api/status');
        if (!res.ok) return;
        const data = (await res.json()) as { timeInfo?: CairoTimeInfo };
        if (active && data.timeInfo) {
          setTimeInfo(data.timeInfo);
        }
      } catch {
        if (active) setTimeInfo(getCairoTimeInfo());
      }
    };

    syncStatus();
    const timer = window.setInterval(syncStatus, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const focusChat = useCallback(() => {
    setMobileView('chat');
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, []);

  const sendMessage = useCallback(
    async (
      rawText: string,
      bulkItems?: Array<{ id: string; quantity: number }>
    ) => {
      const text = rawText.trim();
      if (!text || isLoading) return;

      lastUserTextRef.current = text;
      setMobileView('chat');

      const userMsg: ChatMessage = {
        id: createMessageId(),
        role: 'user',
        text,
        timestamp: getShortTimestamp(),
      };

      const cleanHistory = [
        ...messages.filter((m) => !m.isError),
        userMsg,
      ].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: cleanHistory,
            orderDraft,
            ...(bulkItems && bulkItems.length > 0 ? { bulkItems } : {}),
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as Partial<ChatApiResponse> & {
          error?: string;
        };

        if (!response.ok || !payload.reply) {
          throw new Error(
            payload.error ||
              'حصلت مشكلة مؤقتة في الاتصال. ممكن تجرب تاني أو تكلم المطعم على واتساب.'
          );
        }

        if (payload.timeInfo) {
          setTimeInfo(payload.timeInfo);
        }
        if (payload.orderDraft) {
          setOrderDraft(payload.orderDraft);
        }

        const assistantMsg: ChatMessage = {
          id: createMessageId(),
          role: 'assistant',
          text: payload.reply,
          timestamp: getShortTimestamp(),
          showWhatsAppContact: payload.showWhatsAppContact,
          confirmedOrder: payload.confirmedOrder,
          suggestedQuickReplies: payload.suggestedQuickReplies ?? [],
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const errorText =
          err instanceof Error
            ? err.message
            : 'حصلت مشكلة مؤقتة. ممكن تجرب تاني أو تكلم المطعم على واتساب.';
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: 'assistant',
            text: errorText,
            timestamp: getShortTimestamp(),
            isError: true,
          },
        ]);
      } finally {
        setIsLoading(false);
        window.setTimeout(() => inputRef.current?.focus(), 40);
      }
    },
    [isLoading, messages, orderDraft]
  );

  const handleRetryLast = useCallback(() => {
    const lastText = lastUserTextRef.current;
    if (!lastText || isLoading) return;
    setMessages((prev) => {
      const next = [...prev];
      // Remove trailing error & duplicate user message so sendMessage re-adds cleanly
      if (next[next.length - 1]?.isError) next.pop();
      if (next[next.length - 1]?.role === 'user' && next[next.length - 1]?.text === lastText) {
        next.pop();
      }
      return next;
    });
    window.setTimeout(() => {
      void sendMessage(lastText);
    }, 0);
  }, [isLoading, sendMessage]);

  const handleResetChat = useCallback(() => {
    const freshTime = getCairoTimeInfo();
    setTimeInfo(freshTime);
    setOrderDraft(EMPTY_ORDER_DRAFT);
    setMessages([buildInitialGreeting(freshTime)]);
    lastUserTextRef.current = '';
    focusChat();
  }, [focusChat]);

  const handleAddMenuItems = useCallback(
    (entries: Array<{ item: MenuItem; quantity: number }>) => {
      if (entries.length === 0) return;
      const summaryText = entries
        .map(({ item, quantity }) => `${quantity} × ${item.displayName}`)
        .join('، ');
      const label =
        entries.length === 1
          ? `ضيف ${summaryText} لطلبي`
          : `ضيف الأصناف دي لطلبي: ${summaryText}`;
      const bulkItems = entries.map(({ item, quantity }) => ({
        id: item.id,
        quantity,
      }));
      void sendMessage(label, bulkItems);
    },
    [sendMessage]
  );

  const handleClearDraft = useCallback(() => {
    setOrderDraft(EMPTY_ORDER_DRAFT);
  }, []);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#FAF9F7] text-[#1A1816]">
      {/* Top Bar: Abu Zaid primary brand on the right, clean nav, standalone AMIRX signature on the far left */}
      <header className="sticky top-0 z-30 h-16 shrink-0 bg-white border-b border-[#E7E5E0]">
        <div className="max-w-[1440px] mx-auto h-full px-3.5 sm:px-6 flex items-center justify-between gap-3 sm:gap-8">
          {/* Right side (RTL start): Primary Restaurant Brand */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              focusChat();
            }}
            className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#1A1816] whitespace-nowrap shrink-0"
          >
            {RESTAURANT_INFO.name}
          </a>

          {/* Center: Clean single-line navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#6B655D]"
          >
            <button
              type="button"
              onClick={focusChat}
              className="hover:text-[#1A1816] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              موظف المطعم
            </button>
            <button
              type="button"
              onClick={() => setSideTab('menu')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sideTab === 'menu' ? 'text-[#1A1816] font-bold' : 'hover:text-[#1A1816]'
              }`}
            >
              المنيو
            </button>
            <button
              type="button"
              onClick={() => setSideTab('info')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sideTab === 'info' ? 'text-[#1A1816] font-bold' : 'hover:text-[#1A1816]'
              }`}
            >
              المواعيد والعنوان
            </button>
            <button
              type="button"
              onClick={() => void sendMessage('التوصيل')}
              className="hover:text-[#1A1816] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              التوصيل
            </button>
          </nav>

          {/* Left side (RTL end): Primary order CTA on desktop/tablet + standalone AMIRX developer signature */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => void sendMessage('عايز أطلب')}
              className="hidden md:inline-flex items-center px-4 py-2 rounded-lg bg-[#B8332A] hover:bg-[#9B2820] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              عايز أطلب
            </button>

            <span
              aria-hidden="true"
              className="hidden md:block h-7 w-px bg-[#E7E5E0] shrink-0"
            />

            <AmirxLogo variant="header" />
          </div>
        </div>
      </header>

      {/* Mobile View Switcher (keeps combined sticky height well under 15% cap) */}
      <div className="lg:hidden px-4 pt-3 pb-1 shrink-0 bg-[#FAF9F7]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F3F1EC]">
          <button
            type="button"
            onClick={() => setMobileView('chat')}
            className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mobileView === 'chat'
                ? 'bg-white text-[#1A1816] shadow-xs'
                : 'text-[#6B655D]'
            }`}
          >
            المحادثة
          </button>
          <button
            type="button"
            onClick={() => {
              setSideTab('menu');
              setMobileView('menu');
            }}
            className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mobileView === 'menu'
                ? 'bg-white text-[#1A1816] shadow-xs'
                : 'text-[#6B655D]'
            }`}
          >
            المنيو
          </button>
          <button
            type="button"
            onClick={() => {
              setSideTab('info');
              setMobileView('info');
            }}
            className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mobileView === 'info'
                ? 'bg-white text-[#1A1816] shadow-xs'
                : 'text-[#6B655D]'
            }`}
          >
            العنوان
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-3 pb-3 lg:pt-4 lg:pb-3">
        <div className="h-[calc(100dvh-168px)] lg:h-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Primary Chat Panel (Right side in RTL) */}
          <div
            className={`lg:col-span-7 xl:col-span-8 min-h-0 h-full ${
              mobileView === 'chat' ? 'block' : 'hidden lg:block'
            }`}
          >
            <ChatWorkspace
              messages={messages}
              orderDraft={orderDraft}
              isLoading={isLoading}
              timeInfo={timeInfo}
              inputRef={inputRef}
              onSendMessage={(text) => void sendMessage(text)}
              onResetChat={handleResetChat}
              onClearDraft={handleClearDraft}
              onRetryLast={handleRetryLast}
            />
          </div>

          {/* Menu & Info Showcase Panel (Left side in RTL) */}
          <div
            className={`lg:col-span-5 xl:col-span-4 min-h-0 h-full ${
              mobileView !== 'chat' ? 'block' : 'hidden lg:block'
            }`}
          >
            <MenuAndInfoPanel
              activeTab={sideTab}
              onTabChange={(tab) => {
                setSideTab(tab);
                if (mobileView !== 'chat') {
                  setMobileView(tab);
                }
              }}
              onAddMenuItems={handleAddMenuItems}
              onAskDelivery={() => void sendMessage('التوصيل')}
              timeInfo={timeInfo}
            />
          </div>
        </div>
      </main>

      {/* Slim Footer with AMIRX Developer Signature */}
      <footer className="shrink-0 border-t border-[#E7E5E0] bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-center sm:justify-between gap-4">
          <p className="hidden sm:block text-[11px] text-[#6B655D] truncate">
            {RESTAURANT_INFO.name} · {RESTAURANT_INFO.address}
          </p>
          <AmirxLogo variant="footer" />
        </div>
      </footer>
    </div>
  );
}
