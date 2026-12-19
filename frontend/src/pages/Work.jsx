import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Layers,
  Monitor
} from 'lucide-react';
import SEO from '../components/SEO';
import { showcaseProjects } from '../data/showcaseData';

export default function Work() {
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    projectKey: null,
    photoIndex: 0
  });

  const caseStudies = [
    {
      id: 'corevex-offline-crm',
      projectKey: 'corevex-crm',
      title: 'CoreVex CRM & Local-First Enterprise Suite',
      category: '100% Offline SQLite B2B CRM & Financial Engine',
      image: '/assets/showcase/corevex-crm/Dashboard.webp',
      slug: 'crm',
      client: 'B2B Sales & Service Enterprises',
      tags: ['100% Offline SQLite', '7-Stage Lead Kanban', 'Weighted Deal Forecast', 'GST/VAT PDF Invoicing', 'Task Reminders'],
      overview: 'Privacy-first, zero-cloud dependency CRM system built with embedded SQLite storage. Empower sales teams to track multi-stage lead conversion funnels, forecast weighted revenue, manage client directories, and generate official GST/VAT invoices.',
      features: [
        '100% offline security with local SQLite storage — zero cloud tracking or external leaks',
        'Visual 7-stage leads pipeline with Kanban card movements and instant customer conversion',
        'Weighted probability sales forecasting from prospect identification to contract signing',
        'Built-in product catalogue, quotation engine, and one-click PDF invoice generation'
      ],
      screenshots: showcaseProjects['corevex-crm'].screenshots
    },
    {
      id: 'greenway-netcafe-pos',
      projectKey: 'netcafe-pos',
      title: 'Greenway Net Cafe & Gaming Lounge POS',
      category: 'Cyber Cafe & Gaming Station Management / Services POS',
      image: '/assets/showcase/netcafe-pos/Dashboard.webp',
      slug: 'netcafe-pos',
      client: 'Greenway Gaming & Cyber Lounge',
      tags: ['15-Station Live Timer Grid', 'Multi-Service POS', 'Customer Udhaar Khata', 'Daily Cash Register', 'Expense Tracking'],
      overview: 'Turnkey point-of-sale and terminal controller engineered for gaming zones and internet service centers. Combines live per-minute station timer billing with an instant digital checkout for government and online applications.',
      features: [
        'Live 15-station gaming timer matrix with dynamic pricing packages and instant bill checkout',
        'Unified Services POS for rapid billing of govt forms, printing, scanning, and online applications',
        'Comprehensive customer directory with balance tracking and Udhaar credit ledgers',
        'Daily shift closing cash register, instant expense logging, and monthly revenue analytics'
      ],
      screenshots: showcaseProjects['netcafe-pos'].screenshots
    },
    {
      id: 'mobiles-retail-pos',
      projectKey: 'mobile-pos',
      title: 'Mobiles & High-Speed Retail POS',
      category: 'Mobile & Electronics Retail / Hardware Integrated POS',
      image: '/assets/showcase/mobile-pos/POS.webp',
      slug: 'retail-store-management',
      client: 'Mian Mobiles & Retail Tech',
      tags: ['Optical Barcode Scanner', '15-Digit IMEI Warranty', 'ESC/POS Printing', 'Supplier Ledger Khata', 'LAN Sync'],
      overview: 'Production-tested point of sale and stock management suite engineered for high-volume retail electronics. Seamlessly captures IMEI devices, prints thermal receipts, and syncs multi-terminal cash counters.',
      features: [
        'Instant optical barcode scanning and IMEI device warranty lookups',
        'Complete supplier khata, purchase orders & customer credit ledgers',
        'Multi-counter local LAN sync with zero dependency on internet connectivity',
        'Disaster recovery database backups & role-based cashier PIN restrictions'
      ],
      screenshots: showcaseProjects['mobile-pos'].screenshots
    },
    {
      id: 'food-fusion-restaurant-pos',
      projectKey: 'restaurant-pos',
      title: 'Food Fusion & Restaurant POS Software',
      category: 'Enterprise Restaurant Point-of-Sale / Dual Theme',
      image: '/assets/showcase/restaurant-pos/Dark theme/POS.webp',
      slug: 'restaurant-pos',
      client: 'Food Fusion Dining Network',
      tags: ['Dual Dark/Light Theme', 'Table Management', 'Kitchen Display (KDS)', 'Cloud & LAN Sync', 'Thermal Receipt'],
      overview: 'Engineered specifically for fast-paced restaurant and takeaway environments. Features dual Dark/Light mode, multi-table bill splitting, ingredient tracking, and real-time cloud multi-branch synchronization.',
      features: [
        'Dual Dark and Light interface themes tailored for daylight and evening ambient lighting',
        'Interactive table order dispatch, takeaway queue routing, and bill splitting',
        'Peer-to-peer LAN replication for uninterrupted offline order punching',
        'End-of-day revenue reconciliation, Z-reports, and automated tax accounting'
      ],
      screenshots: showcaseProjects['restaurant-pos'].screenshots
    },
    {
      id: 'dubaifood-web-ordering',
      projectKey: 'food-website',
      title: 'Food Hospitality & Web Ordering Platform',
      category: 'Omnichannel Food Ordering Engine & Back-Office CRM',
      image: '/assets/showcase/food-website/Main.webp',
      slug: 'restaurant-website',
      client: 'Food & Gourmet Takeaway',
      tags: ['Interactive Digital Menu', 'Live Cart Drawer', 'Kitchen Dispatch Panel', 'Deals CMS', 'Media Manager'],
      overview: 'Complete digital hospitality suite featuring a responsive customer ordering storefront paired with a real-time kitchen command panel for managing live delivery dispatches and marketing deals.',
      features: [
        'High-conversion customer portal with combo deals, reviews, and interactive addons',
        'Real-time kitchen order dispatch board with pending, preparing, and delivered states',
        'Back-office CMS to publish promotions, manage food photography, and adjust delivery zones',
        'Order archive search by customer mobile number and automated delivery receipt generation'
      ],
      screenshots: showcaseProjects['food-website'].screenshots
    }
  ];

  const currentProject = lightboxState.projectKey ? showcaseProjects[lightboxState.projectKey] : null;
  const currentScreenshots = currentProject ? currentProject.screenshots : [];
  const activeScreenshot = currentScreenshots[lightboxState.photoIndex] || null;

  const handlePrev = useCallback(() => {
    setLightboxState((prev) => ({
      ...prev,
      photoIndex: prev.photoIndex > 0 ? prev.photoIndex - 1 : currentScreenshots.length - 1
    }));
  }, [currentScreenshots.length]);

  const handleNext = useCallback(() => {
    setLightboxState((prev) => ({
      ...prev,
      photoIndex: prev.photoIndex < currentScreenshots.length - 1 ? prev.photoIndex + 1 : 0
    }));
  }, [currentScreenshots.length]);

  useEffect(() => {
    if (!lightboxState.isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxState({ isOpen: false, projectKey: null, photoIndex: 0 });
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxState.isOpen, handlePrev, handleNext]);

  return (
    <div className="w-full min-h-screen bg-[#05070e] text-white pt-32 pb-24">
      <SEO
        title="Our Work & Portfolio"
        description="Explore production-grade software platforms, retail POS architectures, offline CRMs, and digital systems engineered by Corevex."
        canonical="/work"
      />
      {/* Background Ambience */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-blue-600/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">

        {/* Header */}
        <div className="max-w-3xl mb-16">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-blue-400 font-['Space_Grotesk']">
              Featured Work & Systems
            </span>
            <div className="h-[1px] w-12 bg-blue-500/40" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Proven Systems.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">
              Measurable Impact.
            </span>
          </h1>
          <p className="mt-6 text-base sm:text-lg text-white/75 leading-relaxed">
            Real production deployments built for retail businesses, gaming lounges, restaurants, and enterprise sales. Explore 65+ real UI captures and operational interfaces below.
          </p>
        </div>

        {/* Case Studies List */}
        <div className="space-y-20 mb-24">
          {caseStudies.map((study, index) => (
            <div
              key={study.id}
              className="rounded-3xl glass-panel border border-white/10 p-6 sm:p-10 lg:p-12 overflow-hidden relative shadow-2xl group"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

                {/* Visual Preview Device Frame */}
                <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#090d1a] shadow-2xl">

                    {/* Window Title Bar */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-[#0d1222] border-b border-white/10 select-none">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block" />
                        <span className="ml-2 text-[11px] font-mono text-white/50 truncate max-w-[180px] sm:max-w-xs">
                          {study.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        {study.screenshots.length} Real Screens
                      </span>
                    </div>

                    {/* Main Featured Image */}
                    <div
                      onClick={() => setLightboxState({ isOpen: true, projectKey: study.projectKey, photoIndex: 0 })}
                      className="relative aspect-[16/10] w-full bg-black/40 overflow-hidden cursor-zoom-in group/img"
                    >
                      <img
                        src={study.image}
                        alt={study.title}
                        className="w-full h-full object-cover object-top transform group-hover/img:scale-[1.02] transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05070e] via-transparent to-transparent opacity-30" />

                      <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 shadow-lg group-hover/img:bg-blue-600 transition-colors">
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Inspect UI</span>
                      </div>
                    </div>

                    {/* Mini Thumbnails Strip */}
                    <div className="p-3 bg-[#070a14] border-t border-white/5 flex items-center gap-2 overflow-x-auto">
                      {study.screenshots.slice(0, 5).map((shot, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={() => setLightboxState({ isOpen: true, projectKey: study.projectKey, photoIndex: sIdx })}
                          className="relative flex-shrink-0 w-16 h-10 rounded-md overflow-hidden border border-white/10 hover:border-blue-400 transition-all opacity-80 hover:opacity-100"
                          title={shot.title}
                        >
                          <img src={shot.url} alt={shot.title} className="w-full h-full object-cover" />
                        </button>
                      ))}

                      {study.screenshots.length > 5 && (
                        <button
                          type="button"
                          onClick={() => setLightboxState({ isOpen: true, projectKey: study.projectKey, photoIndex: 5 })}
                          className="flex-shrink-0 px-2.5 h-10 rounded-md bg-white/5 hover:bg-blue-600/30 text-white/80 hover:text-white border border-white/10 text-xs font-mono font-semibold transition-all flex items-center justify-center whitespace-nowrap"
                        >
                          +{study.screenshots.length - 5} More
                        </button>
                      )}
                    </div>

                  </div>
                </div>

                {/* Content */}
                <div className={`lg:col-span-6 space-y-6 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold font-mono uppercase text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                      {study.category}
                    </span>
                    <span className="text-xs font-mono text-white/40">
                      Client: {study.client}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white group-hover:text-blue-300 transition-colors leading-snug">
                    {study.title}
                  </h2>

                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    {study.overview}
                  </p>

                  <div className="space-y-2.5 pt-2">
                    {study.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-3 text-xs sm:text-sm text-white/85">
                        <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Tech Tags */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {study.tags.map((t, i) => (
                      <span key={i} className="text-xs text-white/60 bg-white/5 px-2.5 py-1 rounded-md border border-white/5 font-mono">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="pt-4 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/products/${study.slug}`}
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-all shadow-[0_0_15px_rgba(43,127,255,0.4)] hover:scale-[1.02]"
                    >
                      <span>Explore Full Platform</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setLightboxState({ isOpen: true, projectKey: study.projectKey, photoIndex: 0 })}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 px-4 py-2.5 rounded-full border border-white/10 transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>View All {study.screenshots.length} Screenshots</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="rounded-3xl glass-panel border border-blue-500/20 p-8 sm:p-12 text-center max-w-4xl mx-auto">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-4">
            Need a custom system engineered for your business?
          </h3>
          <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto mb-8">
            From single-branch retail POS to distributed enterprise backends, let’s explore the ideal architecture.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3.5 rounded-full text-sm transition-all shadow-[0_0_20px_rgba(43,127,255,0.4)]"
          >
            <span>Discuss Your Project</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>

      {/* Lightbox Full-Screen Modal */}
      {lightboxState.isOpen && activeScreenshot && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-white pb-4 border-b border-white/10 z-10">
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase font-mono tracking-widest text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/20">
                {currentProject?.name}
              </span>
              <h4 className="text-sm sm:text-base font-bold truncate max-w-md sm:max-w-xl">
                {activeScreenshot.title}
              </h4>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-mono text-white/50">
                {lightboxState.photoIndex + 1} of {currentScreenshots.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxState({ isOpen: false, projectKey: null, photoIndex: 0 })}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close fullscreen modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <img
              src={activeScreenshot.url}
              alt={activeScreenshot.title}
              className="max-h-[82vh] max-w-[95vw] object-contain rounded-lg shadow-2xl border border-white/10"
            />

            {currentScreenshots.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 sm:left-6 p-3 rounded-full bg-black/60 hover:bg-blue-600 text-white backdrop-blur-md border border-white/20 transition-all shadow-2xl"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 sm:right-6 p-3 rounded-full bg-black/60 hover:bg-blue-600 text-white backdrop-blur-md border border-white/20 transition-all shadow-2xl"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <div className="text-center text-xs sm:text-sm text-white/75 max-w-3xl mx-auto pt-2">
            {activeScreenshot.caption}
          </div>
        </div>
      )}
    </div>
  );
}
