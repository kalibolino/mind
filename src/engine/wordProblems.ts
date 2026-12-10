import { Difficulty, Language, WordDomain, WordProblem } from '../types';
import { pickRandom, randInt } from '../utils/rng';

interface LocalizedName {
  en: string;
  fr: string;
  ar: string;
}

const NAMES: LocalizedName[] = [
  { en: 'Maya', fr: 'Camille', ar: 'ليلى' },
  { en: 'Liam', fr: 'Lucas', ar: 'عمر' },
  { en: 'Sofia', fr: 'Chloé', ar: 'سارة' },
  { en: 'Noah', fr: 'Théo', ar: 'طارق' },
  { en: 'Nadia', fr: 'Inès', ar: 'نادية' },
  { en: 'Adam', fr: 'Adam', ar: 'آدم' },
];

function generateShoppingProblem(difficulty: Difficulty, rng: () => number): WordProblem {
  const person = pickRandom(rng, NAMES);
  const priceA = difficulty === 'easy' ? randInt(rng, 4, 14) : randInt(rng, 12, 36);
  const qtyA = randInt(rng, 2, 5);
  const priceB = difficulty === 'easy' ? randInt(rng, 3, 10) : randInt(rng, 8, 28);
  const qtyB = randInt(rng, 2, 4);
  const subtotal = priceA * qtyA + priceB * qtyB;

  if (difficulty === 'easy') {
    const paid = Math.ceil((subtotal + 5) / 10) * 10;
    const change = paid - subtotal;
    return {
      id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
      domain: 'shopping',
      difficulty,
      title: { en: 'Market Basket Change', fr: 'Monnaie au Marché', ar: 'الباقي في المتجر' },
      story: {
        en: `${person.en} buys ${qtyA} notebooks at $${priceA} each and ${qtyB} pens at $${priceB} each, then pays with $${paid}.`,
        fr: `${person.fr} achète ${qtyA} cahiers à ${priceA} € chacun et ${qtyB} stylos à ${priceB} € chacun, puis paie avec ${paid} €.`,
        ar: `اشترت/اشترى ${person.ar} عدد ${qtyA} دفاتر بسعر ${priceA} لكل دفتر، و${qtyB} أقلام بسعر ${priceB} لكل قلم، ثم دفع مبلغ ${paid}.`,
      },
      question: {
        en: 'How much change does she/he receive?',
        fr: 'Combien de monnaie reçoit-on en retour ?',
        ar: 'كم المبلغ المتبقي الذي سيسترده؟',
      },
      unit: { en: '$', fr: '€', ar: '' },
      answer: change,
      tolerance: 0,
      hints: [
        {
          en: 'First find the total cost of both groups of items, then subtract from the amount paid.',
          fr: 'Calculez d’abord le coût total des deux articles, puis soustrayez-le du montant payé.',
          ar: 'احسب أولاً التكلفة الإجمالية للدفاتر والأقلام، ثم اطرحها من المبلغ المدفوع.',
        },
        {
          en: `The total purchase cost is ${qtyA} × ${priceA} + ${qtyB} × ${priceB} = ${subtotal}.`,
          fr: `Le coût total des achats est de ${qtyA} × ${priceA} + ${qtyB} × ${priceB} = ${subtotal}.`,
          ar: `التكلفة الإجمالية للمشتريات هي ${qtyA} × ${priceA} + ${qtyB} × ${priceB} = ${subtotal}.`,
        },
      ],
      explanation: {
        en: [
          `Notebooks: ${qtyA} × $${priceA} = $${qtyA * priceA}`,
          `Pens: ${qtyB} × $${priceB} = $${qtyB * priceB}`,
          `Total cost: $${qtyA * priceA} + $${qtyB * priceB} = $${subtotal}`,
          `Change: $${paid} − $${subtotal} = $${change}`,
        ],
        fr: [
          `Cahiers : ${qtyA} × ${priceA} € = ${qtyA * priceA} €`,
          `Stylos : ${qtyB} × ${priceB} € = ${qtyB * priceB} €`,
          `Coût total : ${qtyA * priceA} + ${qtyB * priceB} = ${subtotal} €`,
          `Monnaie rendue : ${paid} − ${subtotal} = ${change} €`,
        ],
        ar: [
          `ثمن الدفاتر: ${qtyA} × ${priceA} = ${qtyA * priceA}`,
          `ثمن الأقلام: ${qtyB} × ${priceB} = ${qtyB * priceB}`,
          `المجموع الكلي: ${qtyA * priceA} + ${qtyB * priceB} = ${subtotal}`,
          `المبلغ المتبقي: ${paid} − ${subtotal} = ${change}`,
        ],
      },
    };
  }

  // Discount + coupon multi-step for medium/hard/master
  const discountPct = difficulty === 'medium' ? pickRandom(rng, [10, 20, 25]) : pickRandom(rng, [15, 20, 30, 35]);
  // Ensure clean integer or .5 result
  const cleanUnitA = 10 * randInt(rng, 2, 8);
  const cleanUnitB = 10 * randInt(rng, 1, 6);
  const rawTotal = cleanUnitA * qtyA + cleanUnitB * qtyB;
  const discountAmt = (rawTotal * discountPct) / 100;
  const extraCoupon = difficulty === 'hard' || difficulty === 'master' ? randInt(rng, 4, 15) : 0;
  const finalPrice = rawTotal - discountAmt - extraCoupon;

  return {
    id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
    domain: 'shopping',
    difficulty,
    title: { en: 'Seasonal Store Discount', fr: 'Remise en Boutique', ar: 'الخصم الموسمي' },
    story: {
      en: `${person.en} selects ${qtyA} jackets at $${cleanUnitA} each and ${qtyB} backpacks at $${cleanUnitB} each. The store applies a ${discountPct}% discount on the whole order${extraCoupon > 0 ? `, plus an extra $${extraCoupon} loyalty voucher` : ''}.`,
      fr: `${person.fr} choisit ${qtyA} vestes à ${cleanUnitA} € chacune et ${qtyB} sacs à ${cleanUnitB} € chacun. Le magasin applique une remise de ${discountPct}% sur la commande${extraCoupon > 0 ? `, plus un bon fidélité de ${extraCoupon} €` : ''}.`,
      ar: `اختار ${person.ar} عدد ${qtyA} معاطف بسعر ${cleanUnitA} للقطعة و${qtyB} حقائب بسعر ${cleanUnitB} للقطعة. يقدّم المتجر خصماً بنسبة ${discountPct}% على كامل الفاتورة${extraCoupon > 0 ? `، بالإضافة إلى قسيمة ولاء بقيمة ${extraCoupon}` : ''}.`,
    },
    question: {
      en: 'What is the final amount to pay?',
      fr: 'Quel est le montant final à payer ?',
      ar: 'ما هو المبلغ النهائي المطلوب دفعه؟',
    },
    unit: { en: '$', fr: '€', ar: '' },
    answer: finalPrice,
    tolerance: 0.01,
    hints: [
      {
        en: `Compute the original total first, then subtract ${discountPct}% of that total.`,
        fr: `Calculez d’abord le total initial, puis retirez ${discountPct}% de ce total.`,
        ar: `احسب الإجمالي الأصلي أولاً، ثم اطرح ${discountPct}% من هذا الإجمالي.`,
      },
      {
        en: `Original total = ${rawTotal}. A ${discountPct}% discount saves ${discountAmt}.`,
        fr: `Total initial = ${rawTotal}. Une remise de ${discountPct}% réduit de ${discountAmt}.`,
        ar: `الإجمالي الأصلي = ${rawTotal}، وقيمة الخصم (${discountPct}%) تساوي ${discountAmt}.`,
      },
    ],
    explanation: {
      en: [
        `Original total: (${qtyA} × ${cleanUnitA}) + (${qtyB} × ${cleanUnitB}) = $${rawTotal}`,
        `Discount (${discountPct}%): ${rawTotal} × ${discountPct / 100} = $${discountAmt}`,
        ...(extraCoupon > 0 ? [`After loyalty voucher: $${rawTotal - discountAmt} − $${extraCoupon} = $${finalPrice}`] : [`Final price: $${rawTotal} − $${discountAmt} = $${finalPrice}`]),
      ],
      fr: [
        `Total initial : (${qtyA} × ${cleanUnitA}) + (${qtyB} × ${cleanUnitB}) = ${rawTotal} €`,
        `Remise (${discountPct}%) : ${rawTotal} × ${discountPct / 100} = ${discountAmt} €`,
        ...(extraCoupon > 0 ? [`Après bon fidélité : ${rawTotal - discountAmt} − ${extraCoupon} = ${finalPrice} €`] : [`Prix final : ${rawTotal} − ${discountAmt} = ${finalPrice} €`]),
      ],
      ar: [
        `الإجمالي الأصلي: (${qtyA} × ${cleanUnitA}) + (${qtyB} × ${cleanUnitB}) = ${rawTotal}`,
        `قيمة الخصم (${discountPct}%): ${rawTotal} × ${discountPct / 100} = ${discountAmt}`,
        ...(extraCoupon > 0 ? [`بعد خصم القسيمة: ${rawTotal - discountAmt} − ${extraCoupon} = ${finalPrice}`] : [`السعر النهائي: ${rawTotal} − ${discountAmt} = ${finalPrice}`]),
      ],
    },
  };
}

function generateDistanceProblem(difficulty: Difficulty, rng: () => number): WordProblem {
  const person = pickRandom(rng, NAMES);

  if (difficulty === 'easy' || difficulty === 'medium') {
    const speed1 = pickRandom(rng, [40, 50, 60, 75, 80]);
    const hours1 = randInt(rng, 2, 4);
    const speed2 = difficulty === 'easy' ? speed1 : pickRandom(rng, [45, 70, 90]);
    const hours2 = difficulty === 'easy' ? 0 : randInt(rng, 1, 3);
    const totalDist = speed1 * hours1 + speed2 * hours2;

    return {
      id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
      domain: 'distance',
      difficulty,
      title: { en: 'Highway Journey Distance', fr: 'Distance sur Autoroute', ar: 'مسافة الرحلة' },
      story: {
        en:
          hours2 === 0
            ? `${person.en} drives steadily at ${speed1} km/h for ${hours1} hours.`
            : `${person.en} drives at ${speed1} km/h for ${hours1} hours, then speeds up to ${speed2} km/h for the next ${hours2} hours.`,
        fr:
          hours2 === 0
            ? `${person.fr} roule à vitesse constante de ${speed1} km/h pendant ${hours1} heures.`
            : `${person.fr} roule à ${speed1} km/h pendant ${hours1} heures, puis à ${speed2} km/h pendant ${hours2} heures supplémentaires.`,
        ar:
          hours2 === 0
            ? `يقود ${person.ar} بسرعة ثابتة قدرها ${speed1} كم/ساعة لمدة ${hours1} ساعات.`
            : `يقود ${person.ar} بسرعة ${speed1} كم/ساعة لمدة ${hours1} ساعات، ثم بسرعة ${speed2} كم/ساعة لمدة ${hours2} ساعات إضافية.`,
      },
      question: {
        en: 'What total distance in km is covered?',
        fr: 'Quelle distance totale en km est parcourue ?',
        ar: 'ما إجمالي المسافة المقطوعة بالكيلومتر؟',
      },
      unit: { en: 'km', fr: 'km', ar: 'كم' },
      answer: totalDist,
      tolerance: 0,
      hints: [
        {
          en: 'Use Distance = Speed × Time for each leg of the trip.',
          fr: 'Utilisez Distance = Vitesse × Temps pour chaque tronçon.',
          ar: 'استخدم القانون: المسافة = السرعة × الزمن لكل مرحلة من الرحلة.',
        },
        {
          en: `First segment covers ${speed1} × ${hours1} = ${speed1 * hours1} km.`,
          fr: `Le premier tronçon couvre ${speed1} × ${hours1} = ${speed1 * hours1} km.`,
          ar: `المرحلة الأولى تغطي ${speed1} × ${hours1} = ${speed1 * hours1} كم.`,
        },
      ],
      explanation: {
        en:
          hours2 === 0
            ? [`Distance = ${speed1} km/h × ${hours1} h = ${totalDist} km`]
            : [
                `First leg: ${speed1} × ${hours1} = ${speed1 * hours1} km`,
                `Second leg: ${speed2} × ${hours2} = ${speed2 * hours2} km`,
                `Total distance: ${speed1 * hours1} + ${speed2 * hours2} = ${totalDist} km`,
              ],
        fr:
          hours2 === 0
            ? [`Distance = ${speed1} km/h × ${hours1} h = ${totalDist} km`]
            : [
                `Premier tronçon : ${speed1} × ${hours1} = ${speed1 * hours1} km`,
                `Deuxième tronçon : ${speed2} × ${hours2} = ${speed2 * hours2} km`,
                `Distance totale : ${speed1 * hours1} + ${speed2 * hours2} = ${totalDist} km`,
              ],
        ar:
          hours2 === 0
            ? [`المسافة = ${speed1} × ${hours1} = ${totalDist} كم`]
            : [
                `المرحلة الأولى: ${speed1} × ${hours1} = ${speed1 * hours1} كم`,
                `المرحلة الثانية: ${speed2} × ${hours2} = ${speed2 * hours2} كم`,
                `إجمالي المسافة: ${speed1 * hours1} + ${speed2 * hours2} = ${totalDist} كم`,
              ],
      },
    };
  }

  // Two trains moving toward each other (Hard / Master)
  const v1 = randInt(rng, 5, 11) * 10;
  const v2 = randInt(rng, 6, 12) * 10;
  const timeHours = randInt(rng, 2, 5);
  const gap = (v1 + v2) * timeHours;
  const timeMinutes = timeHours * 60;

  return {
    id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
    domain: 'distance',
    difficulty,
    title: { en: 'Trains Approaching', fr: 'Trains en Sens Contraire', ar: 'التقاء القطارين' },
    story: {
      en: `Two trains start ${gap} km apart and travel directly toward each other on parallel tracks. One moves at ${v1} km/h and the other at ${v2} km/h.`,
      fr: `Deux trains partent à ${gap} km l’un de l’autre et se rapprochent sur des voies parallèles à ${v1} km/h et ${v2} km/h.`,
      ar: `ينطلق قطاران تفصل بينهما مسافة ${gap} كم باتجاه بعضهما البعض. سرعة الأول ${v1} كم/ساعة وسرعة الثاني ${v2} كم/ساعة.`,
    },
    question: {
      en: 'After how many minutes do they meet?',
      fr: 'Au bout de combien de minutes se croisent-ils ?',
      ar: 'بعد كم دقيقة يلتقي القطاران؟',
    },
    unit: { en: 'min', fr: 'min', ar: 'دقيقة' },
    answer: timeMinutes,
    tolerance: 0,
    hints: [
      {
        en: 'Add their speeds together to find the combined closing speed.',
        fr: 'Additionnez leurs deux vitesses pour obtenir la vitesse de rapprochement.',
        ar: 'اجمع سرعتي القطارين معاً لحساب سرعة الاقتراب المشتركة.',
      },
      {
        en: `Combined speed = ${v1 + v2} km/h. Divide ${gap} km by ${v1 + v2} km/h to get hours, then multiply by 60.`,
        fr: `Vitesse combinée = ${v1 + v2} km/h. Divisez ${gap} par ${v1 + v2} pour obtenir les heures, puis × 60.`,
        ar: `السرعة المشتركة = ${v1 + v2} كم/ساعة. اقسم ${gap} على ${v1 + v2} لإيجاد الساعات ثم اضرب في 60.`,
      },
    ],
    explanation: {
      en: [
        `Combined speed: ${v1} + ${v2} = ${v1 + v2} km/h`,
        `Meeting time in hours: ${gap} ÷ ${v1 + v2} = ${timeHours} hours`,
        `Convert to minutes: ${timeHours} × 60 = ${timeMinutes} minutes`,
      ],
      fr: [
        `Vitesse combinée : ${v1} + ${v2} = ${v1 + v2} km/h`,
        `Temps en heures : ${gap} ÷ ${v1 + v2} = ${timeHours} heures`,
        `En minutes : ${timeHours} × 60 = ${timeMinutes} minutes`,
      ],
      ar: [
        `السرعة المشتركة: ${v1} + ${v2} = ${v1 + v2} كم/ساعة`,
        `زمن الالتقاء بالساعات: ${gap} ÷ ${v1 + v2} = ${timeHours} ساعات`,
        `التحويل إلى دقائق: ${timeHours} × 60 = ${timeMinutes} دقيقة`,
      ],
    },
  };
}

function generateSharingProblem(difficulty: Difficulty, rng: () => number): WordProblem {
  const person = pickRandom(rng, NAMES);
  const friends = difficulty === 'easy' ? randInt(rng, 3, 5) : randInt(rng, 4, 8);
  const perPerson = difficulty === 'easy' ? randInt(rng, 8, 22) : randInt(rng, 14, 42);
  const kept = difficulty === 'easy' ? randInt(rng, 4, 15) : randInt(rng, 10, 35);
  const total = friends * perPerson + kept;

  return {
    id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
    domain: 'sharing',
    difficulty,
    title: { en: 'Fair Share & Remainder', fr: 'Partage Équitable', ar: 'التوزيع العادل' },
    story: {
      en: `${person.en} collects ${total} stickers, keeps ${kept} for a personal album, and distributes the rest equally among ${friends} friends.`,
      fr: `${person.fr} possède ${total} autocollants, en garde ${kept} pour son album et partage le reste équitablement entre ${friends} amis.`,
      ar: `يمتلك ${person.ar} عدد ${total} ملصقاً، احتفظ بـ ${kept} ملصقاً لنفسه، ووزّع الباقي بالتساوي على ${friends} من أصدقائه.`,
    },
    question: {
      en: 'How many stickers does each friend receive?',
      fr: 'Combien d’autocollants reçoit chaque ami ?',
      ar: 'كم ملصقاً يحصل عليه كل صديق؟',
    },
    unit: { en: 'stickers', fr: 'autocollants', ar: 'ملصق' },
    answer: perPerson,
    tolerance: 0,
    hints: [
      {
        en: 'Subtract the kept stickers from the total before dividing.',
        fr: 'Soustrayez d’abord les autocollants gardés avant de diviser.',
        ar: 'اطرح الملصقات التي احتفظ بها من الإجمالي قبل القسمة.',
      },
      {
        en: `Remaining to share = ${total} − ${kept} = ${total - kept}.`,
        fr: `Reste à partager = ${total} − ${kept} = ${total - kept}.`,
        ar: `الباقي للتوزيع = ${total} − ${kept} = ${total - kept}.`,
      },
    ],
    explanation: {
      en: [
        `Remaining stickers: ${total} − ${kept} = ${total - kept}`,
        `Each friend gets: ${total - kept} ÷ ${friends} = ${perPerson} stickers`,
      ],
      fr: [
        `Reste à partager : ${total} − ${kept} = ${total - kept}`,
        `Part par ami : ${total - kept} ÷ ${friends} = ${perPerson} autocollants`,
      ],
      ar: [
        `الباقي للتوزيع: ${total} − ${kept} = ${total - kept}`,
        `نصيب كل صديق: ${total - kept} ÷ ${friends} = ${perPerson} ملصقاً`,
      ],
    },
  };
}

function generateRatiosProblem(difficulty: Difficulty, rng: () => number): WordProblem {
  const rA = randInt(rng, 2, 5);
  const rB = randInt(rng, 3, 7);
  const mult = difficulty === 'easy' ? randInt(rng, 3, 6) : randInt(rng, 5, 14);
  const totalParts = rA + rB;
  const totalLiters = totalParts * mult;
  const partBVal = rB * mult;

  return {
    id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
    domain: 'ratios',
    difficulty,
    title: { en: 'Studio Paint Mixture', fr: 'Mélange de Couleurs', ar: 'نسبة مزج الألوان' },
    story: {
      en: `To mix a custom teal shade, an artist combines blue and green paint in a ratio of ${rA}:${rB}. She prepares ${totalLiters} liters of the mixture in total.`,
      fr: `Pour créer une teinte turquoise, un artiste mélange du bleu et du vert selon un ratio de ${rA}:${rB}. Il prépare ${totalLiters} litres au total.`,
      ar: `لتحضير درجة لونية خاصة، يمزج رسام اللون الأزرق والأخضر بنسبة ${rA}:${rB}. إذا حضّر ${totalLiters} لتراً من المزيج إجمالاً.`,
    },
    question: {
      en: 'How many liters of green paint are used?',
      fr: 'Combien de litres de peinture verte sont utilisés ?',
      ar: 'كم لتراً من اللون الأخضر تم استخدامه؟',
    },
    unit: { en: 'L', fr: 'L', ar: 'لتر' },
    answer: partBVal,
    tolerance: 0,
    hints: [
      {
        en: 'Add the two ratio numbers to find the total number of equal parts.',
        fr: 'Additionnez les deux termes du ratio pour trouver le nombre total de parts.',
        ar: 'اجمع حدي النسبة لمعرفة إجمالي عدد الحصص المتساوية.',
      },
      {
        en: `Total parts = ${rA} + ${rB} = ${totalParts}. One part equals ${totalLiters} ÷ ${totalParts} = ${mult} L.`,
        fr: `Total de parts = ${rA} + ${rB} = ${totalParts}. Une part vaut ${totalLiters} ÷ ${totalParts} = ${mult} L.`,
        ar: `إجمالي الحصص = ${rA} + ${rB} = ${totalParts}. قيمة الحصة الواحدة = ${totalLiters} ÷ ${totalParts} = ${mult} لتر.`,
      },
    ],
    explanation: {
      en: [
        `Total ratio parts: ${rA} + ${rB} = ${totalParts}`,
        `Volume per part: ${totalLiters} ÷ ${totalParts} = ${mult} L`,
        `Green paint (${rB} parts): ${rB} × ${mult} = ${partBVal} L`,
      ],
      fr: [
        `Total des parts : ${rA} + ${rB} = ${totalParts}`,
        `Volume d’une part : ${totalLiters} ÷ ${totalParts} = ${mult} L`,
        `Peinture verte (${rB} parts) : ${rB} × ${mult} = ${partBVal} L`,
      ],
      ar: [
        `مجموع أجزاء النسبة: ${rA} + ${rB} = ${totalParts}`,
        `حجم الجزء الواحد: ${totalLiters} ÷ ${totalParts} = ${mult} لتر`,
        `كمية اللون الأخضر (${rB} أجزاء): ${rB} × ${mult} = ${partBVal} لتراً`,
      ],
    },
  };
}

function generateGeometryProblem(difficulty: Difficulty, rng: () => number): WordProblem {
  if (difficulty === 'easy' || difficulty === 'medium') {
    const length = randInt(rng, 10, 26);
    const width = randInt(rng, 6, length - 2);
    const askPerimeter = rng() < 0.45;

    if (askPerimeter) {
      const perim = 2 * (length + width);
      return {
        id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
        domain: 'geometry',
        difficulty,
        title: { en: 'Garden Fencing', fr: 'Clôture du Jardin', ar: 'سياج الحديقة' },
        story: {
          en: `A rectangular courtyard measures ${length} meters long and ${width} meters wide.`,
          fr: `Une cour rectangulaire mesure ${length} mètres de long et ${width} mètres de large.`,
          ar: `ساحة مستطيلة الشكل طولها ${length} متراً وعرضها ${width} متراً.`,
        },
        question: {
          en: 'How many meters of fencing are needed to enclose the entire perimeter?',
          fr: 'Combien de mètres de clôture faut-il pour entourer tout le périmètre ?',
          ar: 'كم متراً من السياج نحتاج لإحاطة المحيط بالكامل؟',
        },
        unit: { en: 'm', fr: 'm', ar: 'متر' },
        answer: perim,
        tolerance: 0,
        hints: [
          {
            en: 'A rectangle has two lengths and two widths.',
            fr: 'Un rectangle possède deux longueurs et deux largeurs.',
            ar: 'المستطيل له طولان وعرضان.',
          },
          {
            en: `Perimeter = 2 × (${length} + ${width}).`,
            fr: `Périmètre = 2 × (${length} + ${width}).`,
            ar: `المحيط = 2 × (${length} + ${width}).`,
          },
        ],
        explanation: {
          en: [
            `Sum of length and width: ${length} + ${width} = ${length + width} m`,
            `Perimeter: 2 × ${length + width} = ${perim} m`,
          ],
          fr: [
            `Somme longueur + largeur : ${length} + ${width} = ${length + width} m`,
            `Périmètre : 2 × ${length + width} = ${perim} m`,
          ],
          ar: [
            `مجموع الطول والعرض: ${length} + ${width} = ${length + width} متر`,
            `المحيط: 2 × ${length + width} = ${perim} متراً`,
          ],
        },
      };
    }

    const area = length * width;
    return {
      id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
      domain: 'geometry',
      difficulty,
      title: { en: 'Studio Floor Area', fr: 'Surface au Sol', ar: 'مساحة الأرضية' },
      story: {
        en: `An architect designs a rectangular studio floor that is ${length} m long and ${width} m wide.`,
        fr: `Un architecte conçoit un sol rectangulaire de ${length} m de long sur ${width} m de large.`,
        ar: `يصمم مهندس أرضية قاعة مستطيلة طولها ${length} متراً وعرضها ${width} متراً.`,
      },
      question: {
        en: 'What is the total area in square meters?',
        fr: 'Quelle est la surface totale en mètres carrés ?',
        ar: 'ما هي المساحة الإجمالية بالمتر المربع؟',
      },
      unit: { en: 'm²', fr: 'm²', ar: 'م²' },
      answer: area,
      tolerance: 0,
      hints: [
        {
          en: 'Multiply the length by the width of the rectangle.',
          fr: 'Multipliez la longueur par la largeur du rectangle.',
          ar: 'اضرب الطول في العرض لإيجاد مساحة المستطيل.',
        },
        {
          en: `Area = ${length} × ${width}.`,
          fr: `Surface = ${length} × ${width}.`,
          ar: `المساحة = ${length} × ${width}.`,
        },
      ],
      explanation: {
        en: [`Area = ${length} m × ${width} m = ${area} m²`],
        fr: [`Surface = ${length} m × ${width} m = ${area} m²`],
        ar: [`المساحة = ${length} × ${width} = ${area} م²`],
      },
    };
  }

  // Hard / Master: Outer garden minus inner pool area
  const outerW = randInt(rng, 14, 28);
  const outerH = randInt(rng, 12, 22);
  const innerW = randInt(rng, 4, outerW - 4);
  const innerH = randInt(rng, 4, outerH - 4);
  const pavedArea = outerW * outerH - innerW * innerH;

  return {
    id: `wp_${Date.now()}_${Math.floor(rng() * 100000)}`,
    domain: 'geometry',
    difficulty,
    title: { en: 'Poolside Deck Area', fr: 'Terrasse autour de la Piscine', ar: 'مساحة الممر المحيط بالمسبح' },
    story: {
      en: `A rectangular courtyard measuring ${outerW} m by ${outerH} m has a rectangular reflecting pool inside it measuring ${innerW} m by ${innerH} m. The remaining space is tiled.`,
      fr: `Une cour de ${outerW} m sur ${outerH} m contient un bassin central de ${innerW} m sur ${innerH} m. Le reste de la surface est carrelé.`,
      ar: `فناء مستطيل أبعاده ${outerW} م × ${outerH} م يحتوي بداخله على مسبح مستطيل أبعاده ${innerW} م × ${innerH} م، وباقي المساحة مبلطة.`,
    },
    question: {
      en: 'What is the area of the tiled section in square meters?',
      fr: 'Quelle est la surface de la partie carrelée en m² ?',
      ar: 'ما مساحة الجزء المبلط بالمتر المربع؟',
    },
    unit: { en: 'm²', fr: 'm²', ar: 'م²' },
    answer: pavedArea,
    tolerance: 0,
    hints: [
      {
        en: 'Find the full courtyard area and subtract the inner pool area.',
        fr: 'Calculez la surface totale de la cour puis soustrayez celle du bassin.',
        ar: 'احسب مساحة الفناء الكلي ثم اطرح منها مساحة المسبح الداخلي.',
      },
      {
        en: `Courtyard = ${outerW * outerH} m², Pool = ${innerW * innerH} m².`,
        fr: `Cour = ${outerW * outerH} m², Bassin = ${innerW * innerH} m².`,
        ar: `مساحة الفناء = ${outerW * outerH} م²، ومساحة المسبح = ${innerW * innerH} م².`,
      },
    ],
    explanation: {
      en: [
        `Courtyard area: ${outerW} × ${outerH} = ${outerW * outerH} m²`,
        `Pool area: ${innerW} × ${innerH} = ${innerW * innerH} m²`,
        `Tiled area: ${outerW * outerH} − ${innerW * innerH} = ${pavedArea} m²`,
      ],
      fr: [
        `Surface de la cour : ${outerW} × ${outerH} = ${outerW * outerH} m²`,
        `Surface du bassin : ${innerW} × ${innerH} = ${innerW * innerH} m²`,
        `Surface carrelée : ${outerW * outerH} − ${innerW * innerH} = ${pavedArea} m²`,
      ],
      ar: [
        `مساحة الفناء الكلي: ${outerW} × ${outerH} = ${outerW * outerH} م²`,
        `مساحة المسبح: ${innerW} × ${innerH} = ${innerW * innerH} م²`,
        `المساحة المبلطة: ${outerW * outerH} − ${innerW * innerH} = ${pavedArea} م²`,
      ],
    },
  };
}

export function generateWordProblem(
  difficulty: Difficulty,
  domain?: WordDomain,
  rng: () => number = Math.random
): WordProblem {
  const domains: WordDomain[] = ['shopping', 'distance', 'sharing', 'ratios', 'geometry'];
  const chosenDomain = domain ?? pickRandom(rng, domains);

  switch (chosenDomain) {
    case 'shopping':
      return generateShoppingProblem(difficulty, rng);
    case 'distance':
      return generateDistanceProblem(difficulty, rng);
    case 'sharing':
      return generateSharingProblem(difficulty, rng);
    case 'ratios':
      return generateRatiosProblem(difficulty, rng);
    case 'geometry':
      return generateGeometryProblem(difficulty, rng);
  }
}
