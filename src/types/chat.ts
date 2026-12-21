import type { CairoTimeInfo, OrderDraft } from '../data/restaurant';

export interface ConfirmedOrder {
  orderNumber: string;
  draft: OrderDraft;
  totalDisplay: string;
  whatsappMessage: string;
  whatsappUrl: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  showWhatsAppContact?: boolean;
  whatsappContactLabel?: string;
  confirmedOrder?: ConfirmedOrder;
  suggestedQuickReplies?: string[];
  isError?: boolean;
}

export interface ChatApiRequest {
  messages: Array<{ role: 'user' | 'assistant'; text: string }>;
  orderDraft: OrderDraft;
  bulkItems?: Array<{ id: string; quantity: number }>;
}

export interface ChatApiResponse {
  reply: string;
  showWhatsAppContact: boolean;
  orderDraft: OrderDraft;
  confirmedOrder?: ConfirmedOrder;
  suggestedQuickReplies: string[];
  timeInfo: CairoTimeInfo;
}
