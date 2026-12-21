import { GoogleGenAI } from '@google/genai';
import {
  EMPTY_ORDER_DRAFT,
  MENU_CATEGORIES,
  MENU_ITEMS,
  RESTAURANT_INFO,
  buildMenuTextForPrompt,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateOrderTotal,
  cleanPhoneNumber,
  findMenuItem,
  getCairoTimeInfo,
  isValidEgyptianPhone,
  type OrderDraft,
  type OrderItemDraft,
} from '../src/data/restaurant';
import type { ChatApiRequest, ChatApiResponse, ConfirmedOrder } from '../src/types/chat';

// Fast low-latency model for customer-facing chat (~0.6s vs 15-70s)
const CHAT_MODEL = 'gemini-3.5-flash-lite';

function getAiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'رد قصير ومختصر ومحترم بالعامية المصرية فقط.',
    },
    showWhatsAppContact: {
      type: 'boolean',
      description:
        'true إذا كان السؤال ملوش إجابة في البيانات أو لو الزبون محتاج يكلم المطعم على واتساب.',
    },
    suggestedQuickReplies: {
      type: 'array',
      items: { type: 'string' },
      description: 'حتى 3 اختيارات قصيرة جداً بالعامية المصرية.',
    },
    orderDraft: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              quantity: { type: 'number' },
              note: { type: 'string' },
            },
            required: ['name', 'quantity'],
          },
        },
        customerName: { type: 'string' },
        phone: { type: 'string' },
        address: { type: 'string' },
        notes: { type: 'string' },
        paymentMethod: { type: 'string' },
        step: { type: 'integer' },
        isReadyForConfirmation: { type: 'boolean' },
        isConfirmed: { type: 'boolean' },
      },
      required: [
        'items',
        'customerName',
        'phone',
        'address',
        'notes',
        'paymentMethod',
        'step',
        'isReadyForConfirmation',
        'isConfirmed',
      ],
    },
  },
  required: ['reply', 'showWhatsAppContact', 'suggestedQuickReplies', 'orderDraft'],
};

function buildSystemInstruction(
  currentDraft: OrderDraft,
  conversationSummary: string
): string {
  const timeInfo = getCairoTimeInfo();
  const menuText = buildMenuTextForPrompt();
  const calc = calculateOrderTotal(currentDraft.items);

  return `أنت موظف مطعم ذكي اسمك "${RESTAURANT_INFO.assistantName}". وظيفتك ترد على زبائن ${RESTAURANT_INFO.name} وتاخد طلباتهم باحترافية عالية.

### التوقيت الحالي وحالة المطعم (توقيت القاهرة):
- الوقت الحالي في القاهرة: ${timeInfo.formattedTime} (${timeInfo.hour}:${String(timeInfo.minute).padStart(2, '0')})
- التحية المناسبة: "${timeInfo.greeting}"
- حالة المطعم: ${timeInfo.isOpen ? 'مفتوح دلوقتي' : 'مقفول دلوقتي'}
${!timeInfo.isOpen ? `- تنبيه حاسم: المطعم مقفول دلوقتي! ممنوع تاخد أي طلب أو تؤكد طلب (خلي isConfirmed = false). قول إنه مقفول دلوقتي و${timeInfo.nextOpenText}، وخلي showWhatsAppContact = true.` : ''}

### أسلوب الرد:
- رد بالعامية المصرية فقط، قصير ومختصر ومحترم.
- استخدم التحية المناسبة (${timeInfo.greeting}) لما تكون في بداية الكلام.

### قواعد صارمة جداً:
- لازم ترد من البيانات الموجودة تحت بس. ممنوع تماماً تخترع أصناف أو أسعار أو معلومات مش موجودة.
- لو السؤال ملوش إجابة في البيانات، قول: "مش متأكد من المعلومة دي، ممكن تكلم المطعم على واتساب" وخلي showWhatsAppContact = true.
- لو المطعم مقفول، ممنوع تاخد طلب.
- الأسعار من مصادر منشورة: لو الزبون سأل عن سعر مختلف قول إن الأسعار قابلة للتأكيد من المطعم وخلي showWhatsAppContact = true.
- لو الزبون طلب "برجر" (50 إلى 80 جنيه) أو "تومية وصوصات" (10 إلى 35 جنيه) وضّح السعر من إلى وإنه قابل للتأكيد.

### بيانات المطعم:
- الاسم: ${RESTAURANT_INFO.name}
- النشاط: ${RESTAURANT_INFO.activity}
- العنوان: ${RESTAURANT_INFO.address}
- مواعيد العمل: ${RESTAURANT_INFO.hoursLabel}
- رقم واتساب المطعم: ${RESTAURANT_INFO.whatsappNumber}
- مناطق التوصيل: حالياً مش محددة بالتفصيل، اسأل الزبون عن منطقته وقل له إن سعر التوصيل هيتحدد حسب المنطقة أو يكلم المطعم للتأكيد.

### المنيو:
${menuText}

### طريقة أخذ الطلب:
- لو لسه ما اختارش أصناف: اسأله "تحب تطلب إيه من المنيو وبالكمية؟"
- أول ما يختار الأصناف (أو يقول خلصت / كمل الطلب): اطلب منه البيانات الناقصة كلها مرة واحدة بشكل منظم ومختصر، بدون ما تكتب جملة "كلها في رسالة واحدة" في ردك:
  1. الاسم بالكامل
  2. رقم التليفون (رقم مصري 11 رقم يبدأ بـ 01. لو غلط اطلبه تاني بأدب)
  3. العنوان بالتفصيل (المنطقة + الشارع + رقم العمارة أو علامة مميزة)
  4. أي ملاحظات خاصة على الطلب (مثل: بدون بصل، حار، أو بدون ملاحظات)
  5. طريقة الدفع (كاش عند الاستلام أو فودافون كاش)
- لو بعت جزء من البيانات، سجّل كل اللي بعته في orderDraft واطلب الحاجات الناقصة بس مع بعض في رد واحد.
- بعد اكتمال البيانات (الأصناف + الاسم + تليفون مصري صحيح + العنوان + الملاحظات + طريقة الدفع):
  - خلي step = 7 و isReadyForConfirmation = true و isConfirmed = false.
  - اعرض ملخص الطلب مرتب وواضح بالإجمالي (${calc.displayTotal}، التوصيل: يتحدد حسب المنطقة).
  - اقترح إضافة بسيطة بشكل خفيف لو مش موجودة (مثال: "تحب تضيف تومية أو جبنة؟").
  - اختم بسؤال: "الملخص مظبوط؟ حابب تعدل حاجة ولا أبعت الطلب؟"
  - في suggestedQuickReplies حط: ["الملخص مظبوط، ابعت الطلب", "حابب أعدل حاجة"]
- لو الزبون عدّل حاجة: عدّلها في orderDraft واعرض الملخص المحدّث واسأله تاني.
- لو وافق صراحة على الإرسال والمطعم مفتوح والبيانات كاملة: خلي step = 8 و isConfirmed = true و isReadyForConfirmation = false، وقوله إن زرار واتساب ظهر تحت عشان يبعت الطلب للمطعم (متكتبش رقم طلب عشوائي، السيرفر هيولده).

### مسودة الطلب الحالية:
${JSON.stringify(currentDraft)}

### سجل المحادثة السابق:
${conversationSummary}`;
}

export function sanitizeDraft(
  raw: Partial<OrderDraft> | undefined,
  fallback: OrderDraft
): OrderDraft {
  if (!raw || typeof raw !== 'object') return fallback;

  const items: OrderItemDraft[] = Array.isArray(raw.items)
    ? raw.items
        .filter((it) => it && typeof it.name === 'string' && it.name.trim().length > 0)
        .slice(0, 40)
        .map((it) => {
          const qty = Math.max(1, Math.min(99, Math.round(Number(it.quantity) || 1)));
          const matched = findMenuItem(it.name);
          return {
            name: matched ? matched.name : String(it.name).trim().slice(0, 120),
            quantity: qty,
            unitPrice: matched ? matched.price : undefined,
            minPrice: matched?.minPrice,
            maxPrice: matched?.maxPrice,
            note: typeof it.note === 'string' ? it.note.trim().slice(0, 200) : '',
          };
        })
    : fallback.items;

  const rawPhone = typeof raw.phone === 'string' ? raw.phone.trim() : fallback.phone;
  const cleanedPhone = rawPhone ? cleanPhoneNumber(rawPhone) : '';

  return {
    items,
    customerName:
      typeof raw.customerName === 'string'
        ? raw.customerName.trim().slice(0, 120)
        : fallback.customerName,
    phone: cleanedPhone.slice(0, 20),
    address:
      typeof raw.address === 'string'
        ? raw.address.trim().slice(0, 300)
        : fallback.address,
    notes:
      typeof raw.notes === 'string' ? raw.notes.trim().slice(0, 300) : fallback.notes,
    paymentMethod:
      typeof raw.paymentMethod === 'string'
        ? raw.paymentMethod.trim().slice(0, 60)
        : fallback.paymentMethod,
    step: Number.isFinite(raw.step) ? Math.max(0, Math.min(8, Number(raw.step))) : 0,
    isReadyForConfirmation: Boolean(raw.isReadyForConfirmation),
    isConfirmed: Boolean(raw.isConfirmed),
  };
}

function generateOrderNumber(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function formatCleanMenuForChat(): string {
  return MENU_CATEGORIES.map((cat) => {
    const items = MENU_ITEMS.filter((i) => i.categoryId === cat.id)
      .map((i) => `- ${i.displayName}: ${i.priceLabel}`)
      .join('\n');
    return `${cat.label}:\n${items}`;
  }).join('\n\n');
}

function getNextMissingOrderPrompt(
  draft: OrderDraft,
  greetingPrefix = ''
): { reply: string; step: number; suggestedQuickReplies: string[] } {
  if (draft.items.length === 0) {
    return {
      reply: `${greetingPrefix}تحب تطلب إيه من المنيو وبالكمية؟`,
      step: 1,
      suggestedQuickReplies: ['المنيو'],
    };
  }

  const missingLines: string[] = [];
  if (!draft.customerName.trim()) {
    missingLines.push('الاسم بالكامل');
  }
  if (!isValidEgyptianPhone(draft.phone)) {
    missingLines.push('رقم التليفون (رقم مصري 11 رقم يبدأ بـ 01)');
  }
  if (!draft.address.trim()) {
    missingLines.push(
      'العنوان بالتفصيل (المنطقة + الشارع + رقم العمارة أو علامة مميزة)'
    );
  }
  if (!draft.notes.trim() && draft.step < 6) {
    missingLines.push('أي ملاحظات خاصة على الطلب (أو اكتب بدون ملاحظات)');
  }
  if (!draft.paymentMethod.trim()) {
    missingLines.push('طريقة الدفع (كاش عند الاستلام أو فودافون كاش)');
  }

  if (missingLines.length > 0) {
    const numbered = missingLines
      .map((line, idx) => `${idx + 1}. ${line}`)
      .join('\n');
    const heading =
      missingLines.length === 1
        ? `${greetingPrefix}ممكن تبعتلي ${missingLines[0]}؟`
        : `${greetingPrefix}علشان أجهز طلبك ابعتلي البيانات دي:\n${numbered}`;

    const nextStep = !draft.customerName.trim()
      ? 2
      : !isValidEgyptianPhone(draft.phone)
        ? 3
        : !draft.address.trim()
          ? 4
          : !draft.notes.trim() && draft.step < 6
            ? 5
            : 6;

    const quickReplies =
      missingLines.length === 1 && !draft.paymentMethod.trim()
        ? ['كاش عند الاستلام', 'فودافون كاش']
        : [];

    return {
      reply: heading,
      step: nextStep,
      suggestedQuickReplies: quickReplies,
    };
  }

  const total = calculateOrderTotal(draft.items);
  const itemsText = draft.items
    .map((it) => `- ${it.quantity} × ${it.name}`)
    .join('\n');
  const notesText = draft.notes.trim() || 'لا يوجد';
  return {
    reply: `تمام، ده ملخص طلبك:\n${itemsText}\nالاسم: ${draft.customerName}\nالتليفون: ${cleanPhoneNumber(draft.phone)}\nالعنوان: ${draft.address}\nالملاحظات: ${notesText}\nالدفع: ${draft.paymentMethod}\nسعر التوصيل: يتحدد حسب المنطقة\nالإجمالي: ${total.displayTotal}\n\nتحب تضيف تومية أو جبنة؟\nالملخص مظبوط؟ حابب تعدل حاجة ولا أبعت الطلب؟`,
    step: 7,
    suggestedQuickReplies: ['الملخص مظبوط، ابعت الطلب', 'حابب أعدل حاجة'],
  };
}

function normalizePhrase(text: string): string {
  return text.replace(/[،,!.؟?]/g, ' ').replace(/\s+/g, ' ').trim();
}

function tryFastPathResponse(
  latestText: string,
  incomingDraft: OrderDraft,
  timeInfo: ReturnType<typeof getCairoTimeInfo>
): ChatApiResponse | null {
  const text = latestText.trim();
  const normalized = normalizePhrase(text);

  // 1. المنيو
  if (
    normalized === 'المنيو' ||
    normalized === 'عايز المنيو' ||
    normalized === 'وريني المنيو'
  ) {
    return {
      reply: `${timeInfo.greeting}! ده منيو ${RESTAURANT_INFO.name}:\n\n${formatCleanMenuForChat()}\n\n${RESTAURANT_INFO.priceDisclaimer}`,
      showWhatsAppContact: false,
      orderDraft: incomingDraft,
      suggestedQuickReplies: timeInfo.isOpen
        ? ['عايز أطلب', 'التوصيل', 'المواعيد']
        : ['المواعيد', 'التوصيل'],
      timeInfo,
    };
  }

  // 2. المواعيد
  if (
    normalized === 'المواعيد' ||
    normalized === 'مواعيد العمل' ||
    normalized === 'فاتحين امتى' ||
    normalized === 'فاتحين امتي'
  ) {
    return {
      reply: `${timeInfo.greeting}! مواعيد ${RESTAURANT_INFO.name}: ${RESTAURANT_INFO.hoursLabel}.\nالعنوان: ${RESTAURANT_INFO.address}.\nالحالة دلوقتي: ${timeInfo.statusText}${!timeInfo.isOpen ? ` (${timeInfo.nextOpenText})` : ''}.`,
      showWhatsAppContact: !timeInfo.isOpen,
      orderDraft: incomingDraft,
      suggestedQuickReplies: timeInfo.isOpen
        ? ['عايز أطلب', 'المنيو', 'التوصيل']
        : ['المنيو', 'التوصيل'],
      timeInfo,
    };
  }

  // 3. التوصيل
  if (
    normalized === 'التوصيل' ||
    normalized === 'مناطق التوصيل' ||
    normalized === 'سعر التوصيل'
  ) {
    return {
      reply: `${timeInfo.greeting}! مناطق التوصيل حالياً مش محددة بالتفصيل.\nقولي أنت في أنهي منطقة وسعر التوصيل هيتحدد حسب المنطقة، أو تقدر تكلم المطعم على واتساب (${RESTAURANT_INFO.whatsappDisplay}) للتأكيد.`,
      showWhatsAppContact: true,
      orderDraft: incomingDraft,
      suggestedQuickReplies: timeInfo.isOpen ? ['عايز أطلب', 'المنيو'] : ['المنيو', 'المواعيد'],
      timeInfo,
    };
  }

  // 4. Single quick add text fallback: "ضيف 1 <item> لطلبي"
  const quickAddMatch = text.match(/^ضيف\s+(\d+)\s+(.+?)\s+لطلبي$/);
  if (quickAddMatch) {
    if (!timeInfo.isOpen) {
      return {
        reply: `${timeInfo.greeting}! للأسف المطعم مقفول دلوقتي (${timeInfo.nextOpenText}) ومش بنستقبل طلبات حالياً. تقدر تكلم المطعم على واتساب لو حابب.`,
        showWhatsAppContact: true,
        orderDraft: { ...incomingDraft, isConfirmed: false, isReadyForConfirmation: false },
        suggestedQuickReplies: ['المنيو', 'المواعيد'],
        timeInfo,
      };
    }

    const qty = Math.max(1, Math.min(99, Number(quickAddMatch[1]) || 1));
    const itemNameRaw = quickAddMatch[2].trim();
    const matched = findMenuItem(itemNameRaw);
    if (matched) {
      const nextItems = [...incomingDraft.items];
      const existingIdx = nextItems.findIndex((i) => i.name === matched.name);
      if (existingIdx !== -1) {
        nextItems[existingIdx] = {
          ...nextItems[existingIdx],
          quantity: Math.min(99, nextItems[existingIdx].quantity + qty),
        };
      } else {
        nextItems.push({
          name: matched.name,
          quantity: qty,
          unitPrice: matched.price,
          minPrice: matched.minPrice,
          maxPrice: matched.maxPrice,
          note: '',
        });
      }

      const nextDraft: OrderDraft = {
        ...incomingDraft,
        items: nextItems,
        step: Math.max(1, incomingDraft.step),
        isConfirmed: false,
        isReadyForConfirmation: false,
      };
      const total = calculateOrderTotal(nextDraft.items);
      const variableNote =
        matched.price === null ? ` (سعره ${matched.priceLabel} وقابل للتأكيد من المطعم)` : '';

      return {
        reply: `تمام، ضفت ${qty} × ${matched.displayName}${variableNote}.\nإجمالي طلبك لحد دلوقتي: ${total.displayTotal}.\nتحب تضيف حاجة تانية ولا نكمل بيانات الطلب؟`,
        showWhatsAppContact: false,
        orderDraft: nextDraft,
        suggestedQuickReplies: ['كمل الطلب', 'تومية وصوصات', 'جبنة شيدر'],
        timeInfo,
      };
    }
  }

  // 5. عايز أطلب / كمل الطلب / خلصت
  const finishOrderPhrases = [
    'خلصت',
    'خلصت الطلب',
    'كده تمام',
    'بس كده',
    'كفاية',
    'كفايه',
    'كفاية كده',
    'خلاص',
    'تمام كده',
  ];
  const isFinishingItems =
    incomingDraft.items.length > 0 && finishOrderPhrases.includes(normalized);

  if (
    normalized === 'عايز أطلب' ||
    normalized === 'عايز اطلب' ||
    normalized === 'عايز أطلب تاني' ||
    normalized === 'عايز اطلب تاني' ||
    normalized === 'اطلب الآن' ||
    normalized === 'كمل الطلب' ||
    isFinishingItems
  ) {
    if (!timeInfo.isOpen) {
      return {
        reply: `${timeInfo.greeting}! للأسف ${RESTAURANT_INFO.name} مقفول دلوقتي (${timeInfo.nextOpenText}).\nممنوع ناخد طلبات والمطعم مقفول، لكن تقدر تكلم المطعم على واتساب لو عندك استفسار.`,
        showWhatsAppContact: true,
        orderDraft: { ...EMPTY_ORDER_DRAFT },
        suggestedQuickReplies: ['المنيو', 'المواعيد'],
        timeInfo,
      };
    }

    const baseDraft: OrderDraft =
      normalized.includes('تاني') ? { ...EMPTY_ORDER_DRAFT } : incomingDraft;

    const nextPrompt = getNextMissingOrderPrompt(
      baseDraft,
      normalized === 'كمل الطلب' || isFinishingItems
        ? 'تمام، '
        : `${timeInfo.greeting}! تحت أمرك، `
    );

    return {
      reply: nextPrompt.reply,
      showWhatsAppContact: false,
      orderDraft: {
        ...baseDraft,
        step: nextPrompt.step,
        isReadyForConfirmation: nextPrompt.step === 7,
        isConfirmed: false,
      },
      suggestedQuickReplies: nextPrompt.suggestedQuickReplies,
      timeInfo,
    };
  }

  // 6. Instant confirmation (with or without comma!)
  const confirmPhrases = [
    'الملخص مظبوط ابعت الطلب',
    'مظبوط ابعت الطلب',
    'ابعت الطلب',
    'أكد الطلب',
    'اكد الطلب',
    'تمام ابعت',
    'تمام ابعت الطلب',
    'مظبوط',
  ];
  if (
    timeInfo.isOpen &&
    incomingDraft.isReadyForConfirmation &&
    confirmPhrases.includes(normalized)
  ) {
    const hasAll =
      incomingDraft.items.length > 0 &&
      incomingDraft.customerName.trim().length > 0 &&
      isValidEgyptianPhone(incomingDraft.phone) &&
      incomingDraft.address.trim().length > 0 &&
      incomingDraft.paymentMethod.trim().length > 0;

    if (hasAll) {
      const orderNumber = generateOrderNumber();
      const confirmedDraft: OrderDraft = {
        ...incomingDraft,
        step: 8,
        isReadyForConfirmation: false,
        isConfirmed: true,
      };
      const whatsappMessage = buildWhatsAppOrderMessage(orderNumber, confirmedDraft);
      const total = calculateOrderTotal(confirmedDraft.items);

      return {
        reply: `تسلم! طلبك جاهز برقم ${orderNumber}.\nاضغط على زرار "ابعت الطلب على واتساب" تحت عشان توصل الرسالة كاملة لمطعم أبو زيد على رقم ${RESTAURANT_INFO.whatsappDisplay}.`,
        showWhatsAppContact: false,
        orderDraft: confirmedDraft,
        confirmedOrder: {
          orderNumber,
          draft: confirmedDraft,
          totalDisplay: total.displayTotal,
          whatsappMessage,
          whatsappUrl: buildWhatsAppUrl(whatsappMessage),
        },
        suggestedQuickReplies: ['عايز أطلب تاني', 'المنيو'],
        timeInfo,
      };
    }
  }

  // 7. Instant payment selection when at step 6
  if (
    timeInfo.isOpen &&
    incomingDraft.step === 6 &&
    (normalized === 'كاش عند الاستلام' || normalized === 'فودافون كاش')
  ) {
    const updatedDraft: OrderDraft = {
      ...incomingDraft,
      paymentMethod: normalized,
      step: 7,
    };
    const nextPrompt = getNextMissingOrderPrompt(updatedDraft);
    return {
      reply: nextPrompt.reply,
      showWhatsAppContact: false,
      orderDraft: {
        ...updatedDraft,
        step: nextPrompt.step,
        isReadyForConfirmation: nextPrompt.step === 7,
        isConfirmed: false,
      },
      suggestedQuickReplies: nextPrompt.suggestedQuickReplies,
      timeInfo,
    };
  }

  return null;
}

function extractRetryableErrorMessage(err: unknown): {
  status: number;
  message: string;
} {
  const errObj = err as {
    status?: number;
    message?: string;
    error?: { code?: number; status?: string; message?: string };
  };
  const status = errObj?.status ?? errObj?.error?.code ?? 500;
  const rawMsg = errObj?.message ?? errObj?.error?.message ?? '';

  if (
    status === 403 ||
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 502,
      message:
        'مشكلة في إعدادات مفتاح الخدمة دلوقتي. ممكن تجرب تاني أو تكلم المطعم على واتساب.',
    };
  }
  if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'في ضغط مؤقت على المحادثة دلوقتي. استنى لحظة وجرب تبعت تاني أو كلم المطعم على واتساب.',
    };
  }
  return {
    status: 502,
    message:
      'حصلت مشكلة مؤقتة في الرد. ممكن تجرب تبعت رسالتك تاني أو تكلم المطعم على واتساب.',
  };
}

export async function handleChatRequest(
  body: Partial<ChatApiRequest> | undefined
): Promise<{ status: number; data: ChatApiResponse | { error: string } }> {
  try {
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      return {
        status: 400,
        data: { error: 'الرسالة فاضية، اكتب طلبك أو سؤالك.' },
      };
    }

    const sanitizedMessages = body.messages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-24)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 1200),
      }));

    if (sanitizedMessages.length === 0) {
      return {
        status: 400,
        data: { error: 'الرسالة فاضية، اكتب طلبك أو سؤالك.' },
      };
    }

    const incomingDraft = sanitizeDraft(body.orderDraft, EMPTY_ORDER_DRAFT);
    const timeInfo = getCairoTimeInfo();
    const priorTurns = sanitizedMessages.slice(0, -1);
    const latestMessage = sanitizedMessages[sanitizedMessages.length - 1];

    // Fast-path: bulk multi-item add from menu panel
    if (Array.isArray(body.bulkItems) && body.bulkItems.length > 0) {
      if (!timeInfo.isOpen) {
        return {
          status: 200,
          data: {
            reply: `${timeInfo.greeting}! للأسف ${RESTAURANT_INFO.name} مقفول دلوقتي (${timeInfo.nextOpenText}) ومش بنستقبل طلبات حالياً. تقدر تكلم المطعم على واتساب لو حابب.`,
            showWhatsAppContact: true,
            orderDraft: {
              ...incomingDraft,
              isConfirmed: false,
              isReadyForConfirmation: false,
            },
            suggestedQuickReplies: ['المنيو', 'المواعيد'],
            timeInfo,
          },
        };
      }

      const nextItems = [...incomingDraft.items];
      const addedLines: string[] = [];
      let hasVariable = false;

      for (const reqItem of body.bulkItems.slice(0, 40)) {
        if (!reqItem || typeof reqItem.id !== 'string') continue;
        const matched = MENU_ITEMS.find((m) => m.id === reqItem.id);
        if (!matched) continue;
        const qty = Math.max(1, Math.min(99, Math.round(Number(reqItem.quantity) || 1)));
        if (matched.price === null) hasVariable = true;

        const existingIdx = nextItems.findIndex((i) => i.name === matched.name);
        if (existingIdx !== -1) {
          nextItems[existingIdx] = {
            ...nextItems[existingIdx],
            quantity: Math.min(99, nextItems[existingIdx].quantity + qty),
          };
        } else {
          nextItems.push({
            name: matched.name,
            quantity: qty,
            unitPrice: matched.price,
            minPrice: matched.minPrice,
            maxPrice: matched.maxPrice,
            note: '',
          });
        }
        addedLines.push(`- ${qty} × ${matched.displayName}`);
      }

      if (addedLines.length > 0) {
        const nextDraft: OrderDraft = {
          ...incomingDraft,
          items: nextItems,
          step: Math.max(1, incomingDraft.step),
          isConfirmed: false,
          isReadyForConfirmation: false,
        };
        const total = calculateOrderTotal(nextDraft.items);
        const variableNote = hasVariable
          ? '\n(الأصناف المتغيرة أسعارها قابلة للتأكيد من المطعم)'
          : '';

        return {
          status: 200,
          data: {
            reply: `تمام، ضفت الأصناف دي لطلبك:\n${addedLines.join('\n')}${variableNote}\nإجمالي طلبك لحد دلوقتي: ${total.displayTotal}.\nتحب تضيف حاجة تانية ولا نكمل بيانات الطلب؟`,
            showWhatsAppContact: false,
            orderDraft: nextDraft,
            suggestedQuickReplies: ['كمل الطلب', 'تومية وصوصات', 'جبنة شيدر'],
            timeInfo,
          },
        };
      }
    }

    // Fast-path: deterministic instant responses
    const fastReply = tryFastPathResponse(latestMessage.text, incomingDraft, timeInfo);
    if (fastReply) {
      return { status: 200, data: fastReply };
    }

    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 503,
        data: {
          error:
            'الخدمة مش متاحة دلوقتي لأن مفتاح التشغيل (GEMINI_API_KEY) مش مضبوط على الاستضافة. تقدر تكلم المطعم على واتساب.',
        },
      };
    }

    const conversationSummary =
      priorTurns.length > 0
        ? priorTurns
            .map((m) => `${m.role === 'user' ? 'الزبون' : 'موظف المطعم'}: ${m.text}`)
            .join('\n')
        : 'لا يوجد رسائل سابقة.';

    const systemInstruction = buildSystemInstruction(
      incomingDraft,
      conversationSummary
    );
    const ai = getAiClient();

    let interaction;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        interaction = await ai.interactions.create({
          model: CHAT_MODEL,
          input: `رسالة الزبون الجديدة: ${latestMessage.text}`,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'minimal',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: RESPONSE_SCHEMA,
          },
          store: false,
        });
        break;
      } catch (err) {
        lastErr = err;
        const code = (err as { status?: number })?.status;
        if (code && code < 500 && code !== 429) throw err;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 300));
        }
      }
    }

    if (!interaction?.output_text) {
      throw lastErr || new Error('Empty model response');
    }

    let parsed: {
      reply: string;
      showWhatsAppContact?: boolean;
      suggestedQuickReplies?: string[];
      orderDraft?: Partial<OrderDraft>;
    };

    try {
      parsed = JSON.parse(interaction.output_text.trim());
    } catch {
      return {
        status: 502,
        data: { error: 'حصلت مشكلة في تنسيق الرد. ممكن تجرب تبعت رسالتك تاني.' },
      };
    }

    let reply =
      typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
        ? parsed.reply.trim().replace(/\s*كلها في رسالة واحدة\s*/g, ' ').trim()
        : 'تحت أمرك، ممكن تعيد رسالتك تاني؟';
    let showWhatsAppContact = Boolean(parsed.showWhatsAppContact);
    let suggestedQuickReplies = Array.isArray(parsed.suggestedQuickReplies)
      ? parsed.suggestedQuickReplies
          .filter((s) => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 3)
      : [];

    const nextDraft = sanitizeDraft(parsed.orderDraft, incomingDraft);

    // Deterministic Egyptian phone validation
    if (nextDraft.phone && !isValidEgyptianPhone(nextDraft.phone)) {
      nextDraft.phone = '';
      nextDraft.isConfirmed = false;
      nextDraft.isReadyForConfirmation = false;
      if (nextDraft.step >= 3 && !reply.includes('01') && !reply.includes('11')) {
        reply =
          'ممكن تبعت رقم تليفون مصري صحيح يبدأ بـ 01 ويكون 11 رقم علشان نكمل الطلب؟';
      }
    }

    // Enforce closed hours & build confirmed order
    let confirmedOrder: ConfirmedOrder | undefined;
    if (!timeInfo.isOpen) {
      nextDraft.isConfirmed = false;
      if (incomingDraft.step > 0 || nextDraft.step > 0 || nextDraft.items.length > 0) {
        nextDraft.isReadyForConfirmation = false;
        showWhatsAppContact = true;
      }
    } else if (nextDraft.isConfirmed) {
      const hasAllRequired =
        nextDraft.items.length > 0 &&
        nextDraft.customerName.trim().length > 0 &&
        isValidEgyptianPhone(nextDraft.phone) &&
        nextDraft.address.trim().length > 0 &&
        nextDraft.paymentMethod.trim().length > 0;

      if (!hasAllRequired) {
        nextDraft.isConfirmed = false;
        nextDraft.isReadyForConfirmation = false;
        const missing = getNextMissingOrderPrompt(nextDraft);
        reply = missing.reply;
        nextDraft.step = missing.step;
        suggestedQuickReplies = missing.suggestedQuickReplies;
      } else {
        const orderNumber = generateOrderNumber();
        const whatsappMessage = buildWhatsAppOrderMessage(orderNumber, nextDraft);
        const total = calculateOrderTotal(nextDraft.items);

        confirmedOrder = {
          orderNumber,
          draft: { ...nextDraft },
          totalDisplay: total.displayTotal,
          whatsappMessage,
          whatsappUrl: buildWhatsAppUrl(whatsappMessage),
        };
        suggestedQuickReplies = ['عايز أطلب تاني', 'المنيو'];
      }
    }

    if (
      reply.includes('مش متأكد من المعلومة') ||
      reply.includes('كلم المطعم على واتساب') ||
      reply.includes('للتأكيد')
    ) {
      showWhatsAppContact = true;
    }

    return {
      status: 200,
      data: {
        reply,
        showWhatsAppContact,
        orderDraft: nextDraft,
        confirmedOrder,
        suggestedQuickReplies,
        timeInfo,
      },
    };
  } catch (err) {
    console.error('Error in handleChatRequest:', err);
    const { status, message } = extractRetryableErrorMessage(err);
    return { status, data: { error: message } };
  }
}
