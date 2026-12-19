import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, ExternalLink, Menu, Search, X } from 'lucide-react';
import {
  ABOUT_DATA,
  CONSULTING_DETAIL,
  CORE_SERVICES,
  FIELD_SERVICES_DETAIL,
  PRODUCT_FAMILIES,
  PRODUCTS,
  REFERENCES,
  SITE_META,
  SOFTWARE_DEV_DETAIL,
  TEAM_MEMBERS,
  type CoreService,
  type ProductFamily,
  type ProductItem,
  type ServiceDetailItem,
  type TeamMember,
} from './data/i4Data';
import { LidarTerrainCanvas, type TerrainMode } from './components/LidarTerrainCanvas';
import { ProductModal } from './components/ProductModal';

type ServiceTab = CoreService['id'];
type ProductFilter = ProductFamily['id'];

const PLATFORM_ORDER = ['Web', 'Masaüstü', 'Mobil'];

// Aile kartları için ürünleri ve kapsadıkları platformları bir kez çözer.
const FAMILIES = PRODUCT_FAMILIES.map((family) => {
  const products = family.productIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is ProductItem => Boolean(p));
  return {
    ...family,
    products,
    platforms: PLATFORM_ORDER.filter((pl) => products.some((p) => p.platform.includes(pl))),
  };
});

const SECTION_IDS = ['anasayfa', 'hakkimizda', 'hizmetler', 'urunler', 'referanslar', 'ekibimiz', 'iletisim'];

// Hizmet kartlarının sağ altındaki kısa etiketler.
const SERVICE_PILLS: Record<ServiceTab, string> = {
  'yazilim-gelistirme': 'Web, masaüstü, mobil',
  'muhendislik-danismanligi': 'Zemin ve temel',
  'saha-hizmetleri': 'İHA ve lazer tarama',
  'yazilim-distributorlugu': 'GEO5',
};

const TERRAIN_MODES: [TerrainMode, string][] = [
  ['hybrid', 'Eş yükselti'],
  ['pointcloud', 'Nokta bulutu'],
  ['mesh', 'Mesh'],
];

const NAV_PRODUCTS = [
  'sahagozu',
  'geo5',
  'sahagozu-mobil-medya-toplayici',
  'sahagozu-masaustu-goruntuleyici',
  'sahagozu-ucus-planlayici',
  'tsumaps-neam',
  'poldea',
];

/**
 * Seçili öğenin arkasında kayan göstergeyi konumlandırır. Kapsayıcıya
 * --ind-x / --ind-y / --ind-w / --ind-h değişkenlerini yazar; geçişi CSS yapar.
 */
function useSlidingIndicator<T extends HTMLElement>(activeKey: string) {
  const ref = useRef<T | null>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const update = () => {
      const el = root.querySelector<HTMLElement>('[data-active="true"]');
      if (!el) return;
      root.style.setProperty('--ind-x', `${el.offsetLeft}px`);
      root.style.setProperty('--ind-y', `${el.offsetTop}px`);
      root.style.setProperty('--ind-w', `${el.offsetWidth}px`);
      root.style.setProperty('--ind-h', `${el.offsetHeight}px`);
    };

    update();
    const ready = requestAnimationFrame(() => root.setAttribute('data-ready', 'true'));
    const observer = new ResizeObserver(update);
    observer.observe(root);
    Array.from(root.children).forEach((child) => observer.observe(child));
    document.fonts?.ready.then(update).catch(() => undefined);

    return () => {
      cancelAnimationFrame(ready);
      observer.disconnect();
    };
  }, [activeKey]);

  return ref;
}

// Biyografisi girilmemiş ekip üyeleri için unvanlardan kısa bir cümle kurar.
function teamSentence(member: TeamMember) {
  const roles = member.roles
    .flatMap((r) => r.split(' / '))
    .map((r) => r.toLocaleLowerCase('tr-TR'))
    .join(' ve ');
  return `${member.name}, İ4'te ${roles} olarak görev yapıyor.`;
}

// Kaydırma animasyonlarında sıra gecikmesi: --d değeri CSS'te milisaniyeye çevrilir.
const stagger = (n: number) => ({ '--d': n }) as React.CSSProperties;

function MediaItem({ item, index = 0 }: { item: ServiceDetailItem; index?: number }) {
  return (
    <article className="media-item" data-reveal="up" style={stagger(index)}>
      <div className="media-thumb">
        <img src={item.image} alt="" loading="lazy" />
        <h4>{item.title}</h4>
      </div>
      <p>{item.description}</p>
    </article>
  );
}

export function App() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('anasayfa');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [terrainMode, setTerrainMode] = useState<TerrainMode>('hybrid');
  const [activeServiceTab, setActiveServiceTab] = useState<ServiceTab>('yazilim-gelistirme');
  const [productFilter, setProductFilter] = useState<ProductFilter>('sahagozu');
  const [productQuery, setProductQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [flippedMember, setFlippedMember] = useState<string | null>(null);

  const [formState, setFormState] = useState({ name: '', email: '', subject: '', message: '' });
  const [formSent, setFormSent] = useState(false);

  const progressRef = useRef<HTMLDivElement | null>(null);
  const modeSwitchRef = useSlidingIndicator<HTMLDivElement>(terrainMode);

  // Kaydırma takibi: üst çubuk durumu, ilerleme çizgisi, etkin bölüm
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${docH > 0 ? Math.min(1, y / docH) : 0})`;
      }

      for (const id of [...SECTION_IDS].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActiveSection(id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Kaydırdıkça beliren öğeler. Bölüm başlıkları `.reveal` ile, diğer bileşenler
  // `data-reveal` ile işaretlenir; sekme ya da filtre değişince sonradan eklenen
  // öğeler de izlenir. Durum sınıf yerine özniteliğe yazılır ki React'in className
  // güncellemeleri onu silmesin.
  useEffect(() => {
    const PENDING = '.reveal:not(.visible), [data-reveal]:not([data-in])';

    const reveal = (el: Element) => {
      if (el.hasAttribute('data-reveal')) el.setAttribute('data-in', '');
      else el.classList.add('visible');
      observer.unobserve(el);
    };

    // Alt kenardan pay bırakılır: öğe ekranın içine biraz girdikten sonra
    // tetiklenir, böylece kayarak gelişi ekranın dışında bitmez.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && reveal(entry.target)),
      { threshold: 0, rootMargin: '0px 0px -15% 0px' }
    );

    const watch = (root: ParentNode) => root.querySelectorAll(PENDING).forEach((el) => observer.observe(el));
    watch(document);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) =>
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(PENDING)) observer.observe(node);
          watch(node);
        })
      );
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    // Sayfanın sonunda alt pay hiç aşılamayabilir (ör. alt bilgi); sona
    // gelindiğinde ekranda kalan her şey gösterilir.
    const onScrollEnd = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2) return;
      document.querySelectorAll(PENDING).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) reveal(el);
      });
    };
    window.addEventListener('scroll', onScrollEnd, { passive: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('scroll', onScrollEnd);
    };
  }, []);

  const activeFamily = FAMILIES.find((f) => f.id === productFilter)!;
  const searching = productQuery.trim().length > 0;

  // Arama tüm ürünlerde yapılır; arama yokken seçili ailenin ürünleri listelenir.
  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return activeFamily.products;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLocaleLowerCase('tr-TR').includes(q) ||
        p.categoryLabel.toLocaleLowerCase('tr-TR').includes(q) ||
        p.platform.toLocaleLowerCase('tr-TR').includes(q) ||
        p.features.some((f) => f.toLocaleLowerCase('tr-TR').includes(q))
    );
  }, [activeFamily, productQuery]);

  const geo5Product = useMemo(() => PRODUCTS.find((p) => p.id === 'geo5')!, []);

  const selectFamily = (id: ProductFilter) => {
    setProductFilter(id);
    setProductQuery('');
    setMobileMenuOpen(false);
    document.getElementById('urun-listesi')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const jumpToService = (tab: ServiceTab) => {
    setActiveServiceTab(tab);
    setMobileMenuOpen(false);
    document.getElementById('hizmetler')?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToProduct = (productId: string) => {
    setMobileMenuOpen(false);
    const found = PRODUCTS.find((p) => p.id === productId);
    if (found) {
      const family = FAMILIES.find((f) => f.productIds.includes(productId));
      if (family) setProductFilter(family.id);
      setProductQuery('');
      document.getElementById('urunler')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => setSelectedProduct(found), 220);
    }
  };

  const selectService = (tab: ServiceTab) => {
    setActiveServiceTab(tab);
    document.getElementById('service-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const onServiceTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const idx = CORE_SERVICES.findIndex((s) => s.id === activeServiceTab);
    const next = CORE_SERVICES[(idx + (e.key === 'ArrowRight' ? 1 : -1) + CORE_SERVICES.length) % CORE_SERVICES.length];
    setActiveServiceTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSent(true);
    setTimeout(() => {
      setFormState({ name: '', email: '', subject: '', message: '' });
    }, 300);
  };

  const navLinkClass = (id: string) => `nav-link ${activeSection === id ? 'active' : ''}`;

  const brand = (
    <>
      <span className="brand-mark">
        <img src={SITE_META.logoLight} alt="" />
      </span>
      <span className="brand-text">
        <span className="brand-name">{SITE_META.internationalName}</span>
        <span className="brand-sub">{SITE_META.tagline}</span>
      </span>
    </>
  );

  return (
    <>
      <div className="scroll-progress" ref={progressRef} aria-hidden="true" />

      <header className={`navbar${scrolled ? ' is-glass' : ''}${mobileMenuOpen ? ' menu-open' : ''}`}>
        <div className="container nav-inner">
          <a href="#anasayfa" className="brand-link" aria-label={`${SITE_META.shortName} anasayfa`}>
            {brand}
          </a>

          <nav className="nav-links" aria-label="Ana menü">
            <a href="#anasayfa" className={navLinkClass('anasayfa')}>
              Anasayfa
            </a>
            <a href="#hakkimizda" className={navLinkClass('hakkimizda')}>
              Hakkımızda
            </a>

            <div className="nav-item">
              <a href="#hizmetler" className={navLinkClass('hizmetler')}>
                Hizmetler <ChevronDown size={15} className="nav-caret" />
              </a>
              <div className="dropdown-panel">
                {CORE_SERVICES.map((svc) => (
                  <button key={svc.id} className="dropdown-link" onClick={() => jumpToService(svc.id)}>
                    <span>{svc.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="nav-item">
              <a href="#urunler" className={navLinkClass('urunler')}>
                Ürünler <ChevronDown size={15} className="nav-caret" />
              </a>
              <div className="dropdown-panel wide">
                {NAV_PRODUCTS.map((id) => {
                  const product = PRODUCTS.find((p) => p.id === id);
                  if (!product) return null;
                  return (
                    <button key={id} className="dropdown-link" onClick={() => jumpToProduct(id)}>
                      <span>{product.name}</span>
                      <span className="dropdown-meta">{product.platform}</span>
                    </button>
                  );
                })}
                {FAMILIES.filter((f) => f.id === 'muhendislik' || f.id === 'isletme').map((family) => (
                  <button key={family.id} className="dropdown-link" onClick={() => selectFamily(family.id)}>
                    <span>{family.name}</span>
                    <span className="dropdown-meta">{family.products.length} ürün</span>
                  </button>
                ))}
              </div>
            </div>

            <a href="#ekibimiz" className={navLinkClass('ekibimiz')}>
              Ekibimiz
            </a>
            <a href="#iletisim" className={navLinkClass('iletisim')}>
              İletişim
            </a>
          </nav>

          <a href="#iletisim" className="btn btn-sm nav-cta">
            İletişime geç
          </a>

          <button
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobil menü">
            {[
              ['#anasayfa', 'Anasayfa'],
              ['#hakkimizda', 'Hakkımızda'],
              ['#hizmetler', 'Hizmetler'],
              ['#urunler', 'Ürünler'],
              ['#referanslar', 'Referanslarımız'],
              ['#ekibimiz', 'Ekibimiz'],
              ['#iletisim', 'İletişim'],
            ].map(([href, label], i) => (
              <a
                key={href}
                href={href}
                className="drawer-link"
                style={{ '--i': i } as React.CSSProperties}
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* ================= 1. HERO: PAFTA ÜZERİNDE 3B ARAZİ ================= */}
        <section id="anasayfa" className="hero">
          <div className="hero-stage">
            <LidarTerrainCanvas mode={terrainMode} interactive />
          </div>

          <div className="container hero-inner">
            <div className="hero-copy">
              <h1 className="hero-title" aria-label="Yenilikçi, akıllı, disiplinlerarası mühendislik çözümleri">
                {['Yenilikçi, akıllı,', 'disiplinlerarası', 'mühendislik çözümleri'].map((line, i) => (
                  <span key={line} className="line" aria-hidden="true">
                    <span style={{ '--i': i } as React.CSSProperties}>{line}</span>
                  </span>
                ))}
              </h1>

              <p className="hero-desc">
                {ABOUT_DATA.subheading}. {ABOUT_DATA.lead} İnşaat mühendisliği, geoteknik tasarım, İHA
                fotogrametri ve açık kaynak mühendislik yazılımları geliştiriyoruz.
              </p>

              <div className="hero-actions">
                <a href="#hizmetler" className="btn btn-light">
                  Hizmetleri keşfet
                </a>
                <a href="#urunler" className="btn btn-outline-light">
                  Ürünleri incele
                </a>
              </div>
            </div>
          </div>

          <div className="container hero-foot">
            <div className="stage-controls">
              <span className="stage-hint">Araziyi sürükleyerek döndürün</span>
              <div className="mode-switch slider-host" ref={modeSwitchRef} role="group" aria-label="3B görünüm modu">
                <span className="slider-ind" aria-hidden="true" />
                {TERRAIN_MODES.map(([m, label]) => (
                  <button
                    key={m}
                    className="mode-btn"
                    data-active={terrainMode === m}
                    aria-pressed={terrainMode === m}
                    onClick={() => setTerrainMode(m)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <dl className="title-block">
              <div>
                <dt>Kuruluş</dt>
                <dd>2016</dd>
              </div>
              <div>
                <dt>Yerleşke</dt>
                <dd>ODTÜ Teknokent, Ankara</dd>
              </div>
              <div>
                <dt>Mühendislik yazılımı</dt>
                <dd>{PRODUCTS.length} ürün</dd>
              </div>
              <div>
                <dt>Distribütörlük</dt>
                <dd>GEO5 Türkiye</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ================= 2. HAKKIMIZDA ================= */}
        <section id="hakkimizda" className="section">
          <div className="container">
            <header className="section-head reveal">
              <h2 className="section-title">{ABOUT_DATA.subheading}</h2>
            </header>

            <div className="about-grid">
              <div className="about-text" data-reveal="left">
                <p className="about-lead">{ABOUT_DATA.lead}</p>
                {ABOUT_DATA.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <ul className="pillar-list">
                {ABOUT_DATA.pillars.map((pillar, i) => (
                  <li key={pillar.index} data-reveal="right" style={stagger(i)}>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.subtitle}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ================= 3. HİZMETLER ================= */}
        <section id="hizmetler" className="section section-tint">
          <div className="container">
            <header className="section-head reveal">
              <h2 className="section-title">Çözüm odaklı hizmetler sunuyor ve özgün ürünler geliştiriyoruz</h2>
              <p className="section-sub">
                Bir hizmet alanı seçerek alt uzmanlıklarımızı, kullandığımız yöntemleri ve mühendislik
                uygulamalarını inceleyin.
              </p>
            </header>

            <div className="service-cards" role="tablist" aria-label="Hizmet alanları" onKeyDown={onServiceTabKey}>
              {CORE_SERVICES.map((svc, i) => {
                const isActive = activeServiceTab === svc.id;
                return (
                  <article
                    key={svc.id}
                    className={`service-card tone-${svc.id} ${isActive ? 'active' : ''}`}
                    data-reveal="up"
                    style={stagger(i)}
                  >
                    <span
                      className="service-art"
                      style={{ backgroundImage: `url(${svc.image})` }}
                      aria-hidden="true"
                    />
                    <div className="service-top">
                      <h3 className="service-name" id={`service-name-${svc.id}`}>
                        {svc.title}
                      </h3>
                      <button
                        type="button"
                        id={`tab-${svc.id}`}
                        role="tab"
                        aria-selected={isActive}
                        aria-controls="service-panel"
                        aria-labelledby={`service-name-${svc.id}`}
                        tabIndex={isActive ? 0 : -1}
                        className="card-open"
                        onClick={() => selectService(svc.id)}
                      >
                        <ArrowUpRight size={22} />
                      </button>
                    </div>
                    <p className="service-summary">{svc.summary}</p>
                    <span className="card-pill">{SERVICE_PILLS[svc.id]}</span>
                  </article>
                );
              })}
            </div>

            <div
              id="service-panel"
              data-reveal="up"
              className="service-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activeServiceTab}`}
            >
              <div key={activeServiceTab} className="panel-enter">
                {activeServiceTab === 'yazilim-gelistirme' && (
                  <>
                    <h3 className="panel-heading">Geliştirdiğimiz platformlar</h3>
                    <div className="platform-strip">
                      {SOFTWARE_DEV_DETAIL.platforms.map((pl, i) => (
                        <div key={pl.name} className="platform-item" data-reveal="up" style={stagger(i)}>
                          <span
                            className="platform-icon"
                            style={{ '--icon': `url(${pl.image})` } as React.CSSProperties}
                            aria-hidden="true"
                          />
                          <div>
                            <h4>{pl.name}</h4>
                            <p>{pl.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <h3 className="panel-heading">Kullandığımız yöntemler</h3>
                    <div className="media-grid cols-4">
                      {SOFTWARE_DEV_DETAIL.methods.map((item, i) => (
                        <MediaItem key={item.title} item={item} index={i} />
                      ))}
                    </div>

                    <h3 className="panel-heading">Mühendislik uygulamaları</h3>
                    <div className="media-grid cols-3">
                      {SOFTWARE_DEV_DETAIL.engineeringApps.map((item, i) => (
                        <MediaItem key={item.title} item={item} index={i} />
                      ))}
                    </div>
                  </>
                )}

                {activeServiceTab === 'muhendislik-danismanligi' && (
                  <>
                    <h3 className="panel-heading">Zemin ve temel mühendisliği danışmanlığı</h3>
                    <div className="media-grid cols-3">
                      {CONSULTING_DETAIL.map((item, i) => (
                        <MediaItem key={item.title} item={item} index={i} />
                      ))}
                    </div>
                  </>
                )}

                {activeServiceTab === 'saha-hizmetleri' && (
                  <>
                    <h3 className="panel-heading">İHA, RTK drone, yersel lazer tarama ve 3B sanal tur</h3>
                    <div className="media-grid cols-4">
                      {FIELD_SERVICES_DETAIL.map((item, i) => (
                        <MediaItem key={item.title} item={item} index={i} />
                      ))}
                    </div>
                  </>
                )}

                {activeServiceTab === 'yazilim-distributorlugu' && (
                  <div className="geo5-grid">
                    <div data-reveal="left">
                      <h3 className="panel-heading">GEO5 geoteknik analiz ve tasarım programı</h3>
                      <p className="geo5-desc">
                        Fine Software tarafından geliştirilen GEO5 yazılımının Türkiye distribütörüyüz. GEO5,
                        jeolojik incelemeden nihai geoteknik tasarıma kadar tüm analiz ve tasarım aşamalarını
                        kapsayan, entegre bir mühendislik yazılım paketidir.
                      </p>
                      <img
                        className="geo5-shot"
                        src={geo5Product.image}
                        alt="GEO5 geoteknik analiz ve tasarım programı"
                      />
                      <div className="geo5-actions">
                        {geo5Product.badgeImage && (
                          <img className="partner-badge" src={geo5Product.badgeImage} alt="GEO5 Authorized Partner" />
                        )}
                        <a
                          href="https://www.finesoftware.eu/geotechnical-software/dealers/"
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          Fine Software sayfasını aç <ExternalLink size={15} />
                        </a>
                      </div>
                    </div>

                    <div data-reveal="right" style={stagger(1)}>
                      <h3 className="panel-heading">
                        Özellikler <span className="count">{geo5Product.features.length}</span>
                      </h3>
                      <ul className="chip-list">
                        {geo5Product.features.map((feat, i) => (
                          <li key={i}>{feat}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4. ÜRÜNLER ================= */}
        <section id="urunler" className="section">
          <div className="container">
            <header className="section-head reveal">
              <h2 className="section-title">SahaGözü ekosistemi, GEO5 ve mühendislik yazılımları</h2>
              <p className="section-sub">
                Web, masaüstü ve mobil platformlarda geliştirdiğimiz {PRODUCTS.length} yazılım dört ailede
                toplanıyor. Bir aile seçerek ürünlerini inceleyin.
              </p>
            </header>

            <div className="family-grid">
              {FAMILIES.map((family, i) => {
                const isActive = !searching && productFilter === family.id;
                const shown = family.products.slice(0, 3);
                const rest = family.products.length - shown.length;
                return (
                  <article
                    key={family.id}
                    className={`family-card tone-${family.id} ${isActive ? 'active' : ''}`}
                    data-reveal="up"
                    style={stagger(i % 2)}
                  >
                    <span
                      className="family-art"
                      style={{ backgroundImage: `url(${family.art})` }}
                      aria-hidden="true"
                    />
                    <div className="family-top">
                      <h3 className="family-name">{family.name}</h3>
                      <button
                        type="button"
                        className="card-open"
                        aria-pressed={isActive}
                        aria-label={`${family.name}: ${family.products.length} ürünü göster`}
                        onClick={() => selectFamily(family.id)}
                      >
                        <ArrowUpRight size={24} />
                      </button>
                    </div>

                    <p className="family-desc">{family.description}</p>

                    <div className="family-foot">
                      <div className="family-apps">
                        {shown.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            className="family-app"
                            title={product.name}
                            aria-label={`${product.name} ayrıntılarını aç`}
                            onClick={() => setSelectedProduct(product)}
                          >
                            <img src={product.image} alt="" loading="lazy" />
                          </button>
                        ))}
                        {rest > 0 && <span className="family-more">+{rest} ürün</span>}
                      </div>
                      <span className="card-pill">{family.platforms.join(', ')}</span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div id="urun-listesi" className="filter-bar" data-reveal="up">
              <h3 className="list-title" aria-live="polite">
                {searching ? 'Arama sonuçları' : activeFamily.name}
                <span className="count">{filteredProducts.length}</span>
              </h3>

              <label className="search-box">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Tüm ürünlerde ara"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  aria-label="Ürün ara"
                />
              </label>
            </div>

            <div key={searching ? 'search' : productFilter} className="products-grid">
              {filteredProducts.map((product, i) => (
                <article
                  key={product.id}
                  className="product-card"
                  data-reveal="up"
                  style={stagger(i % 3)}
                  onClick={() => setSelectedProduct(product)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProduct(product);
                    }
                  }}
                >
                  <div className="product-thumb">
                    <img src={product.image} alt="" loading="lazy" />
                  </div>
                  <div className="product-meta">
                    <span>{product.platform}</span>
                    <span>{product.features.length} özellik</span>
                  </div>
                  <h3 className="product-name">
                    <span>{product.name}</span>
                  </h3>
                  <p className="product-desc">{product.tagline ?? product.categoryLabel}</p>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="empty-state">
                <p>Aramanızla eşleşen ürün yok. Aramayı temizleyerek ürün ailesine dönebilirsiniz.</p>
                <button className="btn btn-primary btn-sm" onClick={() => setProductQuery('')}>
                  Aramayı temizle
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ================= 5. REFERANSLAR ================= */}
        <section id="referanslar" className="section section-tint section-compact">
          <div className="container">
            <header className="section-head reveal">
              <h2 className="section-title">Kamu kurumları ve sektör liderleriyle iş birliklerimiz</h2>
            </header>

            <ul className="refs-grid">
              {REFERENCES.map((ref, i) => {
                const isWhiteLogo = ref.logo.includes('enerjisa_logo_white');
                return (
                  <li
                    key={ref.logo}
                    className={`ref-cell ${isWhiteLogo ? 'on-blue' : ''}`}
                    title={ref.name}
                    data-reveal="up"
                    style={stagger(i * 0.6)}
                  >
                    <img src={ref.logo} alt={ref.name} loading="lazy" />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ================= 6. EKİBİMİZ ================= */}
        <section id="ekibimiz" className="section">
          <div className="container">
            <header className="section-head reveal">
              <h2 className="section-title">Mühendislik ve yazılımda uzman kadromuz</h2>
              <p className="section-sub">
                ODTÜ Teknokent bünyesinde inşaat mühendisliği, yazılım geliştirme ve saha operasyonlarını bir
                araya getiren ekibimiz.
              </p>
            </header>

            <div className="team-grid">
              {TEAM_MEMBERS.map((member, i) => {
                const flipped = flippedMember === member.name;
                const headline = member.roles[member.roles.length - 1];
                const founderNote = member.roles.length > 1 ? member.roles[0] : '';
                return (
                  <article
                    key={member.name}
                    className={`team-card tone-${(i + Math.floor(i / 3)) % 3} ${flipped ? 'flipped' : ''}`}
                    data-reveal="up"
                    style={stagger(i % 3)}
                    onMouseLeave={() => setFlippedMember((cur) => (cur === member.name ? null : cur))}
                  >
                    <button
                      type="button"
                      className="team-flip"
                      aria-pressed={flipped}
                      aria-label={`${member.name}, ${member.roles.join(', ')}. Kartı çevir`}
                      onClick={() => setFlippedMember(flipped ? null : member.name)}
                      onBlur={() => setFlippedMember((cur) => (cur === member.name ? null : cur))}
                    >
                      <span className="team-flip-inner">
                        <span className="team-face team-front">
                          <span className="team-headline">{headline}</span>
                          <span className="team-photo">
                            <img src={member.photo} alt="" loading="lazy" />
                          </span>
                          <span className="team-sign">
                            <span className="team-name">{member.name}</span>
                            <span className="team-note">{founderNote}</span>
                          </span>
                        </span>

                        <span className="team-face team-back">
                          <span className="team-bio">{member.bio ?? teamSentence(member)}</span>
                          <span className="team-sign">
                            <span className="team-name">{member.name}</span>
                            <span className="team-note">{member.roles.join(', ')}</span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
            <p className="team-hint">Kartlara dokunarak arka yüzünü görebilirsiniz.</p>
          </div>
        </section>

        {/* ================= 7. İLETİŞİM ================= */}
        <section id="iletisim" className="section section-tint">
          <div className="container">
            <header className="section-head reveal">
              <h2 className="section-title">Projeleriniz için bizimle iletişime geçin</h2>
            </header>

            <div className="contact-grid">
              <div className="contact-info" data-reveal="left">
                <h3 className="contact-company">{SITE_META.fullTitle}</h3>

                <dl className="contact-list">
                  <div>
                    <dt>Adres</dt>
                    <dd>{SITE_META.contact.address}</dd>
                  </div>
                  <div>
                    <dt>E-posta</dt>
                    <dd>
                      <a href={`mailto:${SITE_META.contact.email}`}>{SITE_META.contact.email}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>Telefon</dt>
                    <dd>
                      <a href={SITE_META.contact.phoneHref}>{SITE_META.contact.phone}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>Sosyal medya</dt>
                    <dd className="social-links">
                      {SITE_META.contact.socials.map((s) => (
                        <a key={s.name} href={s.href} target="_blank" rel="noreferrer">
                          {s.name}
                        </a>
                      ))}
                    </dd>
                  </div>
                </dl>

                <div className="map-frame">
                  <iframe
                    src={SITE_META.contact.mapEmbedUrl}
                    title="İ4 Yazılım ODTÜ Teknokent konumu"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <p className="map-caption">
                  ODTÜ Teknokent MET Yerleşkesi, {SITE_META.contact.coordinates}
                </p>
              </div>

              <div className="contact-form-panel" data-reveal="right" style={stagger(1)}>
                <h3>Teklif, demo veya mühendislik danışmanlığı talebi</h3>
                <p className="form-intro">
                  SahaGözü, GEO5 lisanslama, yazılım geliştirme veya geoteknik danışmanlık projeleriniz için
                  bize doğrudan ulaşabilirsiniz.
                </p>

                {formSent ? (
                  <div className="form-success" role="status">
                    <h4>Mesajınız hazırlandı</h4>
                    <p>
                      Talebinizi doğrudan <strong>{SITE_META.contact.email}</strong> adresine iletebilir veya
                      yeni bir mesaj oluşturabilirsiniz.
                    </p>
                    <div className="form-success-actions">
                      <a
                        href={`mailto:${SITE_META.contact.email}?subject=${encodeURIComponent(formState.subject || 'İ4 İletişim Talebi')}`}
                        className="btn btn-primary btn-sm"
                      >
                        E-posta istemcisinde aç
                      </a>
                      <button className="btn btn-outline btn-sm" onClick={() => setFormSent(false)}>
                        Yeni mesaj yaz
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="form-grid">
                    <div className="field">
                      <label htmlFor="c-name">Ad soyad</label>
                      <input
                        id="c-name"
                        required
                        autoComplete="name"
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="c-email">E-posta</label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="ornek@firma.com"
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      />
                    </div>
                    <div className="field full">
                      <label htmlFor="c-subject">Konu</label>
                      <input
                        id="c-subject"
                        required
                        placeholder="GEO5 lisansı, SahaGözü demosu, geoteknik danışmanlık"
                        value={formState.subject}
                        onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                      />
                    </div>
                    <div className="field full">
                      <label htmlFor="c-msg">Mesajınız</label>
                      <textarea
                        id="c-msg"
                        rows={6}
                        required
                        placeholder="Projeniz veya talebiniz hakkında kısa bilgi"
                        value={formState.message}
                        onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      />
                    </div>
                    <div className="field full">
                      <button type="submit" className="btn btn-primary btn-block">
                        Mesajı gönder
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid" data-reveal="up">
            <div>
              <div className="brand-link footer-brand">{brand}</div>
              <p className="footer-title">{SITE_META.fullTitle}</p>
              <p className="footer-address">{SITE_META.contact.address}</p>
            </div>

            <div>
              <h4>Hizmetler</h4>
              <ul>
                {CORE_SERVICES.map((svc) => (
                  <li key={svc.id}>
                    <a href="#hizmetler" onClick={() => setActiveServiceTab(svc.id)}>
                      {svc.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4>Öne çıkan ürünler</h4>
              <ul>
                <li><a href="#urunler" onClick={() => jumpToProduct('sahagozu')}>SahaGözü</a></li>
                <li><a href="#urunler" onClick={() => jumpToProduct('geo5')}>GEO5</a></li>
                <li><a href="#urunler" onClick={() => jumpToProduct('poldea')}>PolDEA</a></li>
                <li><a href="#urunler" onClick={() => jumpToProduct('tsumaps-neam')}>Tsumaps – Neam Yazılımı</a></li>
                <li><a href="#urunler">Tüm ürünler ({PRODUCTS.length})</a></li>
              </ul>
            </div>

            <div>
              <h4>İletişim</h4>
              <ul>
                <li><a href={`mailto:${SITE_META.contact.email}`}>{SITE_META.contact.email}</a></li>
                <li><a href={SITE_META.contact.phoneHref}>{SITE_META.contact.phone}</a></li>
                {SITE_META.contact.socials.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noreferrer">{s.name}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {SITE_META.fullTitle}</span>
            <span>ODTÜ Teknokent, Ankara</span>
          </div>
        </div>
      </footer>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
  );
}

export default App;
