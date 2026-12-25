const plural = new Intl.PluralRules("ar");

/** Arabic counted nouns: 1 and 2 are words, 3–10 take the plural, 11+ the singular. */
function count(n: number, forms: { one: string; two: string; few: string; other: string }): string {
  const rule = plural.select(n);
  if (rule === "one") return forms.one;
  if (rule === "two") return forms.two;
  return `${n} ${rule === "few" ? forms.few : forms.other}`;
}

// Arabic interface text. Simple, clear Modern Standard Arabic; technical terms stay in English.
// Inline code goes between backticks. Numbers use Western digits, like the code they sit next to.

const ar = {
  locale: "ar",
  dir: "rtl",
  brandTagline: "تدريب على مقابلات البرمجة",
  skipToContent: "انتقل إلى المحتوى",
  trailLabel: "مكانك في الخريطة",
  codeLabel: "الكود",
  nav: {
    label: "التنقل الرئيسي",
    map: "الخريطة",
    mock: "مقابلة تجريبية",
  },
  theme: {
    toDark: "فعّل الوضع الداكن",
    toLight: "فعّل الوضع الفاتح",
  },
  footer: {
    note: "تقدّمك محفوظ في هذا المتصفح فقط.",
    oldSite: "الموقع القديم",
  },
  home: {
    title: "جهّز نفسك لمقابلة البرمجة، بالعربي.",
    lead: "تجيب عن أسئلة مقابلات حقيقية في JavaScript و React، ثم ترى الإجابة التي تقولها في المقابلة وتعرف أين تحتاج مراجعة.",
    start: "ابدأ من أول محطة",
    continue: "أكمل من حيث توقفت",
    review: "راجع ما لم تعرفه",
    allDone: "أنهيت كل المحطات. جرّب مقابلة تجريبية",
    mockLink: "أو جرّب مقابلة تجريبية من 5 أسئلة",
  },
  map: {
    title: "خريطة المواضيع",
    intro: "كل محطة موضوع. ابدأ من أول خط JavaScript، وخط React يتفرع من محطة Closures، لأن الـ hooks تعتمد عليها.",
    lineLabel: (name: string) => `خط ${name}`,
    progress: (done: number, total: number) => `${done} من ${total}`,
    stationLabel: (title: string, done: number, total: number) => `${title}: أنهيت ${done} من ${total}`,
    next: "التالي",
    legendLabel: "مفتاح الخريطة",
    legend: {
      notStarted: "لم تبدأ",
      inProgress: "بدأت",
      done: "أنهيت",
    },
  },
  topic: {
    allStations: "كل المحطات",
    steps: "خطوات المحطة",
    question: "سؤال",
    challenge: "تحدي كود",
    status: {
      new: "جديد",
      review: "تحتاج مراجعة",
      done: "أنهيت",
    },
    start: "ابدأ المحطة",
    continue: "تابع المحطة",
    again: "راجع المحطة من أولها",
    notFound: "هذه المحطة غير موجودة.",
  },
  level: {
    junior: "Junior",
    mid: "Mid",
  },
  question: {
    eyebrow: "سؤال مقابلة",
    showAnswer: "أظهر الإجابة",
    output: "الناتج",
    short: "قلها في المقابلة",
    deep: "الشرح الأعمق",
    mistake: "خطأ شائع",
    selfCheck: "هل كنت تعرف الإجابة؟",
    knew: "كنت أعرفها",
    didNotKnow: "لم أكن أعرفها",
    savedKnown: "سجّلناها كسؤال تعرفه.",
    savedUnknown: "سجّلناها للمراجعة. ستظهر لك مرة أخرى في المقابلة التجريبية.",
    next: "الخطوة التالية",
    backToStation: "ارجع إلى المحطة",
  },
  challenge: {
    eyebrow: "تحدي كود",
    editorHeading: "محرر الكود",
    editorLabel: (name: string) => `محرر الكود: اكتب الدالة ${name}`,
    editorHint: "داخل المحرر: Tab للمسافة البادئة. للخروج منه: Esc ثم Tab.",
    run: "شغّل الكود",
    running: "يعمل…",
    runShortcut: "Ctrl + Enter",
    reset: "ارجع للكود الأول",
    resetConfirm: "سيُحذف ما كتبته في هذا التحدي. هل تريد المتابعة؟",
    results: "نتائج الاختبارات",
    notRunYet: "شغّل الكود لترى نتيجة كل اختبار.",
    passed: "نجح",
    failed: "فشل",
    expected: "المتوقع",
    actual: "الناتج",
    threw: "حدث خطأ",
    summary: (passed: number, total: number) => `نجح ${passed} من ${total}`,
    allPassed: "كل الاختبارات نجحت. أحسنت.",
    consoleOutput: "مخرجات console",
    timeout: "أوقفنا الكود بعد ثانيتين. غالبًا توجد حلقة لا تنتهي.",
    compileError: "في الكود خطأ يمنع تشغيله:",
    missingFunction: (name: string) => `لم نجد دالة باسم \`${name}\`. تأكد أنك لم تغيّر اسمها.`,
    sandboxError: "تعذّر تشغيل الكود في هذا المتصفح:",
    isolation: "يعمل كودك في مساحة معزولة: بدون إنترنت، وبدون وصول إلى بيانات الموقع، ويتوقف بعد ثانيتين.",
    showSolution: "اعرض حلًا مقترحًا",
    hideSolution: "أخفِ الحل",
    solutionTitle: "حل مقترح",
  },
  mock: {
    title: "مقابلة تجريبية",
    intro: "5 أسئلة و10 دقائق. أجب بصوت عالٍ كأنك أمام من يقابلك، ثم افتح الإجابة وقيّم نفسك بصدق.",
    howTitle: "كيف تعمل",
    how: [
      "نختار الأسئلة التي لم تعرفها أولًا، ثم الجديدة.",
      "المؤقت للمقابلة كلها، وليس لكل سؤال.",
      "في النهاية ترى المواضيع التي تحتاج مراجعة.",
    ],
    start: "ابدأ المقابلة",
    questionOf: (i: number, n: number) => `السؤال ${i} من ${n}`,
    timeLeft: "الوقت المتبقي",
    oneMinuteLeft: "بقيت دقيقة واحدة",
    skip: "تخطَّ السؤال",
    finishNow: "أنهِ المقابلة الآن",
    timeUp: "انتهى الوقت.",
    summaryTitle: "ملخص المقابلة",
    summaryLine: (known: number, total: number, minutes: string) =>
      `عرفت ${known} من ${total} أسئلة، في ${minutes}.`,
    weakTitle: "مواضيع تحتاج مراجعة",
    weakNone: "لم تظهر مواضيع ضعيفة في هذه المقابلة. أحسنت.",
    weakItem: (missed: number, asked: number) => `لم تعرف ${missed} من ${asked}`,
    answersTitle: "إجاباتك",
    answer: {
      known: "عرفتها",
      unknown: "لم تعرفها",
      skipped: "لم تُجب",
    },
    again: "مقابلة جديدة",
    toMap: "ارجع إلى الخريطة",
  },
  notFound: {
    title: "الصفحة غير موجودة",
    body: "ربما تغيّر الرابط. ارجع إلى الخريطة واختر محطة.",
    action: "ارجع إلى الخريطة",
  },
  formatDuration: (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    const min = count(m, { one: "دقيقة واحدة", two: "دقيقتان", few: "دقائق", other: "دقيقة" });
    const sec = count(s, { one: "ثانية واحدة", two: "ثانيتان", few: "ثوانٍ", other: "ثانية" });
    if (m === 0) return sec;
    return s === 0 ? min : `${min} و${sec}`;
  },
};

export default ar;
export type Dictionary = typeof ar;
