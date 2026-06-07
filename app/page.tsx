import HomeClientBehavior from "./home-client-behavior";
import { SITE_URL } from "../lib/site";

const WHATSAPP_LINK = "https://wa.me/905531647079";
const INSTAGRAM_LINK = "https://www.instagram.com/alkarboksperformans/";
const EXTERNAL_VISUALS = {
  opening: "/img/alkar-logo-optimized.jpg",
  hero: "/img/arka-optimized.jpg",
  heroSide: "/img/galeri2.jpg",
  strip1: "/img/galeri1.jpg",
  strip2: "/img/galeri4.jpg",
  strip3: "/img/galeri5.webp",
  about1: "/img/galeri6.jpg",
  about2: "/img/galeri3.jpg",
  cta: "/img/galeri5.jpg",
};

const schemaJson = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: "Alkar Boxing",
  description:
    "Çorlu'da Alkar Boks olarak boks ve atletik performans antrenmanları sunan, aile salonu kültürüyle çalışan profesyonel spor kulübü.",
  url: `${SITE_URL}/`,
  telephone: "+905531647079",
  email: "info@alkarboxing.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Çorlu",
    addressRegion: "Tekirdağ",
    addressCountry: "TR",
  },
  areaServed: "Çorlu",
  slogan: "Dövüşmek isteyen gelsin",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "22:00",
    },
  ],
  sameAs: [INSTAGRAM_LINK],
};

const faqSchemaJson = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Boksa başlamak için daha önce spor geçmişim olması gerekir mi?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Hayır. Boks antrenmanları başlangıç seviyesine göre uyarlanabilir. Kondisyon, teknik ve refleksler zamanla gelişir.",
      },
    },
    {
      "@type": "Question",
      name: "Boks kilo vermeye yardımcı olur mu?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Evet. Boks yüksek tempolu bir spor olduğu için kalori yakımını artırır, kondisyonu geliştirir ve vücudun daha fit görünmesine yardımcı olur.",
      },
    },
    {
      "@type": "Question",
      name: "Boks antrenmanlarında herkes dövüşmek zorunda mı?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Hayır. Boks sadece ring dövüşünden ibaret değildir. Teknik, kondisyon, torba çalışması, gölge boksu ve savunma çalışmaları da yapılır.",
      },
    },
    {
      "@type": "Question",
      name: "Boksa kaç yaşında başlanabilir?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Boksa çocuk, genç ve yetişkin yaş gruplarında başlanabilir. Antrenman seviyesi kişinin yaşına ve fiziksel durumuna göre ayarlanır.",
      },
    },
    {
      "@type": "Question",
      name: "Boks özgüveni artırır mı?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Evet. Boks; disiplin, duruş, refleks ve kendini savunma bilinci kazandırdığı için özgüveni artırabilir.",
      },
    },
    {
      "@type": "Question",
      name: "Ücretlendirme politikası nasıl?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ücretler seçilen eğitim yolu, haftalık antrenman sıklığı ve üyelik süresine göre değişir.",
      },
    },
    {
      "@type": "Question",
      name: "Ekipman desteği sağlıyor musunuz?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Salonumuzda temel antrenman ekipmanları bulunur. Kişisel ekipman seçimi için ayrıca yönlendirme yapılır.",
      },
    },
    {
      "@type": "Question",
      name: "Atletik performans yeni başlayanlar için uygun mu?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Evet. Atletik performans hareketleri kişinin seviyesine göre kolaylaştırılabilir. Başlangıçta temel teknikler ve doğru form ön planda tutulur.",
      },
    },
    {
      "@type": "Question",
      name: "Atletik performans kilo vermek için etkili midir?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Evet. Atletik performans; kuvvet, kondisyon ve yüksek yoğunluklu egzersizleri birleştirdiği için yağ yakımına ve sıkılaşmaya yardımcı olur.",
      },
    },
    {
      "@type": "Question",
      name: "Atletik performans çok zor mu?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Atletik performans zorlayıcı olabilir ama herkes kendi seviyesine göre çalışır. Ağırlıklar, tekrar sayıları ve tempo kişiye göre ayarlanabilir.",
      },
    },
    {
      "@type": "Question",
      name: "Atletik performans kas yapar mı?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Evet. Düzenli atletik performans antrenmanları kuvveti artırır, kas gelişimini destekler ve genel atletik performansı yükseltir.",
      },
    },
  ],
};

const pageHtml = String.raw`
<noscript><style>.opening-screen{display:none !important;}</style></noscript>
<div id="openingScreen" class="opening-screen" aria-hidden="true" style="--opening-bg:url('${EXTERNAL_VISUALS.opening}');">
  <div class="opening-screen__inner">
      <p class="opening-kicker">Çorlu</p>
      <h2>ALKAR BOXING</h2>
      <p class="opening-sub">Boks ve atletik performans ritmine hoş geldin.</p>
      <span class="opening-pulse" aria-hidden="true"></span>
  </div>
</div>

<header id="navbar" class="site-header">
  <a href="#hero" class="logo" aria-label="Alkar Boxing ana sayfa">ALKAR <span>BOXING</span></a>

  <button class="menu-toggle" id="mobileMenu" aria-label="Menüyü aç" aria-expanded="false" aria-controls="navLinks">
      <span aria-hidden="true">☰</span>
  </button>

  <nav id="navLinks" aria-label="Ana menü">
      <a href="#hero" class="nav-item active">Ana Sayfa</a>
      <a href="#about" class="nav-item">Hakkımızda</a>
      <a href="#programs" class="nav-item">Programlar</a>
      <a href="#pathways" class="nav-item">Eğitim Yolları</a>
      <a href="#faq" class="nav-item">SSS</a>
      <a href="#contact" class="nav-item">İletişim</a>
      <button type="button" id="openAdminLogin" class="nav-item nav-admin-btn" aria-label="Admin girişi">
          <i class="fas fa-user-shield"></i> Admin Girişi
      </button>
  </nav>
</header>

<main>
  <section id="hero" class="hero" style="--hero-bg:url('${EXTERNAL_VISUALS.hero}'); --hero-side:url('${EXTERNAL_VISUALS.heroSide}');">
      <div class="hero-overlay"></div>
      <div class="hero-light" aria-hidden="true"></div>
      <div class="hero-content">
          <p class="eyebrow">Çorlu | Alkar Boks Atletik Performans</p>
          <h1>alkar boks ve atletik performans</h1>
          <p class="hero-sub">Teknik, güç ve disiplini tek bir ritimde birleştiren antrenman akışı. Yeni başlayanlardan müsabık sporculara kadar herkes için net bir gelişim yolu.</p>
          <p class="hero-quote">"Dövüşmek isteyen gelsin"</p>
          <div class="hero-cta">
              <a href="#pathways" class="gold-btn">Eğitim Yollarını Gör</a>
              <a href="#contact" class="ghost-btn">İletişime Geç</a>
          </div>
          <ul class="hero-highlights">
              <li><i class="fas fa-shield-heart"></i> Güvenli ve kontrollü antrenman akışı</li>
              <li><i class="fas fa-medal"></i> Lisanslı ve müsabık odaklı koçluk</li>
              <li><i class="fas fa-stopwatch"></i> Düzenli takip ve performans ölçümü</li>
          </ul>
          <div class="hero-strip" aria-label="Salondan anlar">
              <img src="${EXTERNAL_VISUALS.strip1}" alt="Boks salonunda kum torbası ekipmanı" loading="lazy" decoding="async" width="667" height="1000" referrerpolicy="no-referrer">
              <img src="${EXTERNAL_VISUALS.strip2}" alt="Ringde teknik çalışan boksör" loading="lazy" decoding="async" width="667" height="1000" referrerpolicy="no-referrer">
              <img src="${EXTERNAL_VISUALS.strip3}" alt="Atletik performans halter antrenmanı" loading="lazy" decoding="async" width="1000" height="667" referrerpolicy="no-referrer">
          </div>
      </div>
  </section>

  <section id="about" class="section-dark">
      <div class="section-head">
          <h2>Hakkımızda</h2>
          <div class="divider"></div>
      </div>
      <p class="about-text">
          <strong>Alkar Boxing</strong>, Çorlu boks camiasında Alkar Boks disipliniyle çocuk, genç ve yetişkinler için boks ve atletik performans antrenmanlarını aynı çatı altında birleştirir.
          Salonumuz tam bir aile salonudur; amacımız her sporcuyu güvenli, disiplinli ve sürdürülebilir bir gelişim sürecine taşımaktır.
      </p>
      <p class="about-text">
          Kulübümüzün antrenörü <strong>Togan Sürmenelioğlu</strong>, deneyimli ve tecrübeli bir milli sporcu olarak sporculara birebir rehberlik eder.
      </p>
      <div class="about-frame">
          <img src="${EXTERNAL_VISUALS.about1}" alt="Atletik performans salonunda ip atlama ve kondisyon anı" loading="lazy" decoding="async" width="1000" height="667" referrerpolicy="no-referrer">
          <img src="${EXTERNAL_VISUALS.about2}" alt="Boksörün el sargısı hazırlığı" loading="lazy" decoding="async" width="667" height="1000" referrerpolicy="no-referrer">
      </div>
      <div class="about-grid">
          <article class="about-chip"><i class="fas fa-user-graduate"></i> Seviye Bazlı Eğitim Modeli</article>
          <article class="about-chip"><i class="fas fa-hand-back-fist"></i> Teknik + Kondisyon Entegre Çalışma</article>
          <article class="about-chip"><i class="fas fa-clipboard-check"></i> Düzenli Performans Takibi</article>
          <article class="about-chip"><i class="fas fa-users"></i> Aile Ortamında Başlangıçtan Müsabık Seviyeye Geçiş</article>
      </div>
  </section>

  <section id="pathways">
      <div class="section-head">
          <h2>Eğitim Yolları</h2>
          <p class="section-sub">Çorlu boks hedefin ve kondisyon seviyene göre boks ya da atletik performans ağırlıklı en uygun antrenman modelini seç.</p>
          <div class="divider"></div>
      </div>
      <div class="cards pricing-cards">
          <article class="card">
              <div class="pathway-icon"><i class="fas fa-seedling"></i></div>
              <h3>Başlangıç</h3>
              <p class="pathway-desc">Temel boks duruşu, gard ve teknik koordinasyon üzerine güvenli başlangıç programı.</p>
              <ul class="features">
                  <li><i class="fas fa-check"></i> Temel teknik eğitim</li>
                  <li><i class="fas fa-check"></i> Düşük riskli kondisyon planı</li>
                  <li><i class="fas fa-check"></i> Koç gözetimli grup seansı</li>
                  <li><i class="fas fa-check"></i> Düzenli gelişim değerlendirmesi</li>
              </ul>
          </article>

          <article class="card popular">
              <p class="badge">EN ÇOK TERCİH EDİLEN</p>
              <div class="pathway-icon"><i class="fas fa-fire"></i></div>
              <h3>Performans</h3>
              <p class="pathway-desc">Kondisyon, hız, dayanıklılık ve teknik seviyeyi birlikte büyüten orta-ileri program.</p>
              <ul class="features">
                  <li><i class="fas fa-check"></i> Teknik torba ve pad çalışmaları</li>
                  <li><i class="fas fa-check"></i> Fonksiyonel güç antrenmanı</li>
                  <li><i class="fas fa-check"></i> Hız ve refleks geliştirme</li>
                  <li><i class="fas fa-check"></i> Haftalık performans takibi</li>
              </ul>
          </article>

          <article class="card">
              <div class="pathway-icon"><i class="fas fa-trophy"></i></div>
              <h3>Müsabık</h3>
              <p class="pathway-desc">Müsabaka hedefi olan sporcular için teknik strateji, sparring ve taktik odaklı özel yol.</p>
              <ul class="features">
                  <li><i class="fas fa-check"></i> İleri teknik ve ring stratejisi</li>
                  <li><i class="fas fa-check"></i> Kontrollü sparring seansları</li>
                  <li><i class="fas fa-check"></i> Müsabık kondisyon periyodu</li>
                  <li><i class="fas fa-check"></i> Koçla birebir geri bildirim</li>
              </ul>
          </article>
      </div>
  </section>

  <section id="quota" class="section-dark">
      <div class="section-head">
          <h2>Kontenjan Durumu</h2>
          <p class="section-sub">Güncel gruplardaki doluluk oranı aşağıdadır.</p>
          <div class="divider"></div>
      </div>
      <div class="cards quota-cards">
          <article class="card" data-quota-key="crossfit">
              <h3 id="quota-name-crossfit">Atletik Performans</h3>
              <p class="quota-text" id="quota-text-crossfit">14 / 18 dolu</p>
              <div class="progress"><span id="quota-progress-crossfit" style="width:78%"></span></div>
              <p class="quota-note" id="quota-note-crossfit">Kalan: 4 kişi</p>
          </article>
          <article class="card" data-quota-key="boxing">
              <h3 id="quota-name-boxing">Boks Grubu</h3>
              <p class="quota-text" id="quota-text-boxing">9 / 12 dolu</p>
              <div class="progress"><span id="quota-progress-boxing" style="width:75%"></span></div>
              <p class="quota-note" id="quota-note-boxing">Kalan: 3 kişi</p>
          </article>
          <article class="card" data-quota-key="private-lesson">
              <h3 id="quota-name-private-lesson">Özel Ders</h3>
              <p class="quota-text" id="quota-text-private-lesson">5 / 8 dolu</p>
              <div class="progress"><span id="quota-progress-private-lesson" style="width:63%"></span></div>
              <p class="quota-note" id="quota-note-private-lesson">Kalan: 3 kişi</p>
          </article>
      </div>
  </section>

  <section id="programs" class="section-dark">
      <div class="section-head">
          <h2>Haftalık Program</h2>
          <p class="section-sub">Antrenman saatleri aşağıdaki haftalık programa göre uygulanır.</p>
          <div class="divider"></div>
      </div>
      <div class="schedule-grid">
          <article class="schedule-card">
              <h3>Pazartesi</h3>
              <p>18:00 - 19:30 | Boks</p>
              <p>20:00 - 21:30 | Boks</p>
          </article>
          <article class="schedule-card">
              <h3>Salı</h3>
              <p>19:00 - 20:00 | Atletik Performans</p>
              <p>20:00 - 21:00 | Atletik Performans</p>
          </article>
          <article class="schedule-card">
              <h3>Çarşamba</h3>
              <p>18:00 - 19:30 | Boks</p>
              <p>20:00 - 21:30 | Boks</p>
          </article>
          <article class="schedule-card">
              <h3>Perşembe</h3>
              <p>19:00 - 20:00 | Atletik Performans</p>
              <p>20:00 - 21:00 | Atletik Performans</p>
          </article>
          <article class="schedule-card">
              <h3>Cuma</h3>
              <p>18:00 - 19:30 | Boks</p>
              <p>20:00 - 21:30 | Boks</p>
          </article>
          <article class="schedule-card">
              <h3>Cumartesi</h3>
              <p>12:00 - 13:00 | Çocuk Boks</p>
          </article>
          <article class="schedule-card">
              <h3>Pazar</h3>
              <p>12:00 - 13:00 | Çocuk Boks</p>
          </article>
      </div>
  </section>

  <section id="faq" class="section-dark">
      <div class="section-head">
          <h2>Sık Sorulan Sorular</h2>
          <div class="divider"></div>
      </div>
      <div class="faq-list">
          <details>
              <summary>Boksa başlamak için daha önce spor geçmişim olması gerekir mi?</summary>
              <p>Hayır. Boks antrenmanları başlangıç seviyesine göre uyarlanabilir. Kondisyon, teknik ve refleksler zamanla gelişir.</p>
          </details>
          <details>
              <summary>Boks kilo vermeye yardımcı olur mu?</summary>
              <p>Evet. Boks yüksek tempolu bir spor olduğu için kalori yakımını artırır, kondisyonu geliştirir ve vücudun daha fit görünmesine yardımcı olur.</p>
          </details>
          <details>
              <summary>Boks antrenmanlarında herkes dövüşmek zorunda mı?</summary>
              <p>Hayır. Boks sadece ring dövüşünden ibaret değildir. Teknik, kondisyon, torba çalışması, gölge boksu ve savunma çalışmaları da yapılır.</p>
          </details>
          <details>
              <summary>Boksa kaç yaşında başlanabilir?</summary>
              <p>Boksa çocuk, genç ve yetişkin yaş gruplarında başlanabilir. Antrenman seviyesi kişinin yaşına ve fiziksel durumuna göre ayarlanır.</p>
          </details>
          <details>
              <summary>Boks özgüveni artırır mı?</summary>
              <p>Evet. Boks; disiplin, duruş, refleks ve kendini savunma bilinci kazandırdığı için özgüveni artırabilir.</p>
          </details>
          <details>
              <summary>Ücretlendirme politikası nasıl?</summary>
              <p>Ücretler seçilen eğitim yolu, haftalık antrenman sıklığı ve üyelik süresine göre değişir.</p>
          </details>
          <details>
              <summary>Ekipman desteği sağlıyor musunuz?</summary>
              <p>Salonumuzda temel ekipman desteği mevcuttur. Kişisel ekipman seçimi için koçlarımız yönlendirme yapar.</p>
          </details>
          <details>
              <summary>Atletik performans yeni başlayanlar için uygun mu?</summary>
              <p>Evet. Atletik performans hareketleri kişinin seviyesine göre kolaylaştırılabilir. Başlangıçta temel teknikler ve doğru form ön planda tutulur.</p>
          </details>
          <details>
              <summary>Atletik performans kilo vermek için etkili midir?</summary>
              <p>Evet. Atletik performans; kuvvet, kondisyon ve yüksek yoğunluklu egzersizleri birleştirdiği için yağ yakımına ve sıkılaşmaya yardımcı olur.</p>
          </details>
          <details>
              <summary>Atletik performans çok zor mu?</summary>
              <p>Atletik performans zorlayıcı olabilir ama herkes kendi seviyesine göre çalışır. Ağırlıklar, tekrar sayıları ve tempo kişiye göre ayarlanabilir.</p>
          </details>
          <details>
              <summary>Atletik performans kas yapar mı?</summary>
              <p>Evet. Düzenli atletik performans antrenmanları kuvveti artırır, kas gelişimini destekler ve genel atletik performansı yükseltir.</p>
          </details>
      </div>
  </section>

  <section class="impact-cta" aria-label="iletişim çağrısı" style="--impact-bg:url('${EXTERNAL_VISUALS.cta}');">
      <div class="impact-cta-inner">
          <p class="impact-tag">Hemen Ulaş</p>
          <h2>Antrenman Yolculuğunu Şimdi Başlat</h2>
          <p>Programını birlikte netleştirelim. İletişim için WhatsApp veya Instagram üzerinden yazabilirsin.</p>
          <div class="impact-actions">
              <a href="${WHATSAPP_LINK}" class="gold-btn" target="_blank" rel="noopener noreferrer">WhatsApp'tan Yaz</a>
              <a href="${INSTAGRAM_LINK}" class="ghost-btn" target="_blank" rel="noopener noreferrer">Instagram'da Mesaj</a>
          </div>
      </div>
  </section>

  <section id="gallery">
      <div class="section-head">
          <h2>Galeri</h2>
          <p class="section-sub">Salonun ritmini yansıtan tüm kareler: boks, atletik performans, disiplin ve ekip ruhu.</p>
          <div class="divider"></div>
      </div>
      <div class="gallery-grid">
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/alkar-logo.jpg">
                  <img src="/img/alkar-logo.jpg" alt="Alkar Boxing marka logosu" loading="lazy" decoding="async" width="1137" height="1383">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri1.jpg">
                  <img src="/img/galeri1.jpg" alt="Sporcu ve antrenör koordinasyon çalışması" loading="lazy" decoding="async" width="1200" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri2.jpg">
                  <img src="/img/galeri2.jpg" alt="Ring kenarında boks antrenmanı" loading="lazy" decoding="async" width="1200" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri3.jpg">
                  <img src="/img/galeri3.jpg" alt="Müsabaka öncesi ring hazırlığı" loading="lazy" decoding="async" width="1200" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri4.jpg">
                  <img src="/img/galeri4.jpg" alt="Antrenör eşliğinde taktik çalışması" loading="lazy" decoding="async" width="1200" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri5.jpg">
                  <img src="/img/galeri5.jpg" alt="Ringde sporcu motivasyon fotoğrafı" loading="lazy" decoding="async" width="1200" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri5.webp">
                  <img src="/img/galeri5.webp" alt="Atletik performans istasyonunda odaklı kondisyon anı" loading="lazy" decoding="async" width="1200" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
          <figure class="img-box">
              <button type="button" class="gallery-trigger" data-full="/img/galeri6.jpg">
                  <img src="/img/galeri6.jpg" alt="Alkar Boxing takımından bir an" loading="lazy" decoding="async" width="1198" height="1600">
                  <span class="gallery-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
              </button>
          </figure>
      </div>
  </section>

  <section id="contact">
      <div class="section-head">
          <h2>İletişim ve Harita</h2>
          <div class="divider"></div>
      </div>
      <div class="contact-container">
          <article class="contact-info">
              <h3>Bize Ulaş</h3>
              <ul>
                  <li><i class="fas fa-location-dot"></i> Çorlu, Tekirdağ</li>
                  <li><i class="fas fa-phone"></i> 0553 164 70 79</li>
                  <li><i class="fas fa-envelope"></i> info@alkarboxing.com</li>
                  <li><i class="fas fa-clock"></i> Hafta içi 10:00 - 22:00 / Cumartesi 10:00 - 18:00</li>
              </ul>
              <div class="impact-actions contact-actions">
                  <a href="${WHATSAPP_LINK}" class="gold-btn" target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <a href="${INSTAGRAM_LINK}" class="ghost-btn" target="_blank" rel="noopener noreferrer">Instagram</a>
              </div>
          </article>

          <div class="contact-map">
              <iframe title="Alkar Boxing konumu" src="about:blank" data-map-src="https://maps.google.com/maps?q=41.1526310,27.8051290&z=17&output=embed" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>
      </div>
  </section>
</main>

<div id="galleryLightbox" class="gallery-lightbox" aria-hidden="true" aria-modal="true" role="dialog" aria-label="Galeri görsel önizleme">
  <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Kapat">
      <i class="fas fa-xmark"></i>
  </button>
  <button type="button" class="lightbox-nav prev" id="lightboxPrev" aria-label="Önceki görsel">
      <i class="fas fa-chevron-left"></i>
  </button>
  <figure class="lightbox-figure">
      <img id="lightboxImage" src="" alt="Galeri görseli büyük önizleme" width="1200" height="800">
  </figure>
  <button type="button" class="lightbox-nav next" id="lightboxNext" aria-label="Sonraki görsel">
      <i class="fas fa-chevron-right"></i>
  </button>
</div>

<div id="adminLoginModal" class="admin-login-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Admin girişi">
  <div class="admin-login-card">
      <button type="button" id="adminLoginClose" class="admin-login-close" aria-label="Kapat">
          <i class="fas fa-xmark"></i>
      </button>
      <h3>Admin Girişi</h3>
      <p class="admin-login-sub">Yönetim paneline erişmek için giriş yap.</p>
      <form id="adminLoginForm" class="admin-login-form">
          <label for="adminUsername">Kullanıcı adı</label>
          <input id="adminUsername" name="username" type="text" autocomplete="username" required>

          <label for="adminPassword">Şifre</label>
          <input id="adminPassword" name="password" type="password" autocomplete="current-password" required>

          <button type="submit" class="gold-btn">Giriş Yap</button>
          <p id="adminLoginMessage" class="form-message" role="status" aria-live="polite"></p>
      </form>
  </div>
</div>

<div id="adminDashboardModal" class="admin-dashboard-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Admin paneli">
  <div class="admin-dashboard">
      <div class="admin-dashboard-head">
          <h3>Admin Paneli</h3>
          <div class="admin-dashboard-actions">
              <button type="button" id="adminLogout" class="ghost-btn">Çıkış Yap</button>
              <button type="button" id="adminDashboardClose" class="admin-dashboard-close" aria-label="Paneli kapat">
                  <i class="fas fa-xmark"></i>
              </button>
          </div>
      </div>

      <div class="admin-panel">
          <div class="admin-metrics">
              <article class="metric-card">
                  <p>Toplam Üye</p>
                  <h3 id="metricTotalMembers">0</h3>
              </article>
              <article class="metric-card">
                  <p>Aktif Üye</p>
                  <h3 id="metricActiveMembers">0</h3>
              </article>
              <article class="metric-card">
                  <p>Toplam Tahsilat</p>
                  <h3 id="metricTotalRevenue">0 TL</h3>
              </article>
          </div>

          <div class="admin-grid">
              <article class="admin-card">
                  <h3>Yeni Üye Kaydı</h3>
                  <form id="memberForm" class="member-form">
                      <div class="member-form-grid">
                          <div>
                              <label for="memberName">Ad Soyad</label>
                              <input id="memberName" name="name" type="text" required>
                          </div>
                          <div>
                              <label for="memberPhone">Telefon</label>
                              <input id="memberPhone" name="phone" type="tel" required>
                          </div>
                          <div>
                              <label for="memberStartDate">Başlangıç Tarihi</label>
                              <input id="memberStartDate" name="startDate" type="date" required>
                          </div>
                          <div>
                              <label for="memberEndDate">Bitiş Tarihi</label>
                              <input id="memberEndDate" name="endDate" type="date" required>
                          </div>
                          <div>
                              <label for="memberFee">Ücret (TL)</label>
                              <input id="memberFee" name="feeAmount" type="number" min="1" step="1" required>
                          </div>
                          <div>
                              <label for="paymentType">Ödeme Tipi</label>
                              <select id="paymentType" name="paymentType" required>
                                  <option value="monthly">Aylık</option>
                                  <option value="full">Peşin</option>
                              </select>
                          </div>
                          <div>
                              <label for="lastPaymentDate">Son Ödeme Tarihi</label>
                              <input id="lastPaymentDate" name="lastPaymentDate" type="date">
                          </div>
                      </div>
                      <button type="submit" class="gold-btn">Üye Ekle</button>
                      <p id="memberFormMessage" class="form-message" role="status" aria-live="polite"></p>
                  </form>

                  <div class="admin-divider"></div>
                  <h4 class="admin-subtitle">Kontenjan Ayarları</h4>
                  <form id="quotaForm" class="quota-form">
                      <div class="quota-form-grid">
                          <div class="quota-form-row">
                              <h5>Atletik Performans</h5>
                              <label for="quotaCrossfitTotal">Toplam Kontenjan</label>
                              <input id="quotaCrossfitTotal" name="quotaCrossfitTotal" type="number" min="1" step="1" required>
                              <label for="quotaCrossfitFilled">Dolu Sayısı</label>
                              <input id="quotaCrossfitFilled" name="quotaCrossfitFilled" type="number" min="0" step="1" required>
                          </div>
                          <div class="quota-form-row">
                              <h5>Boks Grubu</h5>
                              <label for="quotaBoxingTotal">Toplam Kontenjan</label>
                              <input id="quotaBoxingTotal" name="quotaBoxingTotal" type="number" min="1" step="1" required>
                              <label for="quotaBoxingFilled">Dolu Sayısı</label>
                              <input id="quotaBoxingFilled" name="quotaBoxingFilled" type="number" min="0" step="1" required>
                          </div>
                          <div class="quota-form-row">
                              <h5>Özel Ders</h5>
                              <label for="quotaPrivateTotal">Toplam Kontenjan</label>
                              <input id="quotaPrivateTotal" name="quotaPrivateTotal" type="number" min="1" step="1" required>
                              <label for="quotaPrivateFilled">Dolu Sayısı</label>
                              <input id="quotaPrivateFilled" name="quotaPrivateFilled" type="number" min="0" step="1" required>
                          </div>
                      </div>
                      <button type="submit" class="ghost-btn">Kontenjanı Kaydet</button>
                      <p id="quotaFormMessage" class="form-message" role="status" aria-live="polite"></p>
                  </form>
              </article>

              <article class="admin-card">
                  <div class="member-list-head">
                      <h3>Üye Listesi</h3>
                      <p id="memberListSummary">Henüz üye yok.</p>
                  </div>
                  <div class="member-filter-bar" role="group" aria-label="Üye filtreleri">
                      <button type="button" class="member-filter-btn active" data-member-filter="all">Tüm Üyeler</button>
                      <button type="button" class="member-filter-btn" data-member-filter="expired">Ödemesi Bitenler</button>
                      <button type="button" class="member-filter-btn" data-member-filter="expiring-soon">3 Gün Kalanlar</button>
                  </div>
                  <div class="member-table-wrap">
                      <table class="member-table">
                          <thead>
                              <tr>
                                  <th>Ad Soyad</th>
                                  <th>Telefon</th>
                                  <th>Başlangıç</th>
                                  <th>Bitiş</th>
                                  <th>Ödeme</th>
                                  <th>Durum</th>
                                  <th>Tahsilat</th>
                                  <th>İşlem</th>
                              </tr>
                          </thead>
                          <tbody id="memberTableBody"></tbody>
                      </table>
                  </div>
              </article>
          </div>
      </div>
  </div>
</div>

<div class="social-float-stack" aria-label="Sosyal medya kısayolları">
  <a href="${INSTAGRAM_LINK}" class="instagram-float" target="_blank" rel="noopener noreferrer" aria-label="Instagram ile iletişim">
      <i class="fab fa-instagram"></i>
  </a>
  <a href="${WHATSAPP_LINK}" class="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ile iletişim">
      <i class="fab fa-whatsapp"></i>
  </a>
</div>

<button id="backToTop" title="Yukarı çık" aria-label="Yukarı çık">
  <i class="fas fa-chevron-up"></i>
</button>

<footer>
  <div class="footer-grid">
      <div>
          <h2>ALKAR <span>BOXING</span></h2>
          <p>Çorlu'da boks ve atletik performans için aile salonu disiplini: Dövüşmek isteyen gelsin.</p>
      </div>
      <div>
          <h3>Hızlı Menü</h3>
          <a href="#hero">Ana Sayfa</a>
          <a href="#about">Hakkımızda</a>
          <a href="#programs">Programlar</a>
          <a href="#pathways">Eğitim Yolları</a>
          <a href="#faq">SSS</a>
          <a href="#contact">İletişim</a>
      </div>
      <div>
          <h3>Sosyal Medya</h3>
          <a href="${INSTAGRAM_LINK}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <i class="fab fa-instagram"></i> alkarboksperformans
          </a>
          <a href="${WHATSAPP_LINK}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <i class="fab fa-whatsapp"></i> 0553 164 70 79
          </a>
      </div>
  </div>
  <p class="copyright">© <span id="currentYear">2026</span> Alkar Boxing. Tüm hakları saklıdır.</p>
</footer>
`;

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchemaJson) }}
      />
      <div dangerouslySetInnerHTML={{ __html: pageHtml }} />
      <HomeClientBehavior />
    </>
  );
}
