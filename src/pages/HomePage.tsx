import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  Factory,
  FileText,
  Hotel,
  Instagram,
  Languages,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Ship,
  ShoppingCart,
  Sofa,
  Truck,
  Utensils,
} from 'lucide-react';
import { ChinaFlag, IndiaFlag } from '../components/Flags';
import { HeroGlobe } from '../scenes/HeroGlobe';
import { ShippingSimulation } from '../scenes/ShippingSimulation';
import { BusinessLicenceCard } from '../components/BusinessLicenceCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { QuoteForm } from '../components/QuoteForm';
import { SERVICE_STAGES, ServiceStage } from '../data/services';
import { MANUFACTURING_HUBS, MARQUEE_ROUTES, ManufacturingHub } from '../data/hubs';
import { RECENTLY_DELIVERED, DeliveredShipment } from '../data/shipments';
import { BLOG_ARTICLES, BlogArticle } from '../data/blog';
import { TRIP_CITIES, TRIP_INCLUSIONS, TripInclusion } from '../data/trips';
import {
  IMPORTNOW_INSTAGRAM,
  IMPORTNOW_PHONE_DISPLAY,
  IMPORTNOW_WHATSAPP_NUMBER,
} from '../utils/whatsapp';

function renderServiceIcon(icon: ServiceStage['icon']) {
  const cls = 'w-5 h-5';
  switch (icon) {
    case 'search':
      return <Search className={cls} />;
    case 'factory':
      return <Factory className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'ship':
      return <Ship className={cls} />;
    case 'file':
      return <FileText className={cls} />;
    case 'truck':
      return <Truck className={cls} />;
  }
}

function renderHubWatermark(type: ManufacturingHub['watermark']) {
  const cls = 'w-24 h-24 text-[#E4E4E7]/80 pointer-events-none select-none';
  switch (type) {
    case 'sofa':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" className={cls} aria-hidden="true">
          <rect x="12" y="20" width="40" height="22" rx="4" />
          <path d="M8 32v14h48V32" />
          <path d="M16 46v6M48 46v6" />
        </svg>
      );
    case 'device':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" className={cls} aria-hidden="true">
          <rect x="18" y="8" width="28" height="48" rx="5" />
          <line x1="29" y1="48" x2="35" y2="48" strokeLinecap="round" />
        </svg>
      );
    case 'bike':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" className={cls} aria-hidden="true">
          <circle cx="17" cy="44" r="10" />
          <circle cx="47" cy="44" r="10" />
          <path d="M17 44l12-20h12l6 20M29 24l-4-8h8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'bulb':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" className={cls} aria-hidden="true">
          <path d="M22 36a14 14 0 1 1 20 0c-3 3-4 6-4 10H26c0-4-1-7-4-10z" />
          <line x1="26" y1="52" x2="38" y2="52" strokeLinecap="round" />
          <line x1="28" y1="57" x2="36" y2="57" strokeLinecap="round" />
        </svg>
      );
    case 'cart':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" className={cls} aria-hidden="true">
          <path d="M10 14h8l6 26h26l4-18H20" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26" cy="50" r="4" />
          <circle cx="46" cy="50" r="4" />
        </svg>
      );
    case 'cog':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" className={cls} aria-hidden="true">
          <circle cx="32" cy="32" r="10" />
          <path d="M32 10v6M32 48v6M10 32h6M48 32h6M16.5 16.5l4.2 4.2M43.3 43.3l4.2 4.2M47.5 16.5l-4.2 4.2M20.7 43.3l-4.2 4.2" strokeLinecap="round" />
        </svg>
      );
  }
}

function renderTripIcon(icon: TripInclusion['icon']) {
  const cls = 'w-4 h-4 text-[#E02424] shrink-0 mt-0.5';
  switch (icon) {
    case 'visa':
      return <FileText className={cls} />;
    case 'hotel':
      return <Hotel className={cls} />;
    case 'food':
      return <Utensils className={cls} />;
    case 'translate':
      return <Languages className={cls} />;
    case 'factory':
      return <Factory className={cls} />;
    case 'sightseeing':
      return <MapPin className={cls} />;
  }
}

function renderDeliveredIcon(icon: DeliveredShipment['icon']) {
  const cls = 'w-14 h-14 text-white/25';
  switch (icon) {
    case 'sofa':
      return <Sofa className={cls} strokeWidth={1.6} />;
    case 'cart':
      return <ShoppingCart className={cls} strokeWidth={1.6} />;
    case 'building':
      return <Building2 className={cls} strokeWidth={1.6} />;
    case 'desk':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.2" className={cls} aria-hidden="true">
          <rect x="10" y="18" width="44" height="10" rx="2" />
          <path d="M18 28v22M46 28v22M12 50h12M40 50h12" strokeLinecap="round" />
        </svg>
      );
  }
}

export function renderBlogCoverIcon(icon: BlogArticle['coverIcon']) {
  const cls = 'w-16 h-16 text-white/90 shrink-0';
  switch (icon) {
    case 'route':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.2" className={cls} aria-hidden="true">
          <circle cx="16" cy="48" r="6" />
          <circle cx="48" cy="16" r="6" />
          <path d="M22 48h12a8 8 0 0 0 0-16H30a8 8 0 0 1 0-16h12" strokeDasharray="5 5" strokeLinecap="round" />
        </svg>
      );
    case 'store':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.2" className={cls} aria-hidden="true">
          <path d="M12 24l5-12h30l5 12" strokeLinejoin="round" />
          <path d="M12 24a6 6 0 0 0 10 4 6 6 0 0 0 10 0 6 6 0 0 0 10 0 6 6 0 0 0 10-4" />
          <path d="M16 30v22h32V30" strokeLinejoin="round" />
          <rect x="27" y="38" width="10" height="14" />
        </svg>
      );
    case 'sofa':
      return <Sofa className={cls} strokeWidth={2.2} />;
    case 'scooter':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.2" className={cls} aria-hidden="true">
          <circle cx="18" cy="46" r="7" />
          <circle cx="46" cy="46" r="7" />
          <path d="M18 46h18l8-22h6M26 32h14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'plane':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" className={cls} aria-hidden="true">
          <path d="M10 38l44-22-14 40-8-14-14-4z" strokeLinejoin="round" />
        </svg>
      );
  }
}

export const HomePage: React.FC = () => {
  const featuredArticles = BLOG_ARTICLES.slice(0, 3);

  return (
    <main className="overflow-x-clip">
      {/* ===================================================================
          1. HERO SECTION + INTERACTIVE 3D GLOBE + STATS + ROUTE MARQUEE
      =================================================================== */}
      <section className="relative bg-white pt-8 sm:pt-12 pb-8">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 z-10">
              {/* Trust Pill Badge with crisp SVG flags */}
              <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#E4E4E7] px-4 py-2 text-[13px] font-medium text-[#3F3F46] shadow-[0_4px_14px_rgba(0,0,0,0.04)] mb-7">
                <ChinaFlag className="w-[18px] h-3" />
                <span className="text-[#E02424] font-bold" aria-hidden="true">→</span>
                <IndiaFlag className="w-[18px] h-3" />
                <span>Trusted by 500+ Indian businesses</span>
              </div>

              <h1 className="text-[38px] sm:text-[58px] lg:text-[64px] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#111113] [text-wrap:balance]">
                Import directly from China.{' '}
                <span className="text-[#E02424] block sm:inline">Without the guesswork.</span>
              </h1>

              <p className="mt-6 text-[16.5px] sm:text-[18px] leading-[1.65] text-[#52525B] max-w-[540px]">
                Sourcing, factory inspection, shipping and customs, handled end to end by a team
                with its own company in Shanghai. You choose the product. We bring it to your door.
              </p>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111113] hover:bg-[#27272A] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors shadow-[0_10px_24px_rgba(17,17,19,0.16)] whitespace-nowrap"
                >
                  <span>Get a free sourcing quote</span>
                  <span aria-hidden="true">→</span>
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center rounded-full bg-white hover:bg-[#F8F9FA] text-[#111113] border border-[#D4D4D8] text-[15px] font-semibold px-7 py-3.5 transition-colors whitespace-nowrap"
                >
                  See how it works
                </a>
              </div>

              {/* 4-Column Stats Bar */}
              <div className="mt-12 pt-8 border-t border-[#E4E4E7] grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <div className="text-[28px] sm:text-[32px] font-extrabold text-[#111113] tracking-tight tabular-nums leading-none">
                    500+
                  </div>
                  <div className="mt-1.5 text-[13px] text-[#52525B] leading-snug">
                    Businesses served
                  </div>
                </div>
                <div>
                  <div className="text-[28px] sm:text-[32px] font-extrabold text-[#111113] tracking-tight tabular-nums leading-none">
                    83K+
                  </div>
                  <div className="mt-1.5 text-[13px] text-[#52525B] leading-snug">
                    Community on Instagram
                  </div>
                </div>
                <div>
                  <div className="text-[28px] sm:text-[32px] font-extrabold text-[#111113] tracking-tight tabular-nums leading-none">
                    1 pc
                  </div>
                  <div className="mt-1.5 text-[13px] text-[#52525B] leading-snug">
                    MOQ on many products
                  </div>
                </div>
                <div>
                  <div className="text-[28px] sm:text-[32px] font-extrabold text-[#111113] tracking-tight leading-none">
                    Shanghai
                  </div>
                  <div className="mt-1.5 text-[13px] text-[#52525B] leading-snug">
                    Own registered company
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Right Interactive 3D Globe */}
            <div className="lg:col-span-6 lg:-mr-10">
              <HeroGlobe />
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Scrolling Trade Route Marquee */}
      <div
        aria-label="Active China to India shipping corridors"
        className="w-full border-y border-[#E4E4E7] bg-white py-4 overflow-hidden select-none"
      >
        <div className="animate-route-marquee">
          {[...MARQUEE_ROUTES, ...MARQUEE_ROUTES].map((route, idx) => (
            <div
              key={`${route.from}-${route.to}-${idx}`}
              className="inline-flex items-center gap-3 px-7 text-[15px] font-semibold text-[#111113] whitespace-nowrap"
            >
              <span>{route.from}</span>
              <span className="text-[#E02424] font-bold" aria-hidden="true">→</span>
              <span>{route.to}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===================================================================
          2. END-TO-END IMPORTS (#services)
      =================================================================== */}
      <section id="services" className="scroll-mt-20 py-20 sm:py-28 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-[680px]">
              <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
                <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
                <span>End-to-end imports</span>
              </div>
              <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
                One team from the <span className="text-[#E02424]">factory floor</span> to your
                front door.
              </h2>
              <p className="mt-4 text-[16.5px] leading-relaxed text-[#52525B]">
                Anyone can say they import from China. What you actually need is a smooth process,
                clear communication and a shipment that arrives safely.
              </p>
            </div>

            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#111113] hover:text-white text-[#111113] border border-[#D4D4D8] px-6 py-3 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 self-start lg:self-end"
            >
              <span>Explore services &amp; Cost Estimator</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_STAGES.map((service) => (
              <div
                key={service.number}
                className="group relative rounded-[22px] bg-white border border-[#E4E4E7] p-7 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_14px_34px_rgba(17,17,19,0.06)] hover:border-[#D4D4D8] transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#111113] text-white flex items-center justify-center group-hover:bg-[#E02424] transition-colors">
                    {renderServiceIcon(service.icon)}
                  </div>
                  <span className="text-[13px] font-bold text-[#A1A1AA] tabular-nums">
                    {service.number}
                  </span>
                </div>
                <h3 className="text-[20px] font-extrabold text-[#111113] mb-2.5">
                  {service.title}
                </h3>
                <p className="text-[14.5px] leading-relaxed text-[#52525B]">
                  {service.shortDesc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          3. HOW IT WORKS — 3D PORT-TO-PORT SHIPPING SIMULATION
      =================================================================== */}
      <ShippingSimulation />

      {/* ===================================================================
          4. WHAT WE IMPORT (#what-we-import)
      =================================================================== */}
      <section id="what-we-import" className="scroll-mt-20 py-20 sm:py-28 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-[700px] mb-14">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>What we import</span>
            </div>
            <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
              China has a market for every industry.{' '}
              <span className="text-[#E02424]">We know each one.</span>
            </h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-[#52525B]">
              Each industry has its own manufacturing hub. We take you straight to the source.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MANUFACTURING_HUBS.map((hub) => (
              <div
                key={hub.id}
                className="relative overflow-hidden rounded-[22px] bg-white border border-[#E4E4E7] p-7 sm:p-8 flex flex-col justify-between hover:border-[#D4D4D8] hover:shadow-[0_14px_34px_rgba(17,17,19,0.05)] transition-all duration-200"
              >
                {/* Faint Top-Right Geometric Watermark */}
                <div className="absolute -top-2 -right-2 opacity-60">
                  {renderHubWatermark(hub.watermark)}
                </div>

                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.1em] uppercase text-[#52525B] mb-3">
                    <ChinaFlag className="w-[18px] h-3" />
                    <span>{hub.hubLabel}</span>
                  </div>
                  <h3 className="text-[22px] font-extrabold text-[#111113] mb-4 leading-snug">
                    {hub.title}
                  </h3>
                  <ul className="space-y-2.5 mb-7">
                    {hub.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5 text-[14.5px] text-[#52525B]">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#E02424] mt-2 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 pt-1">
                  <div className="inline-block rounded-xl bg-[#F8F9FA] border border-[#E4E4E7] px-3.5 py-2 text-[12.5px] font-semibold text-[#111113] leading-snug">
                    {hub.highlightTag}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          5. OFFICIALLY IN CHINA (DARK SECTION #0A0A0B)
      =================================================================== */}
      <section className="py-20 sm:py-28 bg-[#0A0A0B] text-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
                <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
                <span>Officially in China</span>
              </div>
              <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-white">
                Many claim an office in China.{' '}
                <span className="text-[#E02424]">We have the licence.</span>
              </h2>
              <p className="mt-5 text-[16.5px] leading-relaxed text-[#A1A1AA]">
                ImportNow operates through its own registered company in Shanghai,{' '}
                <strong className="text-white font-semibold">
                  Shanghai Shengqiao Chain Trading Co., Ltd.
                </strong>{' '}
                That means we can sign contracts with factories, pay suppliers locally and stand
                behind every order.
              </p>

              <ul className="mt-8 space-y-4">
                {[
                  {
                    bold: 'Registered business licence',
                    rest: ' issued in Shanghai, China',
                  },
                  {
                    bold: 'Chinese company bank account,',
                    rest: ' so payments to factories are safe and traceable',
                  },
                  {
                    bold: 'Team on the ground',
                    rest: ' for factory visits, quality checks and market trips',
                  },
                  {
                    bold: 'Indian founder on both sides:',
                    rest: ' talk to us in Telugu, Hindi or English',
                  },
                ].map((item) => (
                  <li key={item.bold} className="flex items-start gap-3.5 text-[15px] text-[#D4D4D8]">
                    <span className="w-6 h-6 rounded-full bg-[#E02424] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="leading-relaxed">
                      <strong className="text-white font-semibold">{item.bold}</strong>
                      {item.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Tilted Business Licence Parchment Card */}
            <div className="lg:col-span-6">
              <BusinessLicenceCard />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          6. BUSINESS TRIPS TO CHINA (#china-trips)
      =================================================================== */}
      <section id="china-trips" className="scroll-mt-20 py-20 sm:py-28 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-[680px] mb-12">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>Business trips to China</span>
            </div>
            <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
              Your business trip doesn&apos;t have to{' '}
              <span className="text-[#E02424]">feel like work.</span>
            </h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-[#52525B]">
              Guided trips to the Canton Fair, wholesale markets and factories you choose. Our
              clients often tell us it felt like a personal trip, not a business tour.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Dark Gradient Card with Subtle Guangzhou Skyline SVG */}
            <div className="lg:col-span-6 relative overflow-hidden rounded-[24px] bg-[#111114] text-white p-8 sm:p-10 flex flex-col justify-end min-h-[440px]">
              {/* Warm crimson top-right radial glow */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 75% 22%, rgba(224,36,36,0.42), rgba(45,18,22,0.28) 44%, rgba(17,17,20,0.96) 80%)',
                }}
                aria-hidden="true"
              />
              {/* Subtle Canton Tower & Guangzhou skyline silhouette */}
              <svg
                viewBox="0 0 600 220"
                className="pointer-events-none absolute inset-x-0 bottom-20 w-full h-56 opacity-22"
                fill="#000000"
                aria-hidden="true"
              >
                <rect x="30" y="120" width="42" height="100" />
                <rect x="82" y="95" width="38" height="125" />
                <rect x="132" y="132" width="34" height="88" />
                {/* Canton Tower waisted silhouette */}
                <path d="M238 220 L250 110 L256 42 L262 110 L274 220 Z" />
                <rect x="255" y="18" width="2" height="26" />
                <rect x="315" y="102" width="44" height="118" />
                <rect x="372" y="64" width="48" height="156" />
                <rect x="434" y="114" width="38" height="106" />
                <rect x="484" y="88" width="42" height="132" />
                <rect x="538" y="128" width="40" height="92" />
              </svg>

              <div className="relative z-10 mt-auto">
                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase text-white/80 mb-3">
                  <span className="inline-block w-4 h-[1.5px] bg-white/80" />
                  <span>Canton Fair · Guangzhou</span>
                </div>
                <h3 className="text-[28px] sm:text-[32px] font-extrabold leading-[1.15] text-white mb-3">
                  Meet factories face to face. We handle everything else.
                </h3>
                <p className="text-[14.5px] leading-relaxed text-white/75 mb-6 max-w-[460px]">
                  Walk the world&apos;s biggest trade fair with a guide who speaks the language,
                  then visit the factories you shortlist.
                </p>

                <div className="flex flex-wrap gap-2">
                  {TRIP_CITIES.map((city) => (
                    <span
                      key={city}
                      className="rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-[12.5px] font-medium text-white/95"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Stacked Cards */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              {/* Top Card: What's included */}
              <div className="rounded-[24px] bg-white border border-[#E4E4E7] p-7 sm:p-8 flex-1">
                <h3 className="text-[19px] font-extrabold text-[#111113] mb-6">
                  What&apos;s included
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                  {TRIP_INCLUSIONS.map((inc) => (
                    <div key={inc.title} className="flex items-start gap-3">
                      {renderTripIcon(inc.icon)}
                      <span className="text-[14px] font-medium text-[#3F3F46] leading-snug">
                        {inc.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Card: Next departures */}
              <div className="rounded-[24px] bg-white border border-[#E4E4E7] p-7 sm:p-8">
                <h3 className="text-[19px] font-extrabold text-[#111113] mb-5">Next departures</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="rounded-2xl bg-[#F8F9FA] border border-[#E4E4E7] px-5 py-4">
                    <div className="text-[18px] font-extrabold text-[#111113]">Spring</div>
                    <div className="text-[13px] text-[#52525B] mt-0.5">
                      Canton Fair · April–May
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F8F9FA] border border-[#E4E4E7] px-5 py-4">
                    <div className="text-[18px] font-extrabold text-[#111113]">Autumn</div>
                    <div className="text-[13px] text-[#52525B] mt-0.5">
                      Canton Fair · October–November
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/china-trips#reserve-seat"
                    className="inline-flex items-center gap-2 rounded-full bg-[#111113] hover:bg-[#27272A] text-white text-[14.5px] font-semibold px-6 py-3 transition-colors"
                  >
                    <span>Join the next trip</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    to="/china-trips"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F8F9FA] text-[#111113] border border-[#D4D4D8] text-[14px] font-semibold px-5 py-3 transition-colors"
                  >
                    <span>View 7-day itinerary</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          7. RECENTLY DELIVERED
      =================================================================== */}
      <section className="py-20 sm:py-24 bg-[#F8F9FA] border-y border-[#E4E4E7]/70">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-[680px] mb-12">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>Recently delivered</span>
            </div>
            <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
              Another container unloaded,{' '}
              <span className="text-[#E02424]">another happy client.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RECENTLY_DELIVERED.map((item) => (
              <article
                key={item.id}
                className="rounded-[22px] bg-white border border-[#E4E4E7] overflow-hidden shadow-[0_4px_18px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(17,17,19,0.08)] transition-shadow flex flex-col"
              >
                {/* Visual Top Header with crisp compact flag route pill */}
                <div
                  className={`relative h-[156px] bg-gradient-to-br ${item.gradient} p-4 flex flex-col justify-between overflow-hidden`}
                >
                  <div className="self-center my-auto">{renderDeliveredIcon(item.icon)}</div>
                  <div className="inline-flex items-center gap-2 self-start rounded-full bg-white/95 px-3 py-1 text-[12px] font-bold text-[#111113] shadow-sm">
                    <ChinaFlag className="w-4 h-2.5 shrink-0" />
                    <span>{item.route}</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[18px] font-extrabold text-[#111113] mb-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[13.5px] leading-relaxed text-[#52525B]">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#F4F4F5] flex items-center gap-2 text-[12px] font-semibold text-[#52525B]">
                    <span>{item.tags[0]}</span>
                    <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
                    <span>{item.tags[1]}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          8. IMPORT GUIDES (#blog)
      =================================================================== */}
      <section id="blog" className="scroll-mt-20 py-20 sm:py-28 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
                <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
                <span>Import guides</span>
              </div>
              <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
                Learn before you import.
              </h2>
              <p className="mt-3 text-[16px] text-[#52525B]">
                Practical guides on sourcing, shipping, customs and business ideas from China.
              </p>
            </div>

            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#111113] hover:text-white text-[#111113] border border-[#D4D4D8] px-6 py-3 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
            >
              <span>View all articles</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredArticles.map((article) => (
              <article
                key={article.slug}
                className="group rounded-[22px] bg-white border border-[#E4E4E7] overflow-hidden shadow-[0_4px_18px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_38px_rgba(17,17,19,0.08)] transition-all flex flex-col"
              >
                {/* Visual Gradient Cover */}
                <Link
                  to={`/blog/${article.slug}`}
                  className={`relative h-[190px] bg-gradient-to-br ${article.coverGradient} p-6 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#111113]">
                      {article.category}
                    </span>
                    <div className="inline-flex items-center gap-1.5">
                      <ChinaFlag className="w-4 h-2.5" />
                      <span className="text-white/70 text-[11px]" aria-hidden="true">→</span>
                      <IndiaFlag className="w-4 h-2.5" />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-4">
                    <div className="text-[16px] font-extrabold text-white leading-snug line-clamp-3">
                      {article.shortCoverTitle}
                    </div>
                    {renderBlogCoverIcon(article.coverIcon)}
                  </div>
                </Link>

                {/* Lower Text Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[19px] font-extrabold text-[#111113] leading-snug group-hover:text-[#E02424] transition-colors">
                      <Link to={`/blog/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <div className="mt-2.5 text-[12.5px] text-[#71717A] flex items-center gap-2">
                      <span>{article.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>
                    <p className="mt-3 text-[14px] leading-relaxed text-[#52525B]">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#111113] hover:bg-[#E02424] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors"
                    >
                      <span>Read more</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          9. FAQ SECTION ("Before you import")
      =================================================================== */}
      <section className="py-20 sm:py-24 bg-white border-t border-[#E4E4E7]/70">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>Questions</span>
            </div>
            <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
              Before you import
            </h2>
          </div>

          <FaqAccordion />
        </div>
      </section>

      {/* ===================================================================
          10. CONTACT / QUOTE FORM (#contact)
      =================================================================== */}
      <section id="contact" className="scroll-mt-20 py-20 sm:py-28 bg-[#F8F9FA] border-t border-[#E4E4E7]/80">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Heading + 3 Contact Cards */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
                <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
                <span>Start importing</span>
              </div>
              <h2 className="text-[36px] sm:text-[48px] font-extrabold leading-[1.08] text-[#111113]">
                Tell us what you want to import.{' '}
                <span className="text-[#E02424]">We&apos;ll take it from there.</span>
              </h2>
              <p className="mt-4 text-[16.5px] leading-relaxed text-[#52525B] max-w-[480px]">
                Share the product and quantity. You&apos;ll get supplier options, landed cost and
                timelines, free of charge.
              </p>

              <div className="mt-8 space-y-4 max-w-[490px]">
                <a
                  href={`https://wa.me/${IMPORTNOW_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl bg-white border border-[#111113] p-5 shadow-[0_4px_14px_rgba(0,0,0,0.03)] hover:bg-[#111113] hover:text-white group transition-colors"
                >
                  <Phone className="w-5 h-5 text-[#111113] group-hover:text-white shrink-0" />
                  <div>
                    <div className="text-[12px] text-[#71717A] group-hover:text-white/70">
                      Call or WhatsApp
                    </div>
                    <div className="text-[16px] font-extrabold text-[#111113] group-hover:text-white tabular-nums">
                      {IMPORTNOW_PHONE_DISPLAY}
                    </div>
                  </div>
                </a>

                <a
                  href="https://instagram.com/importnow.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl bg-white border border-[#E4E4E7] p-5 shadow-[0_4px_14px_rgba(0,0,0,0.03)] hover:border-[#111113] transition-colors"
                >
                  <Instagram className="w-5 h-5 text-[#111113] shrink-0" />
                  <div>
                    <div className="text-[12px] text-[#71717A]">Instagram</div>
                    <div className="text-[16px] font-extrabold text-[#111113]">
                      {IMPORTNOW_INSTAGRAM}
                    </div>
                  </div>
                </a>

                <div className="flex items-center gap-4 rounded-2xl bg-white border border-[#E4E4E7] p-5 shadow-[0_4px_14px_rgba(0,0,0,0.03)]">
                  <MapPin className="w-5 h-5 text-[#111113] shrink-0" />
                  <div>
                    <div className="text-[12px] text-[#71717A]">Offices</div>
                    <div className="text-[16px] font-extrabold text-[#111113]">
                      Hyderabad, India · Shanghai, China
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sourcing Quote Form */}
            <div className="lg:col-span-6">
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
