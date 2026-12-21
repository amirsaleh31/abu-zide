import { Check, Pencil, X } from 'lucide-react';
import {
  calculateOrderTotal,
  isValidEgyptianPhone,
  type OrderDraft,
} from '../data/restaurant';

interface OrderDraftStripProps {
  draft: OrderDraft;
  onEditClick: () => void;
  onClearDraft: () => void;
}

const STEPS = [
  { key: 'items', label: 'الأصناف' },
  { key: 'name', label: 'الاسم' },
  { key: 'phone', label: 'التليفون' },
  { key: 'address', label: 'العنوان' },
  { key: 'notes', label: 'الملاحظات' },
  { key: 'payment', label: 'الدفع' },
] as const;

export function OrderDraftStrip({
  draft,
  onEditClick,
  onClearDraft,
}: OrderDraftStripProps) {
  const hasAnyData =
    draft.items.length > 0 ||
    draft.customerName.trim() !== '' ||
    draft.phone.trim() !== '' ||
    draft.address.trim() !== '' ||
    draft.paymentMethod.trim() !== '' ||
    draft.step > 0;

  if (!hasAnyData || draft.isConfirmed) return null;

  const total = calculateOrderTotal(draft.items);
  const doneMap: Record<string, boolean> = {
    items: draft.items.length > 0,
    name: draft.customerName.trim().length > 0,
    phone: isValidEgyptianPhone(draft.phone),
    address: draft.address.trim().length > 0,
    notes: draft.notes.trim().length > 0 || draft.step >= 6,
    payment: draft.paymentMethod.trim().length > 0,
  };

  return (
    <div className="border-b border-[#E7E5E0] bg-[#FAF9F7] px-4 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto soft-scroll text-xs min-w-0">
          <span className="font-bold text-[#1A1816] whitespace-nowrap shrink-0">
            طلبك الحالي
          </span>
          <span aria-hidden="true" className="text-[#C8C3B9]">
            ·
          </span>
          {draft.items.length > 0 ? (
            <span className="text-[#6B655D] whitespace-nowrap shrink-0 tabular-nums">
              {draft.items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0)} صنف —{' '}
              <strong className="text-[#1A1816] font-bold">
                {total.displayTotal}
              </strong>
            </span>
          ) : (
            <span className="text-[#6B655D] whitespace-nowrap shrink-0">
              لسه ما اخترتش أصناف
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onEditClick}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-[#1A1816] hover:bg-[#E7E5E0]/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-3 h-3" />
            <span>تعديل</span>
          </button>
          <button
            type="button"
            onClick={onClearDraft}
            aria-label="إلغاء مسودة الطلب"
            className="inline-flex items-center justify-center p-1 rounded-md text-[#6B655D] hover:text-[#B8332A] hover:bg-[#E7E5E0]/60 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-1.5 overflow-x-auto soft-scroll text-[11px]">
        {STEPS.map((s, idx) => {
          const isDone = doneMap[s.key];
          return (
            <span
              key={s.key}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                isDone ? 'text-[#15803D] font-medium' : 'text-[#8C857B]'
              }`}
            >
              {isDone && <Check className="w-3 h-3" strokeWidth={2.5} />}
              <span>{s.label}</span>
              {idx < STEPS.length - 1 && (
                <span aria-hidden="true" className="mr-2 text-[#D8D4CC]">
                  ·
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
