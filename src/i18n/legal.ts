// Legal page content per language. Plain data so both pages render from one component.
type Lang = 'en' | 'ar'

export interface LegalDoc {
  title: string
  updated: string
  intro: string
  sections: { h: string; p: string }[]
}

export const LEGAL_UPDATED: Record<Lang, string> = { en: 'December 12, 2026', ar: '12 ديسمبر 2026' }

export const LEGAL: Record<Lang, { privacy: LegalDoc; terms: LegalDoc }> = {
  en: {
    privacy: {
      title: 'Privacy Policy',
      updated: 'Last updated December 12, 2026',
      intro:
        'QR Studio by ZoulCode is a static website. All QR code generation, customization, logo processing and file export happen in your web browser, on your device. This policy describes exactly what the application does with data.',
      sections: [
        { h: 'What we collect', p: 'Nothing. The application has no backend, no database and no user accounts. It does not send the content you enter, the logos you add or the files you export to any server.' },
        { h: 'Content you enter', p: 'Text, links, Wi-Fi passwords, contact details and any other content is held in your browser’s memory only while the page is open. It is encoded into the QR image locally and discarded when you close or reload the page.' },
        { h: 'Logos', p: 'Uploaded logo files are read, checked and resized by your browser and embedded directly in your QR code. They are never uploaded and are not stored after you leave the page.' },
        { h: 'Local storage (optional)', p: 'If you turn on “Remember my design on this device” in the Advanced settings, your style settings (patterns, colors, frame and export options, but not your content or logo) are saved in your browser’s local storage so they are restored next time. Turning the option off deletes them. Nothing in local storage is sent anywhere.' },
        { h: 'Offline cache', p: 'The application registers a service worker that caches its own files (HTML, scripts, styles, fonts and icons) so it loads quickly and works offline. It never caches the QR codes you create or the content you enter.' },
        { h: 'Location', p: 'The Location type offers a “Use my current location” button. Your browser asks for permission first, and the coordinates are only placed in the form on your device.' },
        { h: 'Cookies, analytics and advertising', p: 'The application sets no cookies and includes no analytics, tracking pixels, advertising or third-party scripts. Fonts and icons are bundled with the app, so no third-party requests are made.' },
        { h: 'Hosting', p: 'Like every website, the server that delivers the application’s files (the hosting provider) may process standard technical request data, such as your IP address and browser type, to deliver and secure the site. This happens before the app runs and never includes the content you create in the app.' },
        { h: 'External links', p: 'Links to other websites, such as zoulcode.com, are governed by those websites’ own policies.' },
        { h: 'Changes', p: 'If the application’s behavior changes, this policy will be updated and the date above revised.' },
      ],
    },
    terms: {
      title: 'Terms of Use',
      updated: 'Last updated December 12, 2026',
      intro: 'By using QR Studio, you agree to these terms. If you do not agree, please do not use the application.',
      sections: [
        { h: 'Free to use', p: 'The application is free for personal and commercial use. There are no paid plans, and no account is required.' },
        { h: 'Your QR codes', p: 'You own the QR codes you create and may use them for any lawful purpose, including commercial products and printed materials. You are responsible for the content you encode and for having the rights to any logo or text you include.' },
        { h: 'Acceptable use', p: 'Do not use the application to create codes that link to malware, phishing, fraud or other unlawful content.' },
        { h: 'No warranty', p: 'The application is provided “as is”, without warranties of any kind. A built-in scan check helps catch problems, but always test your codes with several devices before printing or distributing them.' },
        { h: 'Limitation of liability', p: 'To the extent permitted by law, ZoulCode is not liable for any damages arising from your use of the application or the codes it produces.' },
        { h: 'Changes', p: 'These terms may be updated from time to time. Continued use after changes means you accept the revised terms.' },
      ],
    },
  },
  ar: {
    privacy: {
      title: 'سياسة الخصوصية',
      updated: 'آخر تحديث: 12 ديسمبر 2026',
      intro:
        'QR Studio من ZoulCode موقع ثابت. كل عمليات إنشاء رموز QR وتخصيصها ومعالجة الشعار وتصدير الملفات تتم داخل متصفحك وعلى جهازك. توضّح هذه السياسة بالضبط ما يفعله التطبيق بالبيانات.',
      sections: [
        { h: 'ما الذي نجمعه', p: 'لا شيء. لا يملك التطبيق خادمًا خلفيًا ولا قاعدة بيانات ولا حسابات مستخدمين. ولا يرسل المحتوى الذي تكتبه أو الشعارات التي تضيفها أو الملفات التي تصدّرها إلى أي خادم.' },
        { h: 'المحتوى الذي تدخله', p: 'النصوص والروابط وكلمات مرور الواي فاي وبيانات الاتصال وأي محتوى آخر تبقى في ذاكرة المتصفح فقط ما دامت الصفحة مفتوحة. يتم ترميزها داخل صورة QR محليًا ثم تُمحى عند إغلاق الصفحة أو إعادة تحميلها.' },
        { h: 'الشعارات', p: 'تُقرأ ملفات الشعار المرفوعة وتُفحص وتُغيَّر أبعادها داخل المتصفح ثم تُدمج مباشرة في رمز QR. لا تُرفع إلى أي مكان ولا تُحفظ بعد مغادرتك الصفحة.' },
        { h: 'التخزين المحلي (اختياري)', p: 'إذا فعّلت خيار «تذكّر تصميمي على هذا الجهاز» في الإعدادات المتقدمة، تُحفظ إعدادات الشكل (الأنماط والألوان والإطار وخيارات التصدير، دون محتواك أو شعارك) في التخزين المحلي للمتصفح لاستعادتها في الزيارة التالية. إيقاف الخيار يحذفها. ولا يُرسل شيء من التخزين المحلي إلى أي جهة.' },
        { h: 'التخزين المؤقت للعمل دون اتصال', p: 'يسجّل التطبيق عامل خدمة (Service Worker) يخزّن ملفاته الخاصة (HTML والسكربتات والأنماط والخطوط والأيقونات) ليُفتح بسرعة ويعمل دون اتصال. ولا يخزّن أبدًا رموز QR التي تنشئها ولا المحتوى الذي تدخله.' },
        { h: 'الموقع', p: 'يوفّر نوع «الموقع» زر «استخدم موقعي الحالي». يطلب المتصفح إذنك أولًا، ولا توضع الإحداثيات إلا في النموذج على جهازك.' },
        { h: 'ملفات تعريف الارتباط والتحليلات والإعلانات', p: 'لا يضع التطبيق أي ملفات تعريف ارتباط، ولا يتضمن تحليلات أو وحدات تتبع أو إعلانات أو سكربتات من جهات خارجية. الخطوط والأيقونات مضمّنة في التطبيق، لذلك لا تُجرى أي طلبات إلى جهات خارجية.' },
        { h: 'الاستضافة', p: 'كأي موقع، قد يعالج الخادم الذي يوصل ملفات التطبيق (مزوّد الاستضافة) بيانات الطلب التقنية المعتادة، مثل عنوان IP ونوع المتصفح، لتقديم الموقع وتأمينه. يحدث هذا قبل تشغيل التطبيق ولا يشمل أبدًا المحتوى الذي تنشئه داخله.' },
        { h: 'الروابط الخارجية', p: 'الروابط إلى مواقع أخرى، مثل zoulcode.com، تخضع لسياسات تلك المواقع.' },
        { h: 'التغييرات', p: 'إذا تغيّر سلوك التطبيق ستُحدَّث هذه السياسة ويُعدَّل التاريخ أعلاه.' },
      ],
    },
    terms: {
      title: 'شروط الاستخدام',
      updated: 'آخر تحديث: 12 ديسمبر 2026',
      intro: 'باستخدامك QR Studio فإنك توافق على هذه الشروط. إذا لم توافق عليها، فيرجى عدم استخدام التطبيق.',
      sections: [
        { h: 'مجاني الاستخدام', p: 'التطبيق مجاني للاستخدام الشخصي والتجاري. لا توجد خطط مدفوعة، ولا حاجة إلى حساب.' },
        { h: 'رموز QR الخاصة بك', p: 'تملك رموز QR التي تنشئها ويمكنك استخدامها لأي غرض قانوني، بما في ذلك المنتجات التجارية والمطبوعات. أنت مسؤول عن المحتوى الذي ترمّزه وعن امتلاك حقوق أي شعار أو نص تضيفه.' },
        { h: 'الاستخدام المقبول', p: 'لا تستخدم التطبيق لإنشاء رموز تؤدي إلى برمجيات خبيثة أو تصيّد أو احتيال أو أي محتوى غير قانوني.' },
        { h: 'عدم وجود ضمان', p: 'يُقدَّم التطبيق «كما هو» دون أي ضمانات. يساعد فحص المسح المدمج في اكتشاف المشكلات، لكن اختبر رموزك دائمًا على عدة أجهزة قبل طباعتها أو توزيعها.' },
        { h: 'حدود المسؤولية', p: 'إلى الحد الذي يسمح به القانون، لا تتحمل ZoulCode أي مسؤولية عن أضرار ناتجة عن استخدامك للتطبيق أو الرموز التي ينتجها.' },
        { h: 'التغييرات', p: 'قد تُحدَّث هذه الشروط من وقت لآخر. استمرارك في الاستخدام بعد التغيير يعني قبولك للشروط المعدّلة.' },
      ],
    },
  },
}
