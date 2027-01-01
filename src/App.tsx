import React, {useEffect, useRef, useState} from 'react';
import {
  calculatePricing,
  formatEur,
  TRANSLATIONS,
  type Lang,
  type Reservation,
  type ZipperColor,
} from './translations.ts';

const UNIT_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20];

export default function App() {
  const [lang, setLang] = useState<Lang>('EN');
  const [zipperOpen, setZipperOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [units, setUnits] = useState(1);
  const [color, setColor] = useState<ZipperColor>('BLACK');
  const [city, setCity] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<Reservation | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const t = TRANSLATIONS[lang];
  const {total, savings} = calculatePricing(units);
  const doubleMeters = units * 10;
  const painterMeters = units * 20;
  const colorLabel = (c: ZipperColor = 'BLACK') => (c === 'RED' ? t.color_red : t.color_black);

  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
    document.title = t.page_title;
  }, [lang, t.page_title]);

  // Subtle contained dust particles canvas inside hero (respects prefers-reduced-motion)
  useEffect(() => {
    const heroEl = heroRef.current;
    const canvas = canvasRef.current;
    if (!heroEl || !canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let particles: Array<{x: number; y: number; r: number; vx: number; vy: number; alpha: number}> = [];

    const resize = () => {
      const rect = heroEl.getBoundingClientRect();
      width = canvas.width = Math.max(1, Math.floor(rect.width));
      height = canvas.height = Math.max(1, Math.floor(rect.height));
      const count = Math.min(48, Math.max(18, Math.floor((width * height) / 28000)));
      particles = Array.from({length: count}, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.06 - Math.random() * 0.24,
        alpha: 0.16 + Math.random() * 0.34,
      }));
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -6) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(236, 224, 202, ${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleHeroPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const heroEl = heroRef.current;
    if (!heroEl) return;
    const rect = heroEl.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    heroEl.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
    heroEl.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
  };

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    img.style.display = 'none';
    if (img.parentElement) {
      img.parentElement.style.background = 'linear-gradient(135deg, #20242a 0%, #343a42 100%)';
    }
  };

  const handleSelectPack = (selectedUnits: number) => {
    setUnits(selectedUnits);
    setTicket(null);
    const el = document.getElementById('waitlist');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
    setTimeout(() => {
      nameInputRef.current?.focus({preventScroll: true});
    }, 450);
  };

  const formatUnitOption = (n: number): string => {
    const priceStr = formatEur(calculatePricing(n).total);
    if (lang === 'ES') {
      if (n === 1) return `1 unidad (Estándar) — ${priceStr}`;
      if (n === 2) return `Pack 2 unidades (Cocina + salón) — ${priceStr}`;
      if (n === 3) return `Pack 3 unidades (Reforma completa) — ${priceStr}`;
      return `${n} unidades — ${priceStr}`;
    }
    if (n === 1) return `1 unit (Standard) — ${priceStr}`;
    if (n === 2) return `2-unit pack (Kitchen + Living Room) — ${priceStr}`;
    if (n === 3) return `3-unit pack (Full Renovation) — ${priceStr}`;
    return `${n} units — ${priceStr}`;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      units,
      color,
      city: city.trim(),
      lang,
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (payload.name.length < 2) {
      setFormError(t.err_name);
      return;
    }
    if (!emailRegex.test(payload.email)) {
      setFormError(t.err_email);
      return;
    }
    if (payload.phone.replace(/\D/g, '').length < 7) {
      setFormError(t.err_phone);
      return;
    }
    if (payload.city.length < 2) {
      setFormError(t.err_city);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      let data: {ok?: boolean; error?: string; reservation?: Reservation} = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }
      if (!response.ok || !data.ok || !data.reservation) {
        setFormError(data.error || t.err_server);
        return;
      }
      setTicket(data.reservation);
    } catch {
      setFormError(t.err_server);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetTicket = () => {
    setTicket(null);
    setName('');
    setEmail('');
    setPhone('');
    setUnits(1);
    setColor('BLACK');
    setCity('');
    setFormError('');
  };

  const ticketTotal = ticket
    ? typeof ticket.estimatedTotal === 'number'
      ? ticket.estimatedTotal
      : calculatePricing(ticket.units).total
    : 0;

  return (
    <>
      <a className="skip-link" href="#main">
        {lang === 'ES' ? 'Saltar al contenido' : 'Skip to content'}
      </a>

      {/* Top Bar: strict 3 zones */}
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top">
            Cortina Antipolvo
          </a>

          <nav className="main-nav" aria-label="Primary navigation">
            <a href="#before-after">{t.nav_compare}</a>
            <a href="#zipper-demo">{t.nav_zipper}</a>
            <a href="#specs">{t.nav_specs}</a>
            <a href="#pricing">{t.nav_pricing}</a>
          </nav>

          <div className="header-actions">
            <div className="lang-switch" role="group" aria-label="Language selector">
              <button
                type="button"
                className="lang-btn"
                aria-pressed={lang === 'EN'}
                onClick={() => setLang('EN')}
              >
                EN
              </button>
              <button
                type="button"
                className="lang-btn"
                aria-pressed={lang === 'ES'}
                onClick={() => setLang('ES')}
              >
                ES
              </button>
            </div>
            <a href="#waitlist" className="btn btn-header">
              {t.nav_cta}
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        {/* 1. Hero Section with Spotlight & Contained Dust Particles */}
        <section
          id="top"
          ref={heroRef}
          className="hero"
          aria-label="Product overview"
          onPointerMove={handleHeroPointerMove}
        >
          <div className="hero-spotlight" aria-hidden="true" />
          <canvas ref={canvasRef} className="dust-canvas" aria-hidden="true" />

          <div className="ca-container hero-grid">
            <div>
              <p className="kicker">{t.hero_kicker}</p>
              <h1 className="hero-title">{t.hero_title}</h1>
              <p className="hero-lead">{t.hero_lead}</p>
              <div className="hero-ctas">
                <a href="#waitlist" className="btn btn-accent">
                  {t.hero_cta_primary}
                </a>
                <a href="#specs" className="btn btn-outline-dark">
                  {t.hero_cta_secondary}
                </a>
              </div>
              <div className="hero-specs">
                <div>
                  <div className="hero-spec-value">1.2 m × 2.2 m</div>
                  <div className="hero-spec-label">{t.hero_stat_1}</div>
                </div>
                <div>
                  <div className="hero-spec-value">20 m</div>
                  <div className="hero-spec-label">{t.hero_stat_2}</div>
                </div>
                <div>
                  <div className="hero-spec-value">10 m</div>
                  <div className="hero-spec-label">{t.hero_stat_3}</div>
                </div>
              </div>
            </div>

            <figure className="hero-media-frame">
              <img
                src="/images/hero-door.jpg"
                alt={t.alt_hero}
                referrerPolicy="no-referrer"
                loading="eager"
                onError={handleImageError}
              />
              <figcaption className="hero-media-caption">
                <span>{t.hero_caption_left}</span>
                <span className="ca-mono">220 × 120 cm</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Problem -> Solution + Full Comparison */}
        <section id="before-after" className="ca-section">
          <div className="ca-container">
            <div className="section-header">
              <p className="kicker kicker-light">{t.ba_kicker}</p>
              <h2 className="section-title">{t.ba_title}</h2>
              <p className="section-lead">{t.ba_lead}</p>
            </div>

            <div className="compare-grid">
              <div className="compare-card">
                <div className="ba-full-wrap">
                  <img
                    src="/images/before-after.png"
                    alt={t.alt_before_after}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                </div>
                <p className="compare-note">{t.ba_note}</p>
              </div>

              <div className="proof-column">
                <figure className="proof-photo">
                  <img
                    src="/images/sanding-dust.jpg"
                    alt={t.alt_sanding}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                  <figcaption className="proof-photo-caption">{t.ba_sanding_caption}</figcaption>
                </figure>

                <div className="narrative-pair">
                  <div className="narrative-item">
                    <h3>{t.prob_title}</h3>
                    <p>{t.prob_desc}</p>
                  </div>
                  <div className="narrative-item">
                    <h3>{t.sol_title}</h3>
                    <p>{t.sol_desc}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Zipper Detail & Interactive Closed / Open View */}
        <section id="zipper-demo" className="ca-section section-dark">
          <div className="ca-container">
            <div className="section-header">
              <p className="kicker">{t.zip_kicker}</p>
              <h2 className="section-title">{t.zip_title}</h2>
              <p className="section-lead">{t.zip_lead}</p>
            </div>

            <div className="zipper-layout">
              <div className="zipper-visual-card">
                <div className="zipper-toggle-bar" role="group" aria-label={t.zip_kicker}>
                  <button
                    type="button"
                    className="zipper-toggle-btn"
                    aria-pressed={!zipperOpen}
                    onClick={() => setZipperOpen(false)}
                  >
                    {t.zip_mode_closed}
                  </button>
                  <button
                    type="button"
                    className="zipper-toggle-btn"
                    aria-pressed={zipperOpen}
                    onClick={() => setZipperOpen(true)}
                  >
                    {t.zip_mode_open}
                  </button>
                </div>

                <figure className="zipper-frame">
                  <img
                    src="/images/sealed-door.jpg"
                    alt={t.alt_sealed}
                    style={{opacity: zipperOpen ? 0 : 1}}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                  <img
                    src="/images/worker-entering.jpg"
                    alt={t.alt_worker_entering}
                    style={{opacity: zipperOpen ? 1 : 0}}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                  <figcaption className="zipper-frame-caption">
                    {zipperOpen ? t.zip_caption_open : t.zip_caption_closed}
                  </figcaption>
                </figure>
              </div>

              <div className="zipper-info-stack">
                <figure className="macro-frame">
                  <img
                    src="/images/zipper-macro.jpg"
                    alt={t.alt_zipper_macro}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                </figure>

                <div className="zipper-features">
                  <div className="zipper-feature">
                    <h3>{t.zip_feat_1_t}</h3>
                    <p>{t.zip_feat_1_d}</p>
                  </div>
                  <div className="zipper-feature">
                    <h3>{t.zip_feat_2_t}</h3>
                    <p>{t.zip_feat_2_d}</p>
                  </div>
                  <div className="zipper-feature">
                    <h3>{t.zip_feat_3_t}</h3>
                    <p>{t.zip_feat_3_d}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Installation Sequence & Spaces */}
        <section id="spaces" className="ca-section section-surface">
          <div className="ca-container">
            <div className="section-header">
              <p className="kicker kicker-light">{t.inst_kicker}</p>
              <h2 className="section-title">{t.inst_title}</h2>
              <p className="section-lead">{t.inst_lead}</p>
            </div>

            <div className="steps-grid">
              <article className="step-item">
                <div className="step-image">
                  <img
                    src="/images/taping-install.jpg"
                    alt={t.alt_taping}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                </div>
                <div className="step-content">
                  <div className="step-num">01</div>
                  <h3>{t.step_1_t}</h3>
                  <p>{t.step_1_d}</p>
                </div>
              </article>

              <article className="step-item">
                <div className="step-image">
                  <img
                    src="/images/tape-detail.jpg"
                    alt={t.alt_tape_detail}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                </div>
                <div className="step-content">
                  <div className="step-num">02</div>
                  <h3>{t.step_2_t}</h3>
                  <p>{t.step_2_d}</p>
                </div>
              </article>

              <article className="step-item">
                <div className="step-image">
                  <img
                    src="/images/sealed-door.jpg"
                    alt={t.alt_sealed}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={handleImageError}
                  />
                </div>
                <div className="step-content">
                  <div className="step-num">03</div>
                  <h3>{t.step_3_t}</h3>
                  <p>{t.step_3_d}</p>
                </div>
              </article>
            </div>

            <div className="spaces-banner">
              <div className="spaces-media">
                <img
                  src="/images/spaces-collage.jpg"
                  alt={t.alt_spaces}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={handleImageError}
                />
              </div>

              <div>
                <p className="kicker kicker-light">{t.spaces_kicker}</p>
                <h2 className="section-title">{t.spaces_title}</h2>
                <p className="section-lead">{t.spaces_lead}</p>
                <ul className="spaces-list">
                  <li>
                    <strong>{t.sc_1_t}</strong>
                    <span>{t.sc_1_d}</span>
                  </li>
                  <li>
                    <strong>{t.sc_2_t}</strong>
                    <span>{t.sc_2_d}</span>
                  </li>
                  <li>
                    <strong>{t.sc_3_t}</strong>
                    <span>{t.sc_3_d}</span>
                  </li>
                  <li>
                    <strong>{t.sc_4_t}</strong>
                    <span>{t.sc_4_d}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Technical Specifications & Package Contents */}
        <section id="specs" className="ca-section">
          <div className="ca-container">
            <div className="section-header">
              <p className="kicker kicker-light">{t.specs_kicker}</p>
              <h2 className="section-title">{t.specs_title}</h2>
              <p className="section-lead">{t.specs_lead}</p>
            </div>

            <div className="specs-grid">
              <div>
                <div className="spec-table-wrap">
                  <table className="spec-table">
                    <tbody>
                      <tr>
                        <th scope="row">{t.sp_name_k}</th>
                        <td>{t.sp_name_v}</td>
                      </tr>
                      <tr>
                        <th scope="row">{t.sp_mat_k}</th>
                        <td>{t.sp_mat_v}</td>
                      </tr>
                      <tr>
                        <th scope="row">{t.sp_func_k}</th>
                        <td>{t.sp_func_v}</td>
                      </tr>
                      <tr>
                        <th scope="row">{t.sp_zip_k}</th>
                        <td>{t.sp_zip_v}</td>
                      </tr>
                      <tr>
                        <th scope="row">{t.sp_inst_k}</th>
                        <td>{t.sp_inst_v}</td>
                      </tr>
                      <tr>
                        <th scope="row">{t.sp_use_k}</th>
                        <td>{t.sp_use_v}</td>
                      </tr>
                      <tr>
                        <th scope="row">{t.sp_color_k}</th>
                        <td>{t.sp_color_v}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="dimensions-panel">
                  <table className="dim-table">
                    <thead>
                      <tr>
                        <th>{t.dim_col_item}</th>
                        <th>{t.dim_col_metric}</th>
                        <th>{t.dim_col_imperial}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{t.dim_r1_item}</td>
                        <td className="ca-mono">1.2 m × 2.2 m (120 × 220 cm)</td>
                        <td className="ca-mono">47.24&quot; W × 86.61&quot; L (4 ft × 7.2 ft)</td>
                      </tr>
                      <tr>
                        <td>{t.dim_r2_item}</td>
                        <td className="ca-mono">{t.dim_r2_m}</td>
                        <td className="ca-mono">65.62 ft</td>
                      </tr>
                      <tr>
                        <td>{t.dim_r3_item}</td>
                        <td className="ca-mono">{t.dim_r3_m}</td>
                        <td className="ca-mono">32.81 ft</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <aside id="package" className="package-card">
                <h3>{t.pkg_title}</h3>
                <p className="package-sub">{t.pkg_sub}</p>

                <div className="kit-preview-wrap">
                  <div className="kit-preview-frame">
                    <img
                      src={color === 'RED' ? '/images/kit-red.png' : '/images/kit-black.png'}
                      alt={color === 'RED' ? t.alt_kit_red : t.alt_kit_black}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={handleImageError}
                    />
                  </div>
                  <div className="color-switch" role="group" aria-label={t.color_label}>
                    <button
                      type="button"
                      className="color-btn"
                      aria-pressed={color === 'BLACK'}
                      onClick={() => setColor('BLACK')}
                    >
                      <span className="swatch swatch-black" aria-hidden="true" />
                      {t.color_black}
                    </button>
                    <button
                      type="button"
                      className="color-btn"
                      aria-pressed={color === 'RED'}
                      onClick={() => setColor('RED')}
                    >
                      <span className="swatch swatch-red" aria-hidden="true" />
                      {t.color_red}
                    </button>
                  </div>
                </div>

                <ul className="package-list">
                  <li className="package-item">
                    <span className="package-qty">1 ×</span>
                    <div>
                      <strong>{t.pkg_i1_t}</strong>
                      <span>{t.pkg_i1_d}</span>
                    </div>
                  </li>
                  <li className="package-item">
                    <span className="package-qty">1 ×</span>
                    <div>
                      <strong>{t.pkg_i2_t}</strong>
                      <span>{t.pkg_i2_d}</span>
                    </div>
                  </li>
                  <li className="package-item">
                    <span className="package-qty">1 ×</span>
                    <div>
                      <strong>{t.pkg_i3_t}</strong>
                      <span>{t.pkg_i3_d}</span>
                    </div>
                  </li>
                </ul>

                <div className="legal-notes">
                  <span>{t.legal_1}</span>
                  <span>{t.legal_2}</span>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* 6. Retail Pricing Tiers */}
        <section id="pricing" className="ca-section section-surface">
          <div className="ca-container">
            <div className="section-header">
              <p className="kicker kicker-light">{t.pr_kicker}</p>
              <h2 className="section-title">{t.pr_title}</h2>
              <p className="section-lead">{t.pr_lead}</p>
            </div>

            <div className="pricing-grid">
              <article className="price-card">
                <div className="price-card-header">
                  <span className="price-tier-kicker">{t.pr_t1_kicker}</span>
                  <h3>{t.pr_t1_name}</h3>
                </div>
                <div>
                  <div className="price-amount">19,99 €</div>
                  <div className="price-meta">{t.pr_t1_meta}</div>
                </div>
                <ul className="price-list">
                  <li>
                    <span>{t.pr_inc_door}</span>
                    <span className="ca-mono">1 ×</span>
                  </li>
                  <li>
                    <span>{t.pr_inc_double}</span>
                    <span className="ca-mono">1 (10 m)</span>
                  </li>
                  <li>
                    <span>{t.pr_inc_painter}</span>
                    <span className="ca-mono">1 (20 m)</span>
                  </li>
                </ul>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => handleSelectPack(1)}
                >
                  {t.pr_t1_cta}
                </button>
              </article>

              <article className="price-card">
                <div className="price-card-header">
                  <span className="price-tier-kicker">{t.pr_t2_kicker}</span>
                  <h3>{t.pr_t2_name}</h3>
                </div>
                <div>
                  <div className="price-amount">33,99 €</div>
                  <div className="price-meta">{t.pr_t2_meta}</div>
                </div>
                <ul className="price-list">
                  <li>
                    <span>{t.pr_inc_door}</span>
                    <span className="ca-mono">2 ×</span>
                  </li>
                  <li>
                    <span>{t.pr_inc_double}</span>
                    <span className="ca-mono">2 (20 m)</span>
                  </li>
                  <li>
                    <span>{t.pr_inc_painter}</span>
                    <span className="ca-mono">2 (40 m)</span>
                  </li>
                </ul>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => handleSelectPack(2)}
                >
                  {t.pr_t2_cta}
                </button>
              </article>

              <article className="price-card price-card-featured">
                <div className="price-card-header">
                  <span className="price-tier-kicker">{t.pr_t3_kicker}</span>
                  <h3>{t.pr_t3_name}</h3>
                </div>
                <div>
                  <div className="price-amount">44,99 €</div>
                  <div className="price-meta">{t.pr_t3_meta}</div>
                </div>
                <ul className="price-list">
                  <li>
                    <span>{t.pr_inc_door}</span>
                    <span className="ca-mono">3 ×</span>
                  </li>
                  <li>
                    <span>{t.pr_inc_double}</span>
                    <span className="ca-mono">3 (30 m)</span>
                  </li>
                  <li>
                    <span>{t.pr_inc_painter}</span>
                    <span className="ca-mono">3 (60 m)</span>
                  </li>
                </ul>
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => handleSelectPack(3)}
                >
                  {t.pr_t3_cta}
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* 7. Waitlist Reservation Form & Instant Ticket */}
        <section id="waitlist" className="ca-section section-dark">
          <div className="ca-container waitlist-grid">
            <div>
              <p className="kicker">{t.wl_kicker}</p>
              <h2 className="section-title">{t.wl_title}</h2>
              <p className="section-lead">{t.wl_lead}</p>

              <div className="bundle-summary" aria-live="polite">
                <p className="bundle-summary-title">{t.wl_summary_title}</p>
                <div className="bundle-row">
                  <span>{t.color_label}</span>
                  <span>{colorLabel(color)}</span>
                </div>
                <div className="bundle-row">
                  <span>{t.wl_sum_doors}</span>
                  <span className="ca-mono">{units}</span>
                </div>
                <div className="bundle-row">
                  <span>{t.wl_sum_double}</span>
                  <span className="ca-mono">
                    {units} ({doubleMeters} m)
                  </span>
                </div>
                <div className="bundle-row">
                  <span>{t.wl_sum_painter}</span>
                  <span className="ca-mono">
                    {units} ({painterMeters} m)
                  </span>
                </div>
                <div className="bundle-row">
                  <span>{t.wl_sum_total}</span>
                  <span className="ca-mono">
                    {savings > 0
                      ? `${formatEur(total)} (${t.wl_save} ${formatEur(savings)})`
                      : formatEur(total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-card">
              {!ticket ? (
                <div>
                  <h3>{t.form_heading}</h3>
                  <p className="form-card-sub">{t.form_sub}</p>

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="form-grid">
                      <div className="field-full">
                        <label htmlFor="wlName">{t.f_name}</label>
                        <input
                          ref={nameInputRef}
                          id="wlName"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          placeholder={t.ph_name}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>

                      <div>
                        <label htmlFor="wlEmail">{t.f_email}</label>
                        <input
                          id="wlEmail"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder={t.ph_email}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>

                      <div>
                        <label htmlFor="wlPhone">{t.f_phone}</label>
                        <input
                          id="wlPhone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          placeholder={t.ph_phone}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>

                      <div>
                        <label htmlFor="wlUnits">{t.f_units}</label>
                        <select
                          id="wlUnits"
                          name="units"
                          value={units}
                          onChange={(e) => setUnits(Number(e.target.value) || 1)}
                          required
                        >
                          {UNIT_OPTIONS.map((n) => (
                            <option key={n} value={n}>
                              {formatUnitOption(n)}
                            </option>
                          ))}
                        </select>
                        <div className="unit-hint">
                          {lang === 'ES'
                            ? `Incluye ${units} × 10 m doble cara (${doubleMeters} m) + ${units} × 20 m pintor (${painterMeters} m)`
                            : `Includes ${units} × 10 m double-sided (${doubleMeters} m) + ${units} × 20 m painter's tape (${painterMeters} m)`}
                        </div>
                      </div>

                      <div className="field-full">
                        <label>{t.color_label}</label>
                        <div className="color-switch" role="group" aria-label={t.color_label}>
                          <button
                            type="button"
                            className="color-btn"
                            aria-pressed={color === 'BLACK'}
                            onClick={() => setColor('BLACK')}
                          >
                            <span className="swatch swatch-black" aria-hidden="true" />
                            {t.color_black}
                          </button>
                          <button
                            type="button"
                            className="color-btn"
                            aria-pressed={color === 'RED'}
                            onClick={() => setColor('RED')}
                          >
                            <span className="swatch swatch-red" aria-hidden="true" />
                            {t.color_red}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="wlCity">{t.f_city}</label>
                        <input
                          id="wlCity"
                          name="city"
                          type="text"
                          autoComplete="address-level2"
                          required
                          placeholder={t.ph_city}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                        />
                      </div>
                    </div>

                    {formError && (
                      <div className="form-error" role="alert">
                        {formError}
                      </div>
                    )}

                    <button type="submit" className="btn btn-dark form-submit" disabled={submitting}>
                      {submitting ? t.f_submitting : t.f_submit}
                    </button>
                    <p className="form-footnote">{t.f_note}</p>
                  </form>
                </div>
              ) : (
                <div aria-live="polite">
                  <div className="ticket">
                    <div className="ticket-top">
                      <div>
                        <div className="ticket-top-label">{t.tk_ref_label}</div>
                        <div className="ticket-id">{ticket.id}</div>
                      </div>
                      <div className="ticket-lang">{(ticket.lang || lang).toUpperCase()}</div>
                    </div>
                    <div className="ticket-body">
                      <div className="ticket-status">{t.tk_confirmed}</div>
                      <div className="ticket-grid">
                        <div>
                          <div className="ticket-field-label">{t.f_name}</div>
                          <div className="ticket-field-value">{ticket.name}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.f_city}</div>
                          <div className="ticket-field-value">{ticket.city}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.f_email}</div>
                          <div className="ticket-field-value ca-mono">{ticket.email}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.f_phone}</div>
                          <div className="ticket-field-value ca-mono">{ticket.phone}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.f_units}</div>
                          <div className="ticket-field-value ca-mono">{ticket.units}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.color_label}</div>
                          <div className="ticket-field-value">{colorLabel(ticket.color)}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.tk_rolls_label}</div>
                          <div className="ticket-field-value ca-mono">
                            {lang === 'ES'
                              ? `${ticket.units}×10 m doble cara + ${ticket.units}×20 m pintor`
                              : `${ticket.units}×10 m double-sided + ${ticket.units}×20 m painter's`}
                          </div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.wl_sum_total}</div>
                          <div className="ticket-field-value ca-mono">{formatEur(ticketTotal)}</div>
                        </div>
                        <div>
                          <div className="ticket-field-label">{t.tk_date_label}</div>
                          <div className="ticket-field-value ca-mono">
                            {new Intl.DateTimeFormat(lang === 'ES' ? 'es-ES' : 'en-US', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            }).format(new Date(ticket.createdAt || Date.now()))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ticket-actions">
                    <button type="button" className="btn btn-dark" onClick={() => window.print()}>
                      {t.tk_print}
                    </button>
                    <button type="button" className="btn btn-outline-light" onClick={handleResetTicket}>
                      {t.tk_new}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="ca-container">
          <div className="footer-inner">
            <div className="footer-brand-wrap">
              <img
                src="/images/logo.jpg"
                alt={t.alt_logo}
                className="footer-logo"
                referrerPolicy="no-referrer"
                onError={handleImageError}
              />
              <span className="footer-brand">Cortina Antipolvo</span>
            </div>
            <div className="footer-links">
              <a href="#before-after">{t.nav_compare}</a>
              <a href="#zipper-demo">{t.nav_zipper}</a>
              <a href="#spaces">{t.nav_install}</a>
              <a href="#specs">{t.nav_specs}</a>
              <a href="#pricing">{t.nav_pricing}</a>
              <a href="#waitlist">{t.nav_cta}</a>
              <a href="/admin">Admin</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>{t.footer_copy}</span>
            <span>{t.footer_notice}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
