import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Truck,
} from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  RESTAURANT_INFO,
  buildWhatsAppUrl,
  calculateOrderTotal,
  type CairoTimeInfo,
  type MenuCategoryId,
  type MenuItem,
} from '../data/restaurant';
import { CATEGORY_IMAGES, HERO_IMAGE_PATH } from '../data/media';
import { FoodImage } from './FoodImage';

interface MenuAndInfoPanelProps {
  activeTab: 'menu' | 'info';
  onTabChange: (tab: 'menu' | 'info') => void;
  onAddMenuItems: (items: Array<{ item: MenuItem; quantity: number }>) => void;
  onAskDelivery: () => void;
  timeInfo: CairoTimeInfo;
}

export function MenuAndInfoPanel({
  activeTab,
  onTabChange,
  onAddMenuItems,
  onAskDelivery,
  timeInfo,
}: MenuAndInfoPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | MenuCategoryId>('all');
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});

  const visibleCategories =
    selectedCategory === 'all'
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((c) => c.id === selectedCategory);

  const featuredImage =
    selectedCategory === 'all'
      ? HERO_IMAGE_PATH
      : CATEGORY_IMAGES[selectedCategory] ?? HERO_IMAGE_PATH;

  const selectedList = useMemo(() => {
    return Object.entries(selectedQuantities)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id);
        return item ? { item, quantity: qty } : null;
      })
      .filter((entry): entry is { item: MenuItem; quantity: number } => entry !== null);
  }, [selectedQuantities]);

  const totalSelectedCount = useMemo(
    () => selectedList.reduce((sum, entry) => sum + entry.quantity, 0),
    [selectedList]
  );

  const selectedEstimate = useMemo(() => {
    return calculateOrderTotal(
      selectedList.map(({ item, quantity }) => ({
        name: item.name,
        quantity,
        unitPrice: item.price,
        minPrice: item.minPrice,
        maxPrice: item.maxPrice,
      }))
    );
  }, [selectedList]);

  const toggleSelectItem = (itemId: string) => {
    if (!timeInfo.isOpen) return;
    setSelectedQuantities((prev) => {
      if (prev[itemId]) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: 1 };
    });
  };

  const adjustQuantity = (itemId: string, delta: number) => {
    if (!timeInfo.isOpen) return;
    setSelectedQuantities((prev) => {
      const nextQty = (prev[itemId] ?? 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: Math.min(99, nextQty) };
    });
  };

  const handleConfirmSelected = () => {
    if (selectedList.length === 0) return;
    onAddMenuItems(selectedList);
    setSelectedQuantities({});
  };

  return (
    <aside className="flex flex-col h-full bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden">
      {/* Compact Hero Media Banner */}
      <div className="relative h-40 sm:h-44 shrink-0 overflow-hidden bg-[#1A1816]">
        <FoodImage
          src={featuredImage}
          alt={
            selectedCategory === 'all'
              ? 'وجبات بروست مطعم أبو زيد الطازجة'
              : MENU_CATEGORIES.find((c) => c.id === selectedCategory)?.label ??
                RESTAURANT_INFO.name
          }
          className="w-full h-full object-cover transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="text-xs text-white/80 mb-0.5">
            {RESTAURANT_INFO.activity}
          </p>
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display font-bold text-xl leading-tight">
              {RESTAURANT_INFO.name}
            </h2>
            <span className="text-xs font-medium text-white/95 whitespace-nowrap shrink-0 tabular-nums">
              {timeInfo.statusText}
            </span>
          </div>
        </div>
      </div>

      {/* Segmented Panel Switch */}
      <div className="flex items-center gap-1 p-1.5 mx-4 mt-3 rounded-lg bg-[#F3F1EC] shrink-0">
        <button
          type="button"
          onClick={() => onTabChange('menu')}
          className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'menu'
              ? 'bg-white text-[#1A1816] shadow-xs'
              : 'text-[#6B655D] hover:text-[#1A1816]'
          }`}
        >
          المنيو والأسعار
        </button>
        <button
          type="button"
          onClick={() => onTabChange('info')}
          className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'info'
              ? 'bg-white text-[#1A1816] shadow-xs'
              : 'text-[#6B655D] hover:text-[#1A1816]'
          }`}
        >
          العنوان والمواعيد
        </button>
      </div>

      {activeTab === 'menu' ? (
        <>
          {/* Category Filter Bar */}
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-[#E7E5E0] overflow-x-auto soft-scroll shrink-0">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1A1816] text-white'
                  : 'bg-[#FAF9F7] text-[#6B655D] hover:text-[#1A1816] hover:bg-[#F3F1EC]'
              }`}
            >
              الكل
            </button>
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#1A1816] text-white'
                    : 'bg-[#FAF9F7] text-[#6B655D] hover:text-[#1A1816] hover:bg-[#F3F1EC]'
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>

          {timeInfo.isOpen && selectedList.length === 0 && (
            <div className="px-4 py-2 border-b border-[#F3F1EC] bg-[#FAF9F7]/60 text-[11px] text-[#6B655D] shrink-0">
              اضغط على أكثر من صنف لتحديدهم وإضافتهم مع بعض للطلب
            </div>
          )}

          {/* Scrollable Menu List */}
          <div className="flex-1 overflow-y-auto soft-scroll px-4 py-3 space-y-5">
            {visibleCategories.map((cat) => {
              const items = MENU_ITEMS.filter((i) => i.categoryId === cat.id);
              return (
                <section key={cat.id} aria-labelledby={`cat-${cat.id}`}>
                  <div className="flex items-baseline justify-between gap-2 pb-2 mb-1 border-b border-[#E7E5E0]">
                    <h3
                      id={`cat-${cat.id}`}
                      className="font-display font-bold text-sm text-[#1A1816]"
                    >
                      {cat.label}
                    </h3>
                    <span className="text-[11px] text-[#6B655D] tabular-nums">
                      {items.length} أصناف
                    </span>
                  </div>

                  <ul className="space-y-1">
                    {items.map((item) => {
                      const qty = selectedQuantities[item.id] ?? 0;
                      const isSelected = qty > 0;

                      return (
                        <li
                          key={item.id}
                          className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl border transition-colors ${
                            isSelected
                              ? 'bg-[#FAF3F2] border-[#E8C5C2]'
                              : 'bg-white border-transparent hover:bg-[#FAF9F7] border-b-[#F3F1EC]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleSelectItem(item.id)}
                            disabled={!timeInfo.isOpen}
                            aria-pressed={isSelected}
                            className="flex items-center gap-2.5 flex-1 min-w-0 text-right cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                          >
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#B8332A] border-[#B8332A] text-white'
                                  : 'bg-white border-[#D6D1C7]'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#1A1816] truncate">
                                {item.displayName}
                              </p>
                              <p className="text-xs text-[#6B655D] tabular-nums">
                                {item.priceLabel}
                              </p>
                            </div>
                          </button>

                          {isSelected ? (
                            <div
                              className="inline-flex items-center gap-1 bg-white border border-[#E8C5C2] rounded-lg p-0.5 shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => adjustQuantity(item.id, 1)}
                                aria-label={`زيادة كمية ${item.displayName}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-[#1A1816] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[22px] text-center text-xs font-bold text-[#1A1816] tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustQuantity(item.id, -1)}
                                aria-label={`تقليل كمية ${item.displayName}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-[#1A1816] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleSelectItem(item.id)}
                              disabled={!timeInfo.isOpen}
                              className="px-2.5 py-1.5 rounded-lg border border-[#E7E5E0] bg-white text-xs font-medium text-[#1A1816] hover:border-[#B8332A] hover:text-[#B8332A] hover:bg-[#B8332A]/5 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              تحديد
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}

            <p className="text-[11px] text-[#6B655D] leading-relaxed pt-2 pb-1 border-t border-[#E7E5E0]">
              {RESTAURANT_INFO.priceDisclaimer}
            </p>
          </div>

          {/* Docked Multi-Select Action Bar */}
          {selectedList.length > 0 && timeInfo.isOpen && (
            <div className="shrink-0 border-t border-[#E7E5E0] bg-white px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#6B655D] tabular-nums">
                  محدد: <strong className="text-[#1A1816]">{totalSelectedCount}</strong> صنف
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <strong className="text-[#1A1816]">{selectedEstimate.displayTotal}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedQuantities({})}
                  className="text-xs font-medium text-[#6B655D] hover:text-[#B8332A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  مسح
                </button>
              </div>
              <button
                type="button"
                onClick={handleConfirmSelected}
                className="w-full py-2.5 px-4 rounded-xl bg-[#B8332A] hover:bg-[#9B2820] text-white text-sm font-bold transition-colors cursor-pointer tabular-nums"
              >
                أضف المحدد للطلب ({totalSelectedCount})
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex-1 overflow-y-auto soft-scroll p-5 space-y-5">
          <div className="space-y-4 divide-y divide-[#E7E5E0]">
            <div className="pb-4 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#B8332A] shrink-0 mt-1" />
              <div>
                <h3 className="font-display font-bold text-sm text-[#1A1816] mb-1">
                  العنوان
                </h3>
                <p className="text-sm text-[#6B655D] leading-relaxed">
                  {RESTAURANT_INFO.address}
                </p>
              </div>
            </div>

            <div className="pb-4 flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#B8332A] shrink-0 mt-1" />
              <div>
                <h3 className="font-display font-bold text-sm text-[#1A1816] mb-1">
                  مواعيد العمل
                </h3>
                <p className="text-sm text-[#6B655D] leading-relaxed">
                  {RESTAURANT_INFO.hoursLabel}
                </p>
                <p className="text-xs text-[#1A1816] font-medium mt-1 tabular-nums">
                  {timeInfo.statusText}
                  {!timeInfo.isOpen ? ` · ${timeInfo.nextOpenText}` : ''}
                </p>
              </div>
            </div>

            <div className="pb-4 flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#B8332A] shrink-0 mt-1" />
              <div>
                <h3 className="font-display font-bold text-sm text-[#1A1816] mb-1">
                  التوصيل
                </h3>
                <p className="text-sm text-[#6B655D] leading-relaxed">
                  {RESTAURANT_INFO.deliveryNote}
                </p>
                <button
                  type="button"
                  onClick={onAskDelivery}
                  className="mt-2.5 text-xs font-bold text-[#B8332A] hover:underline cursor-pointer"
                >
                  اسأل موظف المطعم عن منطقتك
                </button>
              </div>
            </div>

            <div className="pt-1 flex items-start gap-3">
              <MessageCircle className="w-4 h-4 text-[#15803D] shrink-0 mt-1" />
              <div>
                <h3 className="font-display font-bold text-sm text-[#1A1816] mb-1">
                  واتساب المطعم
                </h3>
                <p
                  dir="ltr"
                  className="text-sm text-[#6B655D] tabular-nums text-right mb-3"
                >
                  +{RESTAURANT_INFO.whatsappNumber}
                </p>
                <a
                  href={buildWhatsAppUrl('السلام عليكم، عندي استفسار بخصوص مطعم أبو زيد')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>كلم المطعم على واتساب</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
