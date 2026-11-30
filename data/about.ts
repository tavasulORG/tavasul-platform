import type { OrganizationInfo } from "@/types";

/**
 * Default About-page content; the admin edits it under organization_info and this is the fallback.
 * The English copy follows the association's organizational profile; Arabic and Turkish carry the same meaning.
 */
export const aboutData: OrganizationInfo = {
  licenseNumber: "34-292-049",
  foundedYear: 2025,
  foundationCity: "إسطنبول - تركيا (İstanbul, Türkiye)",
  originHeritage: "مؤسسة التواصل للتنمية الإنسانية - خبرة ميدانية تتجاوز 30 عاماً",

  ourStory: {
    ar: {
      title: "قصتنا وجذورنا الميدانية",
      lead: "وُلدت جمعية تواصل للإغاثة والتنمية من رحم تجربة إنسانية ميدانية عميقة؛ إذ يمتد جذورها إلى مؤسسة التواصل للتنمية الإنسانية في اليمن، التي راكمت على مدار سنوات خبرة ميدانية في أشد بيئات العمل الإنساني تعقيداً وصعوبة في العالم.",
      body: "جاء تأسيس جمعية التواصل للإغاثة والتنمية في إسطنبول ليكون امتداداً لهذه التجربة المتراكمة؛ فكوادرها هم من رواد العمل الإنساني الإغاثي والتنموي لخبرة تزيد عن 30 عاماً، يحملون معهم رصيداً من النجاحات الميدانية وخبرة التعامل مع الجهات المانحة المحلية والدولية، وإدارة المشاريع المتنوعة، وبناء الشراكات الاستراتيجية — ليُوظَّف كله اليوم خدمة للمجتمعات المستهدفة في تركيا واليمن وسوريا وفلسطين وكذلك عدد من الدول المنكوبة في قارة أفريقيا.",
    },
    tr: {
      title: "Hikâyemiz",
      lead: "Tavasul Yardım ve Kalkınma Derneği, Yemen'deki Al-Twasul for Human Development kuruluşunda kök salan ve karmaşık insani ortamlarda yardım ve kalkınma operasyonlarında geniş deneyim biriktiren, sahaya dayalı bir insani mirastan doğmuştur.",
      body: "Bu mirasın bir uzantısı olarak İstanbul'da kurulan dernek, personelinin insani yardım, acil yardım ve kalkınma alanlarındaki 30 yılı aşkın ortak tecrübesinden güç alır. Bu birikim; proje uygulama ve yönetimini, yerel ve uluslararası bağışçılarla çalışmayı ve stratejik ortaklıklar kurmayı kapsar. Dernek bu tecrübeyi Türkiye, Yemen, Suriye ve Filistin'deki ve Afrika'da krizden etkilenen çeşitli ülkelerdeki hedef toplulukların hizmetine sunar.",
    },
    en: {
      title: "Our Story",
      lead: "Tavasul Relief and Development Association emerged from a field-based humanitarian legacy rooted in Al-Twasul for Human Development in Yemen, which has accumulated extensive experience in relief and development operations within complex humanitarian environments.",
      body: "Established in Istanbul as an extension of this legacy, the association draws upon over 30 years of collective expertise among its personnel in humanitarian, relief, and development work. Its track record encompasses project implementation and management, engagement with local and international donors, and building strategic partnerships. The association leverages this expertise to serve target communities in Türkiye, Yemen, Syria, Palestine, and alongside several crisis-affected countries across Africa.",
    },
  },

  whoWeAre: {
    ar: {
      title: "من نحن",
      content: "تواصل للإغاثة والتنمية هي جمعية إنسانية تركية غير ربحية، تأسست عام 2025م في إسطنبول – تركيا بترخيص رقم (34-292-049) صادر من مديرية العلاقات مع منظمات المجتمع المدني في ولاية إسطنبول - تركيا. تُعنى بالعمل الإنساني بقسميه الإغاثي والتنموي، وتسعى لمدّ جسور الدعم والمساندة للمجتمعات المنكوبة والفئات المجتمعية المستحقة للدعم في تركيا وسوريا واليمن وفلسطين وكذلك عدد من الدول المحتاجة في قارة أفريقيا، من خلال سلسلة برامج ومشاريع مستدامة وطويلة الأثر تحفظ الكرامة الإنسانية وتُسهم في تمكين الأفراد مجتمعياً. تُنفّذ المؤسسة تدخلاتها وفق منظومة مؤسسية رشيدة تُعلي من شأن الحوكمة والامتثال وكفاءة الأداء، في تناسق تام مع المعايير الإنسانية والتنموية الدولية المعتمدة، وذلك بالشراكة الفاعلة مع الجهات المانحة والمؤسسات المحلية والدولية وتحت إشراف الحكومات الرسمية.",
    },
    tr: {
      title: "Biz Kimiz",
      content: "Tavasul Yardım ve Kalkınma Derneği, 2025 yılında İstanbul'da, İstanbul Valiliği İl Sivil Toplumla İlişkiler Müdürlüğü tarafından verilen (34-292-049) sicil numarasıyla kurulmuş, kâr amacı gütmeyen bir Türk insani yardım derneğidir. Hem acil yardım hem de kalkınma alanlarında insani çalışmalara kendini adayan dernek; Türkiye, Suriye, Yemen ve Filistin'deki krizden etkilenen topluluklara ve kırılgan kesimlere, ayrıca Afrika'daki ihtiyaç sahibi pek çok ülkeye destek ve yardım köprüleri kurmayı amaçlar. Bunu, insan onurunu koruyan ve bireyler ile toplulukları kendi kendine yeter hale getiren, sürdürülebilir ve uzun vadeli etki yaratan program ve projelerle gerçekleştirir. Dernek, müdahalelerini yönetişim, uyum ve operasyonel verimliliği esas alan sağlam bir kurumsal çerçevede, uluslararası kabul görmüş insani yardım ve kalkınma standartlarıyla tam uyum içinde yürütür. Tüm faaliyetler, bağışçılar ve yerel ile uluslararası kurumlarla aktif ortaklıklar aracılığıyla ve resmi devlet makamlarının denetiminde gerçekleştirilir.",
    },
    en: {
      title: "Who We Are",
      content: "Tavasul Relief and Development Association is a Turkish non-profit humanitarian association established in 2025 in Istanbul, Türkiye, under registration number (34-292-049), issued by the Provincial Directorate of Relations with Civil Society in Istanbul, Türkiye. Dedicated to humanitarian work across both relief and development sectors, the association strives to extend bridges of support and assistance to crisis-affected communities and vulnerable populations in Türkiye, Syria, Yemen, and Palestine, as well as several countries in need across Africa. This is achieved through a series of sustainable, long-term impact programs and projects that preserve human dignity and empower individuals and communities toward self-reliance. The organization implements its interventions through a sound institutional framework that upholds governance, compliance, and operational efficiency, in full alignment with internationally recognized humanitarian and development standards. All operations are carried out through active partnerships with donors and local and international institutions, under the supervision of official governmental authorities.",
    },
  },

  vision: {
    ar: "الريادة في صناعة الأثر الإنساني والتنموي المستدام وتمكين الإنسان في المجتمع.",
    tr: "Sürdürülebilir insani ve kalkınma etkisinde öncülük etmek ve toplumdaki bireyleri güçlendirmek.",
    en: "Pioneering sustainable humanitarian and development impact, and empowering individuals within society.",
  },

  mission: {
    ar: "نستجيب للاحتياجات الإنسانية الطارئة ونبني التمكين المجتمعي المستدام في مناطق الأزمات، بشراكات محلية ودولية معتمدة.",
    tr: "Krizden etkilenen bölgelerde, onaylı yerel ve uluslararası ortaklıklar aracılığıyla acil insani ihtiyaçlara yanıt vermek ve sürdürülebilir toplumsal güçlenmeyi inşa etmek.",
    en: "Responding to urgent humanitarian needs and building sustainable community empowerment in crisis-affected areas through accredited local and international partnerships.",
  },

  goals: [
    {
      id: "goal-1",
      ar: "المساهمة في تطوير وتنمية المجتمع (صحياً، واجتماعياً، وتعليمياً، وثقافياً، ومهنياً).",
      tr: "Sağlık, sosyal, eğitim, kültürel ve mesleki alanlarda toplumun gelişimine ve ilerlemesine katkıda bulunmak.",
      en: "Contributing to community development and advancement across health, social, educational, cultural, and vocational sectors.",
    },
    {
      id: "goal-2",
      ar: "العمل على دعم الأسر المنتجة وتفعيل دورها في المجتمع والاقتصاد المحلي.",
      tr: "Üretken aileleri desteklemek ve topluma etkin biçimde kazandırmak.",
      en: "Supporting productive families and integrating them effectively into society.",
    },
    {
      id: "goal-3",
      ar: "الاستجابة السريعة والفعالة لحالات الطوارئ والأزمات الإنسانية.",
      tr: "Acil durumlara ve insani krizlere hızlı ve etkili müdahalede bulunmak.",
      en: "Providing rapid and effective response to emergencies and humanitarian crises.",
    },
    {
      id: "goal-4",
      ar: "بناء قدرات المجتمعات المحلية والمشاركة في إيجاد حلول مستدامة لمشكلة الفقر.",
      tr: "Yerel toplulukların kapasitelerini geliştirmek ve yoksulluğa sürdürülebilir çözümler üretilmesine katkıda bulunmak.",
      en: "Building the capacities of local communities and participating in developing sustainable solutions to poverty.",
    },
    {
      id: "goal-5",
      ar: "التعاون والتواصل مع الهيئات والمؤسسات والجمعيات والمنظمات النظيرة وفقاً للقانون.",
      tr: "Yasalar çerçevesinde muadil kamu kurumları, kuruluşlar, dernekler ve örgütlerle iş birliği ve ağ kurmak.",
      en: "Collaborating and networking with counterpart authorities, institutions, associations, and organizations in accordance with the law.",
    },
  ],

  values: [
    {
      id: "val-1",
      number: "01",
      ar: "الإنسانية",
      tr: "İnsanilik",
      en: "Humanity",
      desc: {
        ar: "نحترم الإنسان ونصون كرامته ونحمي حقوقه، ونعمل دون أي تمييز.",
        tr: "İnsana saygı duyar, onurunu korur, haklarını gözetir ve hiçbir ayrım yapmadan çalışırız.",
        en: "We respect human beings, uphold their dignity, protect their rights, and operate without discrimination.",
      },
    },
    {
      id: "val-2",
      number: "02",
      ar: "الاستدامة",
      tr: "Sürdürülebilirlik",
      en: "Sustainability",
      desc: {
        ar: "نركّز على تحقيق الأثر طويل المدى عند تصميم برامج الجمعية ومشاريعها وتنفيذها، بما يمكّن المجتمعات من الاعتماد على ذاتها مع الوقت.",
        tr: "Derneğin program ve projelerini tasarlarken ve uygularken uzun vadeli etkiye odaklanır, toplulukların zamanla kendi kendine yetebilmesini sağlarız.",
        en: "We focus on achieving long-term impact when designing and implementing the association’s programs and projects, enabling communities to become self-reliant over time.",
      },
    },
    {
      id: "val-3",
      number: "03",
      ar: "الابتكار",
      tr: "Yenilikçilik",
      en: "Innovation",
      desc: {
        ar: "نتبنّى التفكير الإبداعي ونطوّر أفكاراً وحلولاً مبتكرة ذات قيمة مضافة.",
        tr: "Yaratıcı düşünceyi benimser, katma değer sağlayan yenilikçi fikir ve çözümler geliştiririz.",
        en: "We embrace creative thinking and develop innovative, value-added ideas and solutions.",
      },
    },
    {
      id: "val-4",
      number: "04",
      ar: "الشراكة",
      tr: "Ortaklık",
      en: "Partnership",
      desc: {
        ar: "نعزّز التعاون والتكامل مع الشركاء وأصحاب المصلحة لتحقيق أفضل النتائج وضمان استدامتها.",
        tr: "En iyi sonuçlara ulaşmak ve bunların sürekliliğini sağlamak için ortaklar ve paydaşlarla iş birliğini ve sinerjiyi güçlendiririz.",
        en: "We foster collaboration and synergy with partners and stakeholders to achieve optimal outcomes and ensure their sustainability.",
      },
    },
    {
      id: "val-5",
      number: "05",
      ar: "المؤسسية",
      tr: "Kurumsallık",
      en: "Institutionalism",
      desc: {
        ar: "نسعى إلى ترسيخ ثقافة العمل الجماعي ووحدة التفكير الاستراتيجي وتماسك الأداء المؤسسي.",
        tr: "Ekip çalışması, ortak stratejik düşünce ve tutarlı kurumsal davranış kültürünü yerleştirmeye çalışırız.",
        en: "We strive to instill a culture of teamwork, unified strategic thinking, and cohesive organizational conduct.",
      },
    },
    {
      id: "val-6",
      number: "06",
      ar: "الشفافية والمساءلة",
      tr: "Şeffaflık ve Hesap Verebilirlik",
      en: "Transparency and Accountability",
      desc: {
        ar: "نؤدي عملنا بوضوح ونزاهة، ونلتزم بالإفصاح الكامل لأصحاب المصلحة في إدارة الموارد وتنفيذ المشاريع.",
        tr: "İşimizi açıklık ve dürüstlükle yürütür, kaynak yönetimi ve proje uygulamasında paydaşları eksiksiz bilgilendirmeyi taahhüt ederiz.",
        en: "We conduct our work with clarity and integrity, committing to full disclosure to stakeholders in resource management and project implementation.",
      },
    },
  ],

  targetGroups: [
    { number: 1, ar: "النازحون داخلياً واللاجئون", tr: "Ülke İçinde Yerinden Edilmiş Kişiler ve Mülteciler", en: "Internally Displaced Persons (IDPs) and Refugees" },
    { number: 2, ar: "المرأة", tr: "Kadınlar", en: "Women" },
    { number: 3, ar: "الأطفال", tr: "Çocuklar", en: "Children" },
    { number: 4, ar: "كبار السن", tr: "Yaşlılar", en: "Older Persons" },
    { number: 5, ar: "الأشخاص ذوو الإعاقة", tr: "Engelli Bireyler", en: "Persons with Disabilities (PwDs)" },
    { number: 6, ar: "المرضى", tr: "Hastalar", en: "Patients" },
    { number: 7, ar: "الطلاب", tr: "Öğrenciler", en: "Students" },
    { number: 8, ar: "الشباب", tr: "Gençler", en: "Youth" },
    { number: 9, ar: "أصحاب الحرف والمهن المتخصصة", tr: "Zanaatkârlar ve Nitelikli Meslek Sahipleri", en: "Artisans and Skilled Professionals" },
  ],

  whyPartner: [
    {
      id: "why-1",
      ar: "معرفة عميقة بالسياق المحلي، ووصول ميداني إلى المناطق النائية.",
      tr: "Yerel bağlama derinlemesine hâkimiyet ve uzak bölgelere saha erişimi.",
      en: "Deep knowledge of the local context and field access to remote areas.",
    },
    {
      id: "why-2",
      ar: "قدرات مبنية على خبرة واسعة في العمل ضمن البيئات عالية المخاطر.",
      tr: "Yüksek riskli ortamlarda edinilmiş geniş deneyime dayanan kapasite.",
      en: "Capacity built on extensive experience working in high-risk environments.",
    },
    {
      id: "why-3",
      ar: "قدرة على تصميم مشاريع تمويل مشترك تجمع مانحاً دولياً وشريكاً محلياً وجهات حكومية وأممية.",
      tr: "Uluslararası bir bağışçıyı, yerel bir ortağı, kamu kurumlarını ve BM kuruluşlarını bir araya getiren ortak finansmanlı projeler tasarlama yetkinliği.",
      en: "Design capability to build co-financing projects bringing together an international donor, a local partner, and governmental and UN entities.",
    },
    {
      id: "why-4",
      ar: "وحدة معرفة متخصصة تُصدر تقييمات الاحتياجات وخرائط الفجوات والتقارير الميدانية الموثقة.",
      tr: "İhtiyaç analizleri, boşluk haritaları ve belgelenmiş saha raporları hazırlayan uzman bir bilgi birimi.",
      en: "A specialized knowledge unit that issues needs assessments, gap maps, and documented field reports.",
    },
    {
      id: "why-5",
      ar: "تقارير أثر دورية باللغات العربية والإنجليزية والتركية.",
      tr: "Arapça, İngilizce ve Türkçe periyodik etki raporları.",
      en: "Periodic impact reports in Arabic, English, and Turkish.",
    },
    {
      id: "why-6",
      ar: "نجمع بين الاستجابة الإنسانية السريعة وبرامج التنمية المستدامة وفق نموذج الترابط الثلاثي الذي يربط الإغاثة بالتنمية وبناء الصمود.",
      tr: "Hızlı insani müdahaleyi, yardım, kalkınma ve dayanıklılığı birbirine bağlayan Üçlü Bağlantı (Triple Nexus) modeline uygun olarak sürdürülebilir kalkınma programlarıyla birleştiririz.",
      en: "The association combines rapid humanitarian response with sustainable development programs in accordance with the Triple Nexus model linking relief, development, and resilience.",
    },
  ],

  theoryOfChange: [
    {
      id: "change-1",
      from: { ar: "من الإغاثة", tr: "Yardımdan", en: "From Aid" },
      to: { ar: "إلى المساندة", tr: "Desteğe", en: "To Support" },
    },
    {
      id: "change-2",
      from: { ar: "من الكفالة", tr: "Sponsorluktan", en: "From Sponsorship" },
      to: { ar: "إلى الاكتفاء الذاتي", tr: "Kendine Yeterliliğe", en: "To Self-Sufficiency" },
    },
    {
      id: "change-3",
      from: { ar: "من الإطعام", tr: "Beslenmeden", en: "From Nutrition" },
      to: { ar: "إلى التنمية", tr: "Kalkınmaya", en: "To Development" },
    },
  ],

  governance: {
    boardOfDirectors: [
      { name: "د. عبد السلام المقطري", roleAr: "رئيس مجلس الإدارة", roleTr: "Yönetim Kurulu Başkanı", roleEn: "President of the Board" },
      { name: "م. رائد عثمان", roleAr: "نائب الرئيس والمدير التنفيذي", roleTr: "Başkan Yardımcısı ve Genel Müdür", roleEn: "Vice President & CEO" },
      { name: "أ. محمد الكندي", roleAr: "أمين السر والرقابة والحوكمة", roleTr: "Genel Sekreter ve Denetçi", roleEn: "Secretary & Governance Officer" },
      { name: "أ. خليل يلماز", roleAr: "المستشار القانوني والعلاقات الرسمية", roleTr: "Hukuk Müşaviri ve Resmi İlişkiler", roleEn: "Legal Counsel & Government Liaison" },
    ],
    reports: [
      { year: "2025", titleAr: "التقرير المالي والسنوي التأسيسي المعتمد", titleTr: "2025 Yılı Kuruluş ve Mali Denetim Raporu", titleEn: "2025 Foundation & Audited Financial Report", size: "3.4 MB" },
      { year: "2025", titleAr: "تقرير الرقابة والامتثال المؤسسي", titleTr: "Kurumsal Uyum ve İç Denetim Raporu", titleEn: "Institutional Compliance & Internal Audit", size: "2.1 MB" },
    ],
  },

  // The organizational profile lists its partners without splitting them into funding and
  // implementing, so they are kept as one unclassified list (shown under "Our partners").
  partners: {
    funding: [],
    implementing: [
      { name: "جمعية دنيز فنري (Deniz Feneri Association)", type: "" },
      { name: "مؤسسة التواصل للتنمية الإنسانية (Al-Twasul for Human Development)", type: "" },
      { name: "مؤسسة جنى للتنمية الأسرية (Jana Foundation for Family Development)", type: "" },
      { name: "مؤسسة قدرات للتنمية (Qudrat For Development)", type: "" },
    ],
  },
};
