import type { OrganizationInfo } from "@/types";

/** Default About-page content; the admin edits it under organization_info and this is the fallback. */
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
      title: "Hikayemiz ve Sahadaki Köklerimiz",
      lead: "Tavasul Yardım ve Kalkınma Derneği, derin ve köklü bir insani saha tecrübesinin meyvesi olarak doğmuştur. Kökleri, dünyanın en zorlu kriz coğrafyalarında uzun yıllar boyunca deneyim biriktiren Yemen'deki Al-Tawasul İnsani Kalkınma Vakfı'na dayanmaktadır.",
      body: "Tavasul Derneği'nin İstanbul'da kuruluşu, bu 30 yılı aşkın birikimin küresel bir devamı niteliğindedir. Kurucu ve yönetici kadromuz, uluslararası fon kuruluşlarıyla ortaklıklar kurmuş, yüzlerce büyük ölçekli projeyi başarıyla yönetmiştir. Bugün bu devasa saha tecrübesi Türkiye, Yemen, Suriye, Filistin ve Afrika'daki ihtiyaç sahibi toplulukların hizmetine sunulmaktadır.",
    },
    en: {
      title: "Our Story & Deep-Rooted Field Heritage",
      lead: "Tavasul Relief and Development Association was born out of profound, hands-on humanitarian field experience. Its roots trace back to Tawassul Foundation for Human Development in Yemen, which amassed decades of frontline expertise in the most complex humanitarian landscapes on earth.",
      body: "The establishment of Tavasul Association in Istanbul represents a natural evolution of this 30+ year trajectory. Its leadership comprises seasoned pioneers who carry a stellar track record with international donor organizations and strategic alliances—now deployed to empower communities across Turkey, Yemen, Syria, Palestine, and distressed African nations.",
    },
  },

  whoWeAre: {
    ar: {
      title: "من نحن",
      content: "تواصل للإغاثة والتنمية هي جمعية إنسانية تركية غير ربحية، تأسست عام 2025م في إسطنبول – تركيا بترخيص رقم (34-292-049) صادر من مديرية العلاقات مع منظمات المجتمع المدني في ولاية إسطنبول - تركيا. تُعنى بالعمل الإنساني بقسميه الإغاثي والتنموي، وتسعى لمدّ جسور الدعم والمساندة للمجتمعات المنكوبة والفئات المجتمعية المستحقة للدعم في تركيا وسوريا واليمن وفلسطين وكذلك عدد من الدول المحتاجة في قارة أفريقيا، من خلال سلسلة برامج ومشاريع مستدامة وطويلة الأثر تحفظ الكرامة الإنسانية وتُسهم في تمكين الأفراد مجتمعياً. تُنفّذ المؤسسة تدخلاتها وفق منظومة مؤسسية رشيدة تُعلي من شأن الحوكمة والامتثال وكفاءة الأداء، في تناسق تام مع المعايير الإنسانية والتنموية الدولية المعتمدة، وذلك بالشراكة الفاعلة مع الجهات المانحة والمؤسسات المحلية والدولية وتحت إشراف الحكومات الرسمية.",
    },
    tr: {
      title: "Biz Kimiz",
      content: "Tavasul Yardım ve Kalkınma Derneği, 2025 yılında İstanbul Valiliği İl Sivil Toplumla İlişkiler Müdürlüğü tarafından verilen (34-292-049) sicil numaralı resmi izinle kurulmuş kâr amacı gütmeyen insani yardım kuruluşudur. Hem acil insani yardım hem de sürdürülebilir kalkınma alanlarında faaliyet gösteren derneğimiz; Türkiye, Suriye, Yemen, Filistin ve Afrika'daki kriz bölgelerine destek köprüleri kurmaktadır.",
    },
    en: {
      title: "Who We Are",
      content: "Tavasul Relief and Development Association is a Turkish non-profit humanitarian organization, founded in 2025 in Istanbul, Turkey, under official license (34-292-049) issued by the Directorate of Civil Society Relations in Istanbul. Dedicated to both emergency humanitarian relief and long-term sustainable development, it channels support to affected populations across Turkey, Syria, Yemen, Palestine, and African nations.",
    },
  },

  vision: {
    ar: "الريادة في صناعة الأثر الإنساني والتنموي المستدام وتمكين الإنسان في المجتمع.",
    tr: "Sürdürülebilir insani ve kalkınma etkisi oluşturmada öncülük ve insanı toplumda güçlendirme.",
    en: "Leadership in crafting sustainable humanitarian and developmental impact while empowering individuals in society.",
  },

  mission: {
    ar: "نستجيب للاحتياجات الإنسانية الطارئة ونبني التمكين المجتمعي المستدام في مناطق الأزمات، بشراكات محلية ودولية معتمدة.",
    tr: "Kriz bölgelerinde onaylı yerel ve uluslararası ortaklıklarla acil insani ihtiyaçlara yanıt veriyor ve sürdürülebilir toplumsal güçlenme inşa ediyoruz.",
    en: "We respond to emergency humanitarian needs and cultivate sustainable community empowerment in crisis zones through certified local and international partnerships.",
  },

  goals: [
    {
      id: "goal-1",
      ar: "المساهمة في تطوير وتنمية المجتمع (صحياً، واجتماعياً، وتعليمياً، وثقافياً، ومهنياً).",
      tr: "Toplumun sağlık, sosyal, eğitim, kültürel ve mesleki gelişimine katkıda bulunmak.",
      en: "Contributing to community development across health, social, educational, cultural, and vocational domains.",
    },
    {
      id: "goal-2",
      ar: "العمل على دعم الأسر المنتجة وتفعيل دورها في المجتمع والاقتصاد المحلي.",
      tr: "Üreten aileleri desteklemek ve toplumdaki ekonomik rollerini aktif hale getirmek.",
      en: "Supporting productive households and activating their role in society and local economies.",
    },
    {
      id: "goal-3",
      ar: "الاستجابة السريعة والفعالة لحالات الطوارئ والأزمات الإنسانية والكوارث الطبيعية.",
      tr: "Acil durumlara ve insani krizlere hızlı ve etkili müdahalede bulunmak.",
      en: "Rapid and effective response to emergencies, humanitarian crises, and natural disasters.",
    },
    {
      id: "goal-4",
      ar: "بناء قدرات المجتمعات المحلية والمشاركة في إيجاد الحلول الكفيلة لمشكلة الفقر.",
      tr: "Yerel toplulukların kapasitesini geliştirmek ve yoksulluk sorununa kalıcı çözümler üretmek.",
      en: "Building capacities of local communities and participating in viable poverty-alleviation solutions.",
    },
    {
      id: "goal-5",
      ar: "التعاون والتواصل مع الهيئات والمؤسسات والجمعيات والمنظمات الممثلة وفقاً للقانون.",
      tr: "Yasal çerçevede kamu kurumları, vakıflar ve uluslararası sivil toplum kuruluşlarıyla iş birliği geliştirmek.",
      en: "Cooperating and coordinating with legal authorities, international bodies, and partner institutions.",
    },
  ],

  values: [
    {
      id: "val-1",
      number: "01",
      ar: "الإنسانية",
      tr: "İnsanilik (Humanity)",
      en: "Humanity",
      desc: {
        ar: "خدمة الإنسان وصون كرامته المتأصلة دون أي تمييز عرقي أو مذهبي أو فئوي.",
        tr: "Herhangi bir ayrım gözetmeksizin insan onurunu korumak ve yaşatmak.",
        en: "Serving humanity and preserving intrinsic dignity without discrimination.",
      },
    },
    {
      id: "val-2",
      number: "02",
      ar: "الاستدامة",
      tr: "Sürdürülebilirlik (Sustainability)",
      en: "Sustainability",
      desc: {
        ar: "تصميم مشاريع تنتج أثراً تنموياً طويل الأمد يحقق الاكتفاء الذاتي للمجتمعات.",
        tr: "Toplumlarda kalıcı etki ve kendi kendine yetebilirlik oluşturan projeler üretmek.",
        en: "Designing long-term developmental interventions that foster community self-reliance.",
      },
    },
    {
      id: "val-3",
      number: "03",
      ar: "الابتكار",
      tr: "Yenilikçilik (Innovation)",
      en: "Innovation",
      desc: {
        ar: "تبني حلول رقمية وهندسية مبتكرة في التدخل الإنساني وإيصال المساعدات.",
        tr: "İnsani yardım ve kalkınmada yenilikçi, teknolojik ve akılcı yöntemler uygulamak.",
        en: "Adopting innovative digital, engineering, and logistic approaches to aid delivery.",
      },
    },
    {
      id: "val-4",
      number: "04",
      ar: "الشراكة",
      tr: "Ortaklık (Partnership)",
      en: "Partnership",
      desc: {
        ar: "التحالف الفاعل مع الجهات المانحة والمؤسسات النظيرة لتعظيم الأثر الميداني.",
        tr: "Etkiyi maksimize etmek için donörler ve paydaş kuruluşlarla güçlü iş birlikleri kurmak.",
        en: "Active strategic coalitions with institutional donors and peer organizations.",
      },
    },
    {
      id: "val-5",
      number: "05",
      ar: "المؤسسية",
      tr: "Kurumsallık (Institutionalism)",
      en: "Institutionalism",
      desc: {
        ar: "العمل وفق لوائح إدارية ونظم حوكمة ومعايير جودة معتمدة دولياً.",
        tr: "Uluslararası standartlarda kurumsal yönetişim ve kalite prensipleriyle çalışmak.",
        en: "Operating through strict institutional governance frameworks and international quality metrics.",
      },
    },
    {
      id: "val-6",
      number: "06",
      ar: "الشفافية والمساءلة",
      tr: "Şeffaflık ve Hesap Verebilirlik (Transparency)",
      en: "Transparency & Accountability",
      desc: {
        ar: "إتاحة التقارير المالية والتدقيق الدوري ونشر نسب الصرف بوضوح تام أمام المتبرعين.",
        tr: "Tüm finansal verileri, harcama raporlarını ve denetim sonuçlarını şeffafça paylaşmak.",
        en: "Full disclosure of financial statements, audited expenditure reports, and project tracking.",
      },
    },
  ],

  targetGroups: [
    { number: 1, ar: "النازحون واللاجئون", tr: "Mülteciler ve Sığınmacılar", en: "Displaced Persons & Refugees" },
    { number: 2, ar: "المرأة", tr: "Kadınlar", en: "Women" },
    { number: 3, ar: "الأطفال", tr: "Çocuklar", en: "Children" },
    { number: 4, ar: "كبار السن", tr: "Yaşlılar", en: "The Elderly" },
    { number: 5, ar: "ذوو الاحتياجات الخاصة (ذوو الهمم)", tr: "Engelliler ve Özel Gereksinimliler", en: "People with Special Needs" },
    { number: 6, ar: "المرضى", tr: "Hastalar", en: "Patients" },
    { number: 7, ar: "الطلاب", tr: "Öğrenciler", en: "Students" },
    { number: 8, ar: "الشباب", tr: "Gençler", en: "Youth" },
    { number: 9, ar: "أصحاب الحرف والمهن المتخصصة", tr: "Zanaatkârlar ve Meslek Erbapları", en: "Artisans & Skilled Workers" },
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

  partners: {
    items: [
      { name: "صندوق الأمم المتحدة لتنسيق الشؤون الإنسانية (UN OCHA)", type: "International Fund" },
      { name: "الهلال الأحمر التركي (Türk Kızılay)", type: "Governmental / Humanitarian" },
      { name: "المفوضية السامية لشؤون اللاجئين (UNHCR)", type: "UN Agency" },
      { name: "وقف الديانة التركي (Türkiye Diyanet Vakfı)", type: "Philanthropic Endowment" },
      { name: "مؤسسة قطر الخيرية (Qatar Charity)", type: "International NGO" },
      {
        name: "مؤسسة التواصل للتنمية الإنسانية - اليمن",
        type: "Field Implementation Partner",
        logo: "/images/partners/altwasul-yemen.png",
        website: "https://altwasul.org/",
      },
      { name: "جمعية عطاء للإغاثة الإنسانية - سوريا", type: "Field Implementation Partner" },
      { name: "مؤسسة الأمل الطبية - غزة", type: "Healthcare Partner" },
      { name: "جمعية التضامن الأفريقي للتنمية - النيجر وتشاد", type: "Regional Partner" },
      // Added with the logos the association sent; it gave no caption or site for them.
      { name: "دينيز فنري (Deniz Feneri)", type: "", logo: "/images/partners/deniz-feneri.png" },
      { name: "قدرات للتنمية (Qudrat for Development)", type: "", logo: "/images/partners/qudurat.png" },
      { name: "مؤسسة جنى لتنمية الأسرة (Jana Foundation for Family Development)", type: "", logo: "/images/partners/jana.png" },
    ],
  },
};

