// Complete, faithfully preserved dataset from https://i4.com.tr/

export interface ExpertisePillar {
  index: string;
  title: string;
  subtitle: string;
  accent: 'cyan' | 'amber' | 'emerald';
}

export interface CoreService {
  id: 'yazilim-gelistirme' | 'muhendislik-danismanligi' | 'saha-hizmetleri' | 'yazilim-distributorlugu';
  index: string;
  title: string;
  summary: string;
  ctaLabel: string;
  externalUrl?: string;
  image: string;
  accent: 'cyan' | 'amber' | 'emerald';
}

export interface ServiceDetailItem {
  title: string;
  description: string;
  image: string;
  tag?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  tagline?: string;
  platform: string;
  category: 'flagship' | 'sahagozu' | 'diger';
  categoryLabel: string;
  targetAudience?: string;
  status?: string;
  website?: string;
  websiteLabel?: string;
  features: string[];
  image: string;
  gallery?: string[];
  badgeImage?: string;
  accent: 'cyan' | 'amber' | 'emerald';
}

export interface ProductFamily {
  id: 'sahagozu' | 'flagship' | 'muhendislik' | 'isletme';
  name: string;
  description: string;
  /** Kartın arka planında tek renge indirgenerek kullanılan görsel. */
  art: string;
  productIds: string[];
}

export interface TeamMember {
  name: string;
  roles: string[];
  initials: string;
  photo: string;
  /** Kartın arka yüzünde gösterilen kısa tanıtım. Yoksa unvanlardan bir cümle kurulur. */
  bio?: string;
}

export interface ReferencePartner {
  name: string;
  logo: string;
  invertOnDark?: boolean;
}

export const SITE_META = {
  shortName: 'İ4',
  internationalName: 'I4Works',
  tagline: 'İnşaat, Yazılım, ArGe, Enerji',
  fullTitle: 'İ4 İnşaat Yazılım Enerji Eğitim Danışmanlık Araştırma Geliştirme',
  heroHeadline: 'YENİLİKÇİ, AKILLI, DİSİPLİNLERARASI MÜHENDİSLİK ÇÖZÜMLERİ',
  logoLight: '/assets/icon_beyaz.png',
  logoSmall: '/assets/logo_kucuk_2.png',
  contact: {
    address:
      'Mustafa Kemal Mah. Dumlupınar Bulvarı ODTÜ/Teknokent MET Yerleşkesi D-E Blok No: 280/D Çankaya/Ankara',
    email: 'iletisim@i4.com.tr',
    phone: '+90 (533) 731 37 96',
    phoneHref: 'tel:+905337313796',
    coordinates: '39.9118° N, 32.7482° E',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3060.3221716463495!2d32.74822621551327!3d39.91180587942703!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14d347ecbbea14af%3A0x564a79686f54c8be!2zaTQgWWF6xLFsxLFt!5e0!3m2!1str!2str!4v1644932884479!5m2!1str!2str',
    socials: [
      { name: 'LinkedIn', href: 'https://www.linkedin.com/company/11233317/' },
      { name: 'Facebook', href: 'https://www.facebook.com/i4Works' },
      { name: 'Instagram', href: 'https://instagram.com' },
      { name: 'Twitter', href: 'https://twitter.com' },
    ],
  },
};

export const ABOUT_DATA = {
  heading: 'HAKKIMIZDA',
  subheading: 'Mühendislik ve bilgisayar bilimleri alanında disiplinler arası çalışmalar yürütüyoruz',
  lead: 'Farklı düşünebilme, yenilikçi ve özgün çözümler.',
  paragraphs: [
    "University of Illinois at Urbana Champaign'dan inşaat mühendisliği bölümü doktorası ve bilgisayar bilimleri bölümü yüksek lisans derecesini aldıktan sonra Türkiye'ye dönen Dr. Onur Pekcan Orta Doğu Teknik Üniversitesinde öğretim üyesi olarak çalışmaya başladı. Yurt içinde ve yurt dışında kazandığı tecrübeyle birlikte inşaat ve bilgi teknolojilerine odaklanarak öğrencileriyle birlikte 2016 yılında I4 firmasını kurdu.",
    "Yurt dışında I4Works olarak bilinen AR-GE firmamız ODTÜ TEKNOKENT bünyesinde yer almaktadır ve ekibimiz, programlama ve inşaat mühendisliği projelerinde uzman 3 kişiden oluşmaktadır. Daha önceden zemin mekaniği, yol ve altyapı sistemleri, yapı hasar tespiti ile ilgili projeleri başarıyla tamamlayan takımımız yeni fikirler ve projeler üreterek I4'ü güçlendirmeye devam etmektedir.",
  ],
  pillars: [
    {
      index: '01',
      title: 'Zemin mekaniği',
      subtitle: 'Danışmanlık Hizmetleri',
      accent: 'cyan',
    },
    {
      index: '02',
      title: 'Temel mühendisliği',
      subtitle: 'Danışmanlık Hizmetleri',
      accent: 'amber',
    },
    {
      index: '03',
      title: 'Görüntü işleme',
      subtitle: 'Analiz ve yazılım geliştirme',
      accent: 'emerald',
    },
    {
      index: '04',
      title: 'Programlama',
      subtitle: 'Web ve masaüstü yazılımları',
      accent: 'cyan',
    },
  ] as ExpertisePillar[],
};

export const CORE_SERVICES: CoreService[] = [
  {
    id: 'yazilim-gelistirme',
    index: '01',
    title: 'Yazılım geliştirme',
    summary:
      'Mühendislik uygulamaları ve bilgi teknolojileri alanında web tabanlı, kullanımı kolay ve açık kaynak kodlu yazılımlar geliştiriyoruz.',
    ctaLabel: 'Detayları İncele',
    image: '/assets/web2.webp',
    accent: 'cyan',
  },
  {
    id: 'muhendislik-danismanligi',
    index: '02',
    title: 'Mühendislik danışmanlığı',
    summary:
      'Zemin ve temel mühendisliğiyle ilgili problemlerin çözümünde sizin yanınızda yer alıp, danışmanlık hizmetlerini veriyor ve raporlar hazırlıyoruz.',
    ctaLabel: 'Detayları İncele',
    image: '/assets/geoteknik_danismanlik-1.jpg',
    accent: 'amber',
  },
  {
    id: 'saha-hizmetleri',
    index: '03',
    title: 'Saha hizmetleri',
    summary:
      'Havadan ve yerden görüntüler alarak inşaat yapılarını inceliyor, görüntü işleme metotları ve kendi yazılımlarımızla yapıların mevcut durum raporlarını çıkartıyoruz.',
    ctaLabel: 'Detayları İncele',
    image: '/assets/iha_ile_modelleme-1.jpg',
    accent: 'emerald',
  },
  {
    id: 'yazilim-distributorlugu',
    index: '04',
    title: 'Yazılım distribütörlüğü',
    summary:
      'Fine Software tarafından geliştirilen GEO5 yazılımının Türkiye distribütörüyüz. GEO5, jeolojik incelemeden nihai geoteknik tasarıma kadar tüm analiz ve tasarım aşamalarını kapsayan, entegre bir mühendislik yazılım paketidir.',
    ctaLabel: 'GEO5 İncele',
    externalUrl: 'https://www.finesoftware.eu/geotechnical-software/dealers/',
    image: '/assets/geo5_yazilimi-1.jpg',
    accent: 'emerald',
  },
];

export const SOFTWARE_DEV_DETAIL = {
  platforms: [
    { name: 'Web', image: '/assets/1246334.png', desc: 'Tarayıcı tabanlı, bulut destekli açık kaynak mühendislik platformları' },
    { name: 'Masaüstü', image: '/assets/setup.png', desc: 'Yüksek performanslı, çevrimdışı analiz ve 3B görselleştirme uygulamaları' },
    { name: 'Mobil', image: '/assets/mobil-2.png', desc: 'Sahadan koordinatlı medya ve veri toplama çözümleri' },
  ],
  methods: [
    {
      title: 'Büyük veri işleme',
      description:
        'Çok çeşitli kaynaklardan hızla oluşturulan ve iletilen devasa verileri anlamlı ve işlenebilir hale dönüştürüyoruz.',
      image: '/assets/buyuk_veri_isleme.jpg',
      tag: 'BIG DATA',
    },
    {
      title: 'Makine öğrenmesi',
      description:
        'Makine öğrenimi ile ihtiyaç doğrultusunda veri toplama stratejileri geliştiriyor, yapay zeka modelleri eğitiyor, bu modelleri kullanarak akıllı uygulamalar geliştiriyoruz.',
      image: '/assets/makine_ogrenmesi.jpg',
      tag: 'AI / ML',
    },
    {
      title: 'Görüntü işleme',
      description:
        'Geliştirdiğimiz yöntemler ile hem yerden hem havadan çekilmiş görüntüleri işleyerek kullanılabilir ve yorumlanabilir sonuçlar elde ediyoruz.',
      image: '/assets/goruntu_isleme.jpg',
      tag: 'COMPUTER VISION',
    },
    {
      title: 'Coğrafi bilgi sistemleri',
      description:
        'Geliştirdiğimiz yazılımlar coğrafi bilgi sistemleri ilkelerine uygun ve diğer CBS yazılımları ile entegre çalışabilecek girdiler ve çıktılar oluşturmaktadır.',
      image: '/assets/cbs-1.jpg',
      tag: 'GIS / CBS',
    },
  ] as ServiceDetailItem[],
  engineeringApps: [
    {
      title: 'Geoteknik analiz',
      description:
        'Zemin mekaniği ve temel mühendisliği kullanarak analiz, tasarım ve raporlama yapan yazılımlar geliştiriyoruz.',
      image: '/assets/geoteknik-analiz.jpg',
      tag: 'GEOTECHNICS',
    },
    {
      title: 'Yapısal analiz',
      description:
        'Yapısal elemanların statik ve dinamik yükler altındaki sonlu elemanlar analizi ve tasarımını mümkün kılan ürünler çıkarıyoruz.',
      image: '/assets/yapisal-analiz.jpg',
      tag: 'FEA / STRUCTURAL',
    },
    {
      title: 'Optimizasyon',
      description:
        'Müşterilerimizin ihtiyaçları doğrultusundaki optimizasyon problemlerini kendi geliştirdiğimiz algoritmalar ile çözüyor ve kullanımı kolay arayüzler ile sunuyoruz.',
      image: '/assets/muh2.jpg',
      tag: 'OPTIMIZATION',
    },
  ] as ServiceDetailItem[],
};

export const CONSULTING_DETAIL: ServiceDetailItem[] = [
  {
    title: 'Geoteknik danışmanlık',
    description:
      'İnşa edilecek ve inşa edilmiş yapıların temel zemini ile ilgili uygulanacak imalat/projelerin kontrolü ile ilgili danışmanlık veriyoruz.',
    image: '/assets/geoteknik_danismanlik-1.jpg',
    tag: 'PROJE KONTROL',
  },
  {
    title: 'Geoteknik tasarım',
    description:
      'Yapılan zemin araştırmalarını göz önünde bulundurarak uygulanacak zemin iyileştirme/iksa/temel altı kazık sisteminin hesabını yapıyor ve projelendiriyoruz.',
    image: '/assets/geoteknik_tasarim-1.jpg',
    tag: 'İKSA & KAZIK',
  },
  {
    title: 'Heyelan önleme ve durdurma',
    description:
      'Kendi geliştirdiğimiz yöntemlerle heyelan sahasını modelliyor ve heyelan önleme projesini hazırlıyoruz.',
    image: '/assets/heyelan-mdeli.jpg',
    tag: 'ŞEV STABİLİTESİ',
  },
];

export const FIELD_SERVICES_DETAIL: ServiceDetailItem[] = [
  {
    title: 'İHA ile modelleme',
    description:
      'İnsansız Hava Araçları ile proje sahanızın havadan ve yerden görüntülenmesini yapıyor, geliştirdiğimiz yazılımlar ve görüntü işleme metotları ile nokta bulutu, ortofoto ve mesh model oluşturuyoruz.',
    image: '/assets/iha_ile_modelleme-1.jpg',
    tag: 'FOTOGRAMETRİ',
  },
  {
    title: 'Havadan görüntüleme',
    description:
      'İstediğiniz bölgede fotoğraf/video çekimi yapıyor ve hedef kitlenize yönelik videolar hazırlıyoruz. RTK drone ile yüksek hassasiyetli drone hizmeti de veriyoruz.',
    image: '/assets/havadan_goruntuleme-1.jpg',
    tag: 'RTK DRONE',
  },
  {
    title: 'Lazer tarama',
    description:
      'Yeni nesil dijital ölçme tekniklerinden yersel lazer tarama yöntemi ile iç mekan modelleri oluşturuyoruz. Milimetre mertebesinde 3 boyutlu model için lazer tarayıcı cihazlarımızla görüntüler alıyoruz. Nokta bulutu birleştirme ve eşleme aşamalarıyla ilgileniyoruz.',
    image: '/assets/lazer_tarama-1.jpg',
    tag: 'LIDAR 3B',
  },
  {
    title: '3B sanal tur',
    description:
      'En yeni teknolojileri kullanarak iç mekanlarınızı sanallaştırıyoruz. Sanal gerçeklik ile sizin veya müşterilerinizin oradaymış gibi hissetmesini sağlıyoruz.',
    image: '/assets/3b_sanal_tur-1.jpg',
    tag: 'SANAL GERÇEKLİK',
  },
];

export const PRODUCTS: ProductItem[] = [
  // Flagship & SahaGözü Ecosystem
  {
    id: 'sahagozu',
    name: 'SahaGözü',
    tagline: 'Bulut Tabanlı 3B Fotogrametri & İmalat İzleme Platformu',
    platform: 'Web',
    category: 'sahagozu',
    categoryLabel: 'SahaGözü Ekosistemi',
    website: 'http://www.sahagozu.com/',
    websiteLabel: 'www.sahagozu.com',
    image: '/assets/sahagozu_yazilimi.jpg',
    accent: 'cyan',
    features: [
      'Sahadaki imalatları periyodik olarak izleme ve raporlama',
      'Yer kontrol noktası işaretleme aracı ile hassas fotogrametrik veri üretimi',
      'Yüksek çözünürlüklü ortofoto, nokta bulutu, üçgen model (mesh) oluşturma',
      'Model üzerine koordinatlı fotoğraf/video ekleme',
      'Uzunluk, yükseklik, alan ve hacim hesaplama gibi her türlü geometrik ölçümler',
      'Otomatik farklılık analizi',
      'Kesit oluşturma (Mühendislik analizleri için)',
      'Yapı Bilgi Modellemesi (BIM) ve İş Planı Entegrasyonu (Primavera, Microsoft Project vb…)',
      'Oluşturulan verilerin uygun formatlarda dışa aktarımı CBS yazılımları ile entegre çalışabilme',
    ],
  },
  {
    id: 'geo5',
    name: 'GEO5',
    tagline: 'Geoteknik analiz ve tasarım programı, Türkiye distribütörü',
    platform: 'Masaüstü',
    category: 'flagship',
    categoryLabel: 'Yazılım Distribütörlüğü',
    website: 'https://www.finesoftware.eu/geotechnical-software/dealers/',
    websiteLabel: 'finesoftware.eu',
    image: '/assets/geo5_yazilimi-1.jpg',
    badgeImage: '/assets/1-GEO5-Authorized-Partner-footer-contact-rounded-rectangle-box-green-Small.png',
    accent: 'emerald',
    features: [
      'Şev stabilite analizleri',
      'Kazı-iksa sistemleri tasarımları',
      'Derin-yüzeysel temel tasarımları',
      'İstinat duvarı tasarımları',
      'Tünel-şaft tasarımları',
      'Oturma analizleri',
      'Saha deney sonuçları görselleştirmeleri',
      'Jeolojik modelleme ve kesit alımları',
      'Laboratuvar sonuçlarının işlenmesi',
      '2D veya 3D görselleştirme ile aktif girdi',
      'Nokta bulutu',
      'Konsolidasyon analizleri',
      'Sonlu elemanlar yöntemi ile deprem analizleri',
      'Programlar arası kolay veri alışverişi',
      'Zemin parametreleri veritabanı',
      'Çok sayıda standardı ve kodu destekleme',
      'Kapsamlı metin ve grafik çıktısı',
      'BIM desteği',
      'TXT, XLSX, DXF formatlarını içe aktarma',
    ],
  },
  {
    id: 'poldea',
    name: 'PolDEA',
    tagline: 'Çelik Direk Sonlu Elemanlar Analiz & Optimizasyon Yazılımı',
    platform: 'Masaüstü',
    category: 'flagship',
    categoryLabel: 'Yapısal Analiz',
    image: '/assets/poldea_yazilimi.jpg',
    accent: 'amber',
    features: [
      'Poligon ve dairesel kesitli çelik direklerinin taban plakası, yer bağlantı elemanları, gövdesi, açıklıkları ve tüm bağlantılarını sonlu elemanlar yöntemiyle analizi',
      'Uluslararası kabul görmüş rüzgar standartlarına göre tasarım',
      'Minimum maliyet ve maksimum güvenlik amacıyla tasarım optimizasyonu',
      'CAD programları için üç boyutlu modeller üretme',
      'Sonuçları grafikler ve tablolar ile kullanıcıya raporlama',
    ],
  },
  {
    id: 'tsumaps-neam',
    name: 'Tsumaps – Neam Yazılımı',
    tagline: 'Olasılıklı Tsunami Tehlike Haritaları Web Platformu',
    platform: 'Web',
    category: 'flagship',
    categoryLabel: 'CBS & Afet Modelleme',
    website: 'http://www.tsumaps-neam.eu/',
    websiteLabel: 'www.tsumaps-neam.eu',
    image: '/assets/tsumaps_yazilimi.jpg',
    accent: 'cyan',
    features: [
      'Olasılıklı Tsunami Kuzey Doğu Atlantik ve Akdeniz Bölgesi için Tehlike Haritalarını oluşturma',
      'Coğrafi etiketlerle filtreleme',
    ],
  },
  {
    id: 'sahagozu-ucus-planlayici',
    name: 'SahaGözü Uçuş Planlayıcı',
    tagline: 'Otonom Drone Uçuş Planlama Aracı',
    platform: 'Web',
    category: 'sahagozu',
    categoryLabel: 'SahaGözü Ekosistemi',
    website: 'http://plan.sahagozu.com/',
    websiteLabel: 'plan.sahagozu.com',
    image: '/assets/sahagozu_ucus_planlayici.jpg',
    accent: 'cyan',
    features: [
      'Otonom uçuş planlama',
      'Ölçüm, drone ve uçuş özelliklerini girme',
      'Uçuş yasaklarını gösterme',
      'Uçuş bölgesi hava durumunu görüntüleme',
      'Link ile uçuş planı paylaşma',
      'KML olarak dışarı aktarma',
    ],
  },
  {
    id: 'sahagozu-mobil-medya-toplayici',
    name: 'SahaGözü Mobil Medya Toplayıcı',
    tagline: 'Koordinatlı Saha Fotoğraf & Video Toplama',
    platform: 'Mobil',
    category: 'sahagozu',
    categoryLabel: 'SahaGözü Ekosistemi',
    website: 'http://www.sahagozu.com/',
    websiteLabel: 'www.sahagozu.com',
    image: '/assets/sahagozu_mobil_medya_toplayici.jpg',
    accent: 'cyan',
    features: [
      'Koordinatlı fotoğraf alımı',
      'Fotoğraflara not ekleme',
      'Koordinatlı video kaydı alımı',
      'SahaGözü bulut entegrasyonu',
    ],
  },
  {
    id: 'sahagozu-masaustu-goruntuleyici',
    name: 'SahaGözü Masaüstü Görüntüleyici',
    tagline: 'Çevrimdışı 3B Nokta Bulutu & Kabuk Model Görüntüleyici',
    platform: 'Masaüstü',
    category: 'sahagozu',
    categoryLabel: 'SahaGözü Ekosistemi',
    website: 'http://www.sahagozu.com/',
    websiteLabel: 'www.sahagozu.com',
    image: '/assets/sahagozu_masaustu_goruntuleyici.jpg',
    accent: 'cyan',
    features: [
      'Çevrimdışı nokta bulutu görüntüleme',
      'Çevrimdışı kabuk model görüntüleme',
      'Nokta ölçümleri',
      'Uzunluk ölçümleri',
    ],
  },

  // Diğer Ürünler (12 products — preserved verbatim from /diger-urunler/)
  {
    id: 'qrview',
    name: 'QRVIEW',
    platform: 'Web',
    category: 'diger',
    categoryLabel: 'Coğrafi Bilgi Sistemi Yazılımı',
    targetAudience: 'Afet ve Acil Durum (AFAD) Yönetimi Başkanlığı',
    status: 'AFAD Yetkililerine teslim edilmiştir.',
    image: '/assets/QRView-300x211.png',
    gallery: ['/assets/QRView1.jpg', '/assets/QRView2.jpg', '/assets/QRView3.jpg', '/assets/QRView4.jpg'],
    accent: 'cyan',
    features: [
      'Deprem hasar tespitine olanak tanıyan veriler',
      'Coğrafi Bilgi Sistemleri (CBS) ve Deprem Hasar Tespit ve Dağılımını belirleyen yazılımlar ile bütünleşik olarak çalışabilir',
      'İnsansız Hava Araçlarından alınan resimlerin panoramik/mozaik olarak bütünleştirilmesi ve tümevarım yapılarak hasar gözlemleri mümkün',
      'Arama kurtarma ekiplerine koordinatlı bilgiler sunabilmekte',
    ],
  },
  {
    id: 'sanal-derin-kazi',
    name: 'SANAL DERİN KAZI',
    platform: 'Web / Masaüstü',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği Yazılımı',
    targetAudience: 'İnşaat sektöründe mühendisler ve mühendis adayı öğrenciler',
    status: 'http://i4.com.tr/products/deepexcavation adresinde erişilebilir durumdadır.',
    website: 'https://i4.com.tr/products/deepexcavation/',
    websiteLabel: 'i4.com.tr/products/deepexcavation',
    image: '/assets/Sanal-Derin-Kazi-300x231.jpg',
    gallery: [
      '/assets/sanalderinkazi1.jpg',
      '/assets/sanalderinkazi2.jpg',
      '/assets/sanalderinkazi3.jpg',
      '/assets/sanalderinkazi4.jpg',
    ],
    accent: 'amber',
    features: [
      'Yüksek çözünürlüklü inşaat sahası resimleri kullanılarak oluşturulan sahanın 3 boyutlu modelin oyun ortamına aktarılması',
      'Web tabanlı erişim',
      'İnşaat sahasını sanal olarak denetleme olanağı',
      'Devamlı uygulandığında sahanın sanal günlüğü oluşturma',
      'İnşaat alanına interaktif bir deneyim katma',
    ],
  },
  {
    id: 'eastwall',
    name: 'EASTWALL',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği Yazılımı',
    targetAudience: 'Toprakarme Duvar tasarımı projeleri üzerinde çalışan firmalar',
    status: 'East Geosentetik Firması tarafından kullanılmaktadır.',
    image: '/assets/Eastwall-300x116.jpg',
    accent: 'amber',
    features: [
      'Toprakarme duvar/köprü ayağı analiz ve dizaynı',
      'Zemin Özellikleri girdisi',
      'Duvar geometrisi ve ankraj düzeni girdisi',
      'Zemin/ankraj etkisi girdisi',
      'Yükler ve su seviyesi girdisi',
      'Parapet/Harpuşta geometrisi ve yükleri',
      'İstenilen yönetmeliğe göre yük katsayıları girme',
      'Formatlı sonuç raporu üretme',
    ],
  },
  {
    id: 'geogrid-plus',
    name: 'GEOGRID PLUS',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği Yazılımı',
    targetAudience: 'Yol tasarımı ve projeleri üzerinde çalışan firmalar',
    status: 'Tensar Geosentetik Firması tarafından kullanılmaktadır.',
    image: '/assets/Geogrid-Plus-300x188.jpg',
    accent: 'emerald',
    features: [
      'Geogridle Güçlendirilmiş Zeminlerin Analizi ve Tasarımı',
      'Masaüstü uygulaması',
      'Sonlu Elemanlar Tabanlı Analiz',
      'Zemin Özellikleri girdisi',
      'Duvar geometrisi ve geogrid düzeni girdisi',
      'Zemin/geogrid etkisi girdisi',
      'Yükler ve su seviyesi girdisi',
      'İstenilen yönetmeliğe göre yük katsayıları girme',
      'Formatlı sonuç raporu üretme',
    ],
  },
  {
    id: 'ann-pro',
    name: 'ANN-PRO',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği Yazılımı',
    targetAudience: 'Yol üst yapısı tasarımı ve analizi üzerinde çalışan firmalar',
    status: 'Illinois Department of Transportation (IDOT) tarafından kullanılmaktadır.',
    image: '/assets/ANN-Pro-300x220.jpg',
    accent: 'cyan',
    features: [
      'Zayıf ve Güçlendirilmiş Zeminlerin Analizi ve Tasarımı',
      'Esnek ve Rijit Yol Üst Yapısı Analizi ve Tasarımı',
      'Masaüstü uygulaması',
      'Yapay Zeka Ağları Tabanlı Analiz Motoru',
      'Formatlı sonuç raporu üretme',
    ],
  },
  {
    id: 'supply-chain',
    name: 'SUPPLY – CHAIN',
    platform: 'Masaüstü – Web',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği ve Lojistik Mühendisliği Yazılımı',
    targetAudience: 'Tedarik Zinciri üzerinde çalışan firmalar',
    status: 'Illinois Department of Transportation (IDOT) tarafından kullanılmaktadır.',
    image: '/assets/Supply-Chain-272x300.jpg',
    accent: 'amber',
    features: [
      'Supply Chain - Bullwhip Tedarik Zinciri Analizi Programı',
      'Web uygulaması',
      'Çoklu Oyuncuların Oynayabileceği ve Ticaret Piyasasını Simülasyonu',
      'Yapay Zeka Tabanlı Analizler',
      'Formatlı sonuç raporu üretme',
    ],
  },
  {
    id: 'illi-pave',
    name: 'ILLI-PAVE SONLU ELEMANLAR ANALİZ PROGRAMI',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği Yazılımı',
    targetAudience: 'Yol Üst Yapısı Analizi ve Tasarımı üzerinde çalışan firmalar',
    status: 'Illinois Department of Transportation (IDOT) tarafından kullanılmaktadır.',
    image: '/assets/illi-pave-300x258.jpg',
    accent: 'emerald',
    features: [
      'Üst Yapı İçin Kullanılan Paralel Sonlu Elemanlar Analizi Programı',
      'Desktop uygulaması',
      'Sonlu Elemanlar Tabanlı Analizler',
      'Formatlı sonuç raporu üretme',
    ],
  },
  {
    id: 'pointer-ticari-paket',
    name: 'POINTER TİCARİ PAKET PROGRAMI',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'Lojistik Mühendisliği Yazılımı',
    targetAudience: 'Ticari paket programı kullanan firmalar',
    status: '6 Firma tarafından kullanılmaktadır.',
    image: '/assets/Pointer-ticari-paket-300x213.jpg',
    accent: 'cyan',
    features: [
      'Stok, cari, perakende satış, finans yönetimi gibi temel ticari paket modüllerini içerir.',
      '3 katmanlı yazılım mimarisi ile geliştirilmiştir.',
      'Veri tabanı yönetim sistemi olarak Microsoft SQL Server kullanılmıştır.',
      'Modüler yapısı sayesinde her sektöre uyarlanabilir.',
      'Firmalar için özel modüllerin ve/veya özel pencerelerin eklenmesini destekler.',
      'Standart web hizmetleri ara yüzü sayesinde bütün yazılım dilleri ile uyumludur.',
      'Bütün veriler XML dosya yapısında çıktı alınabilir.',
      'Özel raporlara mobil cihazlarla erişim sağlanabilir.',
    ],
  },
  {
    id: 'belge-yonetim-sistemi',
    name: 'BELGE YÖNETİM SİSTEMİ',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'Lojistik Mühendisliği Yazılımı',
    targetAudience: 'Her türlü ticari firma',
    status: '20 Firma tarafından kullanılmaktadır.',
    image: '/assets/Belge-Yonetim-Sistemi-300x224.jpg',
    accent: 'emerald',
    features: [
      'Belgelerin dijital ortamda saklanması ve yönetilmesi için tasarlanmıştır.',
      'Kullanıcı seviyesinde yetkilendirme bulunmaktadır.',
      'Kullanıcılar birbirlerine belge gönderebilir, iade edebilir, belgeyi arşivleyebilir veya arşivden çıkarabilir.',
      'Bir belge, aynı anda birden fazla kullanıcı tarafından yönetilebilir.',
      'Belgelerin iş akışı tanımlanabilir.',
      'Bir belge için birden fazla dosya eklenebilir.',
      'Belgelere daha önce tasarlanmış ön dosyalar eklenebilir. Ön dosyalardaki bazı alanlar otomatik doldurulur.',
      'PDF, MS Word, MS Excel gibi çok kullanılan dosyaların içerdiği metinlere göre arama yapılabilir.',
      'İsteğe bağlı olarak belgelere İnternet üzerinden erişim sağlanabilir.',
      'Belgeler üzerinden yapılan her işlem kayıt altına alınır.',
    ],
  },
  {
    id: 'etiket-tasarim',
    name: 'ETİKET TASARIM VE YÖNETİM PROGRAMI',
    platform: 'Masaüstü',
    category: 'diger',
    categoryLabel: 'Genel Yazılım',
    targetAudience: 'Ticari paket programı kullanan firmalar',
    status: '4 Firma tarafından kullanılmaktadır.',
    image: '/assets/Etiket-Tasarim-300x185.png',
    accent: 'amber',
    features: [
      'Etiket tasarımı yapmak için kullanılır.',
      '1D (lineer) ve 2D barkod çıktısı alınabilir.',
      'Modüler yapısı sayesinde her tür ticari paket programa hızlıca entegre edilebilir.',
      'Nebim Winner ticari paket programı ile %100 entegre çalışır.',
      'Etiket tasarımlarında her tür ODBC veri kaynağını kullanılabilir.',
      'Tümleşik basit veri tabanı bağlantısı ile anında toplu etiket çıktısı alınabilir.',
      'Çoklu etiketler için bir sayfada kaç tane etiket olduğu satır ve sütun cinsinden tanımlanabilir.',
    ],
  },
  {
    id: 'sql-server-backup',
    name: 'SQL SERVER BACKUP & UPLOAD',
    platform: 'Masaüstü – Web',
    category: 'diger',
    categoryLabel: 'Bilgisayar Mühendisliği Yazılımı',
    targetAudience: 'Ticari paket programı kullanan firmalar',
    status: '8 Firma tarafından kullanılmaktadır.',
    image: '/assets/web2.webp',
    accent: 'cyan',
    features: [
      'SQL Server veri tabanlarının otomatik yedeklenmesi için kullanılır.',
      'Windows sunucularda, Windows hizmeti olarak çalışır. Ayrıca NAS cihazlar için ARM tabanlı özel bir dosya sunucusu da bulunmaktadır.',
      'Her gece otomatik yedek alınır ve sıkıştırılır; isteğe bağlı özel parola ile korunur.',
      'Sıkıştırılmış dosya açılır, yeni bir veri tabanı olarak geri yüklenir ve bütün tablolar sorgulanarak sağlamlığı kontrol edilir.',
      'Yedek dosyası 4 farklı yere gönderilir: NAS Linux alanı, Windows klasörleri, FTP/FTPS siteleri, Yandex Disk hizmeti.',
      'Yedekleme işlemi sırasında oluşturulan detaylı günlük dosyası istenen kullanıcılara e-posta ile gönderilir.',
    ],
  },
  {
    id: 'online-2d-frame-analysis',
    name: 'ONLINE 2D FRAME ANALYSIS',
    platform: 'Web',
    category: 'diger',
    categoryLabel: 'İnşaat Mühendisliği Eğitim Yazılımları',
    targetAudience: 'İnşaat Mühendisliği Öğrencileri',
    status: 'Yapı analizi dersi kapsamındaki problemler için ODTÜ’de kullanılmaktadır.',
    image: '/assets/2DFrameAnalysis-300x251.png',
    accent: 'emerald',
    features: [
      'Basit bir şekilde 2 boyutlu yapı çerçevesi tanımlama',
      'Mühendislik eğitimi için imkanlar sunuyor.',
    ],
  },
];

// Ürünler bölümündeki dört aile kartı. Her ürün tam olarak bir ailede yer alır.
export const PRODUCT_FAMILIES: ProductFamily[] = [
  {
    id: 'sahagozu',
    name: 'SahaGözü',
    description:
      'Bulut tabanlı 3B fotogrametri ve imalat izleme platformu. Uçuş planlama, sahada koordinatlı medya toplama ve çevrimdışı görüntüleme araçlarıyla tek bir ekosistem.',
    art: '/assets/havadan_goruntuleme-1.jpg',
    productIds: [
      'sahagozu',
      'sahagozu-ucus-planlayici',
      'sahagozu-mobil-medya-toplayici',
      'sahagozu-masaustu-goruntuleyici',
    ],
  },
  {
    id: 'flagship',
    name: 'GEO5, PolDEA, Tsumaps',
    description:
      'Türkiye distribütörü olduğumuz geoteknik analiz programı GEO5, çelik direk analiz ve optimizasyon yazılımı PolDEA ve tsunami tehlike haritaları platformu Tsumaps.',
    art: '/assets/geoteknik_tasarim-1.jpg',
    productIds: ['geo5', 'poldea', 'tsumaps-neam'],
  },
  {
    id: 'muhendislik',
    name: 'İnşaat mühendisliği yazılımları',
    description:
      'Toprakarme duvar, geogrid, yol üst yapısı ve derin kazı için analiz ve tasarım yazılımları; AFAD, IDOT ve ODTÜ tarafından kullanılan çözümler.',
    art: '/assets/geoteknik-analiz.jpg',
    productIds: [
      'sanal-derin-kazi',
      'eastwall',
      'geogrid-plus',
      'ann-pro',
      'illi-pave',
      'qrview',
      'online-2d-frame-analysis',
    ],
  },
  {
    id: 'isletme',
    name: 'İş ve lojistik yazılımları',
    description:
      'Tedarik zinciri analizi, ticari paket, belge yönetimi, etiket tasarımı ve veritabanı yedekleme için firmalara özel yazılımlar.',
    art: '/assets/buyuk_veri_isleme.jpg',
    productIds: [
      'supply-chain',
      'pointer-ticari-paket',
      'belge-yonetim-sistemi',
      'etiket-tasarim',
      'sql-server-backup',
    ],
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Onur Pekcan',
    roles: ['Kurucu Ortak / Ekip Lideri'],
    initials: 'OP',
    photo: '/assets/onur-pekcan.jpg',
    bio: "University of Illinois at Urbana Champaign'da inşaat mühendisliği doktorası ve bilgisayar bilimleri yüksek lisansı yaptı. ODTÜ'de öğretim üyesi; İ4'ü 2016'da öğrencileriyle birlikte kurdu.",
  },
  {
    name: 'Ahmet Bahaddin Ersöz',
    roles: ['Kurucu Ortak', 'Yazılım Geliştirme Uzmanı'],
    initials: 'AE',
    photo: '/assets/ahmet_ersoz.jpg',
  },
  {
    name: 'Türker Teke',
    roles: ['Kurucu Ortak', 'Yazılım Geliştirme Takım Lideri'],
    initials: 'TT',
    photo: '/assets/turker_teke.jpg',
  },
  {
    name: 'Özgür Aydoğmuş',
    roles: ['Yazılım Geliştirme Uzmanı'],
    initials: 'ÖA',
    photo: '/assets/ozgur-aydogmus.jpg',
  },
  {
    name: 'Furkan Aydoğan',
    roles: ['Yazılım Geliştirme Uzmanı'],
    initials: 'FA',
    photo: '/assets/furkan-aydogan.jpg',
  },
  {
    name: 'Serhat Erinmez',
    roles: ['Saha Operasyonları Sorumlusu'],
    initials: 'SE',
    photo: '/assets/serhat_erinmez.jpg',
  },
];

export const REFERENCES: ReferencePartner[] = [
  { name: 'DSİ', logo: '/assets/DSI-300x181.png' },
  { name: 'TCDD', logo: '/assets/tcdd-300x181.png' },
  { name: 'BOTAŞ', logo: '/assets/botas_logo1.png' },
  { name: 'ODTÜ Teknokent', logo: '/assets/tekno-logo-1-250x250.png' },
  { name: 'Enerjisa', logo: '/assets/enerjisa_logo_white.png' },
  { name: '9.8', logo: '/assets/9.8-copy1-150x150.png' },
  { name: 'Referans Kurum', logo: '/assets/logo-300x94.png' },
];
