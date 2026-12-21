export type MenuCategoryId =
  | 'sandwiches'
  | 'broast'
  | 'strips'
  | 'extras'
  | 'offers';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  shortLabel: string;
}

export interface MenuItem {
  id: string;
  categoryId: MenuCategoryId;
  name: string;
  displayName: string;
  price: number | null;
  minPrice?: number;
  maxPrice?: number;
  priceLabel: string;
  aliases: string[];
}

export const RESTAURANT_INFO = {
  name: 'مطعم أبو زيد',
  assistantName: 'موظف المطعم',
  activity: 'وجبات ومشويات وفراخ وسندوتشات وبروست',
  address: '4 شارع الأميرة فادية، نزلة السمان، الهرم، الجيزة',
  hoursLabel: 'يومياً من 12 ظهراً إلى 12 بالليل',
  openHour: 12,
  closeHour: 24,
  timezone: 'Africa/Cairo',
  whatsappNumber: '201279515027',
  whatsappDisplay: '01279515027',
  deliveryNote:
    'مناطق التوصيل حالياً مش محددة بالتفصيل. سعر التوصيل هيتحدد حسب المنطقة، أو تقدر تكلم المطعم على واتساب للتأكيد.',
  prepTimeLabel: '30-45 دقيقة',
  priceDisclaimer: 'الأسعار من مصادر منشورة وقابلة للتأكيد من المطعم.',
} as const;

export const QUICK_ACTIONS = [
  { id: 'menu', label: 'المنيو', message: 'المنيو' },
  { id: 'hours', label: 'المواعيد', message: 'المواعيد' },
  { id: 'delivery', label: 'التوصيل', message: 'التوصيل' },
  { id: 'order', label: 'عايز أطلب', message: 'عايز أطلب' },
] as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'sandwiches', label: 'الساندوتشات', shortLabel: 'الساندوتشات' },
  { id: 'broast', label: 'وجبات البروست', shortLabel: 'البروست' },
  { id: 'strips', label: 'الاستربس', shortLabel: 'الاستربس' },
  { id: 'extras', label: 'الإضافات', shortLabel: 'الإضافات' },
  { id: 'offers', label: 'العروض', shortLabel: 'العروض' },
];

export const MENU_ITEMS: MenuItem[] = [
  // الساندوتشات
  {
    id: 'snd-kebda',
    categoryId: 'sandwiches',
    name: 'كبدة إسكندراني',
    displayName: 'كبدة إسكندراني',
    price: 30,
    priceLabel: '30 جنيه',
    aliases: ['كبده اسكندراني', 'كبدة اسكندراني', 'كبدة', 'كبده'],
  },
  {
    id: 'snd-sogok',
    categoryId: 'sandwiches',
    name: 'سجق إسكندراني',
    displayName: 'سجق إسكندراني',
    price: 30,
    priceLabel: '30 جنيه',
    aliases: ['سجق اسكندراني', 'سجق'],
  },
  {
    id: 'snd-kofta',
    categoryId: 'sandwiches',
    name: 'كفتة',
    displayName: 'كفتة',
    price: 40,
    priceLabel: '40 جنيه',
    aliases: ['كفته', 'ساندوتش كفتة', 'ساندوتش كفته'],
  },
  {
    id: 'snd-shish',
    categoryId: 'sandwiches',
    name: 'شيش طاووق',
    displayName: 'شيش طاووق',
    price: 55,
    priceLabel: '55 جنيه',
    aliases: ['شيش طاووك', 'شيش'],
  },
  {
    id: 'snd-hawawshi',
    categoryId: 'sandwiches',
    name: 'حواوشي',
    displayName: 'حواوشي',
    price: 50,
    priceLabel: '50 جنيه',
    aliases: ['حواوشى'],
  },
  {
    id: 'snd-burger',
    categoryId: 'sandwiches',
    name: 'برجر',
    displayName: 'برجر',
    price: null,
    minPrice: 50,
    maxPrice: 80,
    priceLabel: 'من 50 إلى 80 جنيه',
    aliases: ['برغر', 'همبرجر', 'ساندوتش برجر'],
  },
  {
    id: 'snd-fajita',
    categoryId: 'sandwiches',
    name: 'فاهيتا',
    displayName: 'فاهيتا',
    price: 55,
    priceLabel: '55 جنيه',
    aliases: ['فاهيتا فراخ', 'ساندوتش فاهيتا'],
  },
  {
    id: 'snd-shawarma',
    categoryId: 'sandwiches',
    name: 'شاورما فراخ',
    displayName: 'شاورما فراخ',
    price: 55,
    priceLabel: '55 جنيه',
    aliases: ['شاورما', 'شاورمه فراخ', 'شاورمه'],
  },

  // وجبات البروست
  {
    id: 'br-snack',
    categoryId: 'broast',
    name: 'سناك بوكس',
    displayName: 'سناك بوكس',
    price: 105,
    priceLabel: '105 جنيه',
    aliases: ['سناك', 'snack box'],
  },
  {
    id: 'br-dinner-box',
    categoryId: 'broast',
    name: 'دينر بوكس',
    displayName: 'دينر بوكس',
    price: 160,
    priceLabel: '160 جنيه',
    aliases: ['دينر', 'dinner box'],
  },
  {
    id: 'br-dinner-four',
    categoryId: 'broast',
    name: 'دينر فور',
    displayName: 'دينر فور',
    price: 195,
    priceLabel: '195 جنيه',
    aliases: ['دينر 4', 'dinner four'],
  },
  {
    id: 'br-5',
    categoryId: 'broast',
    name: 'وجبة 5 قطع (بروست)',
    displayName: 'وجبة 5 قطع',
    price: 240,
    priceLabel: '240 جنيه',
    aliases: ['وجبة 5 قطع', 'بروست 5 قطع', '5 قطع بروست'],
  },
  {
    id: 'br-6',
    categoryId: 'broast',
    name: 'عائلي 6 قطع (بروست)',
    displayName: 'عائلي 6 قطع',
    price: 310,
    priceLabel: '310 جنيه',
    aliases: ['عائلي 6 قطع', '6 قطع بروست', 'بروست 6 قطع'],
  },
  {
    id: 'br-8',
    categoryId: 'broast',
    name: '8 قطع (بروست)',
    displayName: '8 قطع',
    price: 350,
    priceLabel: '350 جنيه',
    aliases: ['8 قطع بروست', 'بروست 8 قطع', 'وجبة 8 قطع بروست'],
  },
  {
    id: 'br-10',
    categoryId: 'broast',
    name: '10 قطع (بروست)',
    displayName: '10 قطع',
    price: 420,
    priceLabel: '420 جنيه',
    aliases: ['10 قطع بروست', 'بروست 10 قطع'],
  },
  {
    id: 'br-12',
    categoryId: 'broast',
    name: '12 قطعة (بروست)',
    displayName: '12 قطعة',
    price: 550,
    priceLabel: '550 جنيه',
    aliases: ['12 قطعة بروست', 'بروست 12 قطعة'],
  },
  {
    id: 'br-16',
    categoryId: 'broast',
    name: '16 قطعة (بروست)',
    displayName: '16 قطعة',
    price: 700,
    priceLabel: '700 جنيه',
    aliases: ['16 قطعة بروست', 'بروست 16 قطعة'],
  },

  // الاستربس
  {
    id: 'st-5',
    categoryId: 'strips',
    name: 'استربس 5 قطع',
    displayName: '5 قطع',
    price: 160,
    priceLabel: '160 جنيه',
    aliases: ['5 قطع استربس', 'استربس ٥ قطع'],
  },
  {
    id: 'st-8',
    categoryId: 'strips',
    name: 'استربس 8 قطع',
    displayName: '8 قطع',
    price: 220,
    priceLabel: '220 جنيه',
    aliases: ['8 قطع استربس', 'استربس ٨ قطع'],
  },
  {
    id: 'st-15',
    categoryId: 'strips',
    name: 'استربس 15 قطعة',
    displayName: '15 قطعة',
    price: 300,
    priceLabel: '300 جنيه',
    aliases: ['15 قطعة استربس', 'استربس ١٥ قطعة'],
  },

  // الإضافات
  {
    id: 'ex-toum',
    categoryId: 'extras',
    name: 'تومية وصوصات',
    displayName: 'تومية وصوصات',
    price: null,
    minPrice: 10,
    maxPrice: 35,
    priceLabel: 'من 10 إلى 35 جنيه',
    aliases: ['تومية', 'ثومية', 'توميه', 'صوصات', 'صوص'],
  },
  {
    id: 'ex-cheddar',
    categoryId: 'extras',
    name: 'جبنة شيدر',
    displayName: 'جبنة شيدر',
    price: 25,
    priceLabel: '25 جنيه',
    aliases: ['شيدر', 'جبنه شيدر', 'اضافة جبنة شيدر'],
  },
  {
    id: 'ex-mozzarella',
    categoryId: 'extras',
    name: 'موتزاريلا',
    displayName: 'موتزاريلا',
    price: 25,
    priceLabel: '25 جنيه',
    aliases: ['موزاريلا', 'جبنة موتزاريلا', 'جبنه موتزاريلا'],
  },
  {
    id: 'ex-saada',
    categoryId: 'extras',
    name: 'طاجن السعادة',
    displayName: 'طاجن السعادة',
    price: 90,
    priceLabel: '90 جنيه',
    aliases: ['طاجن السعاده', 'السعادة'],
  },

  // العروض
  {
    id: 'off-strips-8',
    categoryId: 'offers',
    name: 'عرض وجبة استربس 8 قطع',
    displayName: 'وجبة استربس 8 قطع',
    price: 250,
    priceLabel: '250 جنيه',
    aliases: ['وجبة استربس 8 قطع', 'عرض استربس 8 قطع'],
  },
  {
    id: 'off-zinger',
    categoryId: 'offers',
    name: 'زنجر كومبو',
    displayName: 'زنجر كومبو',
    price: 200,
    priceLabel: '200 جنيه',
    aliases: ['عرض زنجر كومبو', 'زنجر'],
  },
];

export interface CairoTimeInfo {
  hour: number;
  minute: number;
  formattedTime: string;
  greeting: 'صباح الخير' | 'مساء الخير';
  isOpen: boolean;
  statusText: string;
  nextOpenText: string;
}

export function getCairoTimeInfo(date: Date = new Date()): CairoTimeInfo {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: RESTAURANT_INFO.timezone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(date);

  const hourRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const formattedTime = new Intl.DateTimeFormat('ar-EG', {
    timeZone: RESTAURANT_INFO.timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);

  // Greeting rule:
  // 5:00 AM – 12:00 PM => صباح الخير
  // 12:00 PM – 5:00 PM => مساء الخير
  // After 5:00 PM => مساء الخير
  const greeting: 'صباح الخير' | 'مساء الخير' =
    hour >= 5 && hour < 12 ? 'صباح الخير' : 'مساء الخير';

  // Open hours: daily from 12:00 PM to 12:00 AM (hour 12..23)
  const isOpen = hour >= RESTAURANT_INFO.openHour && hour < RESTAURANT_INFO.closeHour;

  return {
    hour,
    minute,
    formattedTime,
    greeting,
    isOpen,
    statusText: isOpen ? 'مفتوح دلوقتي' : 'مقفول دلوقتي',
    nextOpenText: 'بيفتح الساعة 12 الظهر',
  };
}

export function normalizeDigits(input: string): string {
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  const easternDigits = '۰۱۲۳۴۵۶۷۸۹';
  return input
    .split('')
    .map((ch) => {
      const aIdx = arabicDigits.indexOf(ch);
      if (aIdx !== -1) return String(aIdx);
      const eIdx = easternDigits.indexOf(ch);
      if (eIdx !== -1) return String(eIdx);
      return ch;
    })
    .join('');
}

export function cleanPhoneNumber(input: string): string {
  return normalizeDigits(input).replace(/[\s\-()]/g, '');
}

export function isValidEgyptianPhone(input: string): boolean {
  const cleaned = cleanPhoneNumber(input);
  return /^01\d{9}$/.test(cleaned);
}

export interface OrderItemDraft {
  name: string;
  quantity: number;
  unitPrice?: number | null;
  minPrice?: number;
  maxPrice?: number;
  note?: string;
}

export interface OrderDraft {
  items: OrderItemDraft[];
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  paymentMethod: string;
  step: number;
  isReadyForConfirmation: boolean;
  isConfirmed: boolean;
}

export const EMPTY_ORDER_DRAFT: OrderDraft = {
  items: [],
  customerName: '',
  phone: '',
  address: '',
  notes: '',
  paymentMethod: '',
  step: 0,
  isReadyForConfirmation: false,
  isConfirmed: false,
};

export interface CalculatedTotal {
  fixedTotal: number;
  minTotal: number;
  maxTotal: number;
  hasVariableItems: boolean;
  displayTotal: string;
}

function normalizeArabicText(text: string): string {
  return normalizeDigits(text)
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findMenuItem(rawName: string): MenuItem | null {
  const needle = normalizeArabicText(rawName);
  if (!needle) return null;

  // Exact match on name, displayName, or alias
  for (const item of MENU_ITEMS) {
    const candidates = [item.name, item.displayName, ...item.aliases].map(
      normalizeArabicText
    );
    if (candidates.includes(needle)) {
      return item;
    }
  }

  // Substring match (prefer longer matches to avoid "8 قطع" colliding with "وجبة استربس 8 قطع")
  let best: { item: MenuItem; score: number } | null = null;
  for (const item of MENU_ITEMS) {
    const candidates = [item.name, item.displayName, ...item.aliases].map(
      normalizeArabicText
    );
    for (const cand of candidates) {
      if (cand.length < 3) continue;
      if (needle.includes(cand) || cand.includes(needle)) {
        const score = Math.min(cand.length, needle.length);
        if (!best || score > best.score) {
          best = { item, score };
        }
      }
    }
  }

  return best ? best.item : null;
}

export function calculateOrderTotal(items: OrderItemDraft[]): CalculatedTotal {
  let fixedTotal = 0;
  let minTotal = 0;
  let maxTotal = 0;
  let hasVariableItems = false;

  for (const item of items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const matched = findMenuItem(item.name);

    if (matched) {
      if (matched.price !== null) {
        fixedTotal += matched.price * qty;
        minTotal += matched.price * qty;
        maxTotal += matched.price * qty;
      } else {
        hasVariableItems = true;
        minTotal += (matched.minPrice ?? 0) * qty;
        maxTotal += (matched.maxPrice ?? matched.minPrice ?? 0) * qty;
      }
    } else if (typeof item.unitPrice === 'number' && item.unitPrice > 0) {
      fixedTotal += item.unitPrice * qty;
      minTotal += item.unitPrice * qty;
      maxTotal += item.unitPrice * qty;
    } else {
      hasVariableItems = true;
    }
  }

  let displayTotal = '0 جنيه';
  if (items.length === 0) {
    displayTotal = '0 جنيه';
  } else if (hasVariableItems) {
    if (minTotal > 0 && maxTotal > minTotal) {
      displayTotal = `من ${minTotal} إلى ${maxTotal} جنيه (قابل للتأكيد)`;
    } else if (fixedTotal > 0) {
      displayTotal = `${fixedTotal} جنيه + الأصناف المتغيرة (قابل للتأكيد)`;
    } else {
      displayTotal = 'يتحدد حسب الصنف من المطعم';
    }
  } else {
    displayTotal = `${fixedTotal} جنيه`;
  }

  return {
    fixedTotal,
    minTotal,
    maxTotal,
    hasVariableItems,
    displayTotal,
  };
}

export function formatOrderLine(item: OrderItemDraft): string {
  const qty = Math.max(1, Number(item.quantity) || 1);
  const matched = findMenuItem(item.name);
  const unitLabel = matched
    ? matched.price !== null
      ? `${matched.price * qty} جنيه`
      : matched.priceLabel
    : typeof item.unitPrice === 'number' && item.unitPrice > 0
      ? `${item.unitPrice * qty} جنيه`
      : 'قابل للتأكيد';
  const noteSuffix = item.note?.trim() ? ` (${item.note.trim()})` : '';
  return `${qty} × ${item.name}${noteSuffix} — ${unitLabel}`;
}

export function buildWhatsAppOrderMessage(
  orderNumber: string,
  draft: OrderDraft
): string {
  const total = calculateOrderTotal(draft.items);
  const itemsBlock =
    draft.items.length > 0
      ? draft.items.map((item) => `- ${formatOrderLine(item)}`).join('\n')
      : '- حسب الاتفاق';

  const totalLine = total.hasVariableItems
    ? total.displayTotal
    : `${total.fixedTotal} جنيه`;

  const notesText = draft.notes?.trim() ? draft.notes.trim() : 'لا يوجد';
  const phoneText = cleanPhoneNumber(draft.phone) || draft.phone;

  return `🔔 طلب جديد من البوت
--------------------
رقم الطلب: ${orderNumber}
الاسم: ${draft.customerName}
رقم التليفون: ${phoneText}
العنوان: ${draft.address}
الطلب:
${itemsBlock}
الملاحظات: ${notesText}
طريقة الدفع: ${draft.paymentMethod}
سعر التوصيل: يتحدد حسب المنطقة
الإجمالي: ${totalLine}
وقت التجهيز التقريبي: ${RESTAURANT_INFO.prepTimeLabel}

رقم الواتساب: ${RESTAURANT_INFO.whatsappNumber}`;
}

export function buildWhatsAppUrl(text?: string): string {
  const base = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function buildMenuTextForPrompt(): string {
  return MENU_CATEGORIES.map((cat) => {
    const items = MENU_ITEMS.filter((i) => i.categoryId === cat.id)
      .map((i) => `- ${i.displayName}: ${i.priceLabel}`)
      .join('\n');
    return `**${cat.label}:**\n${items}`;
  }).join('\n\n');
}
