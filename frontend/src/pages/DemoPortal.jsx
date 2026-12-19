import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Copy, Check, Phone, ExternalLink } from 'lucide-react';

const HUB_ORIGIN = 'https://app.corevex.tech';

const FALLBACK_DEMOS = [
  {
    id: 'friends-pos',
    name: 'Corevex Dine POS',
    category: 'POS Systems',
    description: 'Restaurant POS for tables, kitchen display, PWA mobile ordering & billing.',
    stack: ['React', 'Express', 'SQLite', 'PWA'],
    apiBase: '/friends-pos/api/v1',
    webUrl: 'https://corevex-dine-pos.vercel.app',
    credentials: 'PIN: 1234',
    backend: { status: 'online' },
  },
  {
    id: 'hotel',
    name: 'Saffron & Ember Hotel POS',
    category: 'POS Systems',
    description: 'Mobile-first hotel & dining POS with full menu, kitchen routing & GST billing.',
    stack: ['React', 'Express', 'SQLite', 'PWA'],
    apiBase: '/hotel/api/v1',
    webUrl: 'https://corevex-hotel-pos.vercel.app',
    credentials: 'PIN: 1234',
    backend: { status: 'online' },
  },
  {
    id: 'mian-mobiles',
    name: 'Corevex Mobiles POS',
    category: 'POS Systems',
    description: 'Retail POS built for mobile stores, IMEI tracking, warranty & credit ledger.',
    stack: ['React', 'Express', 'Better-SQLite3'],
    apiBase: '/mian-mobiles/api',
    webUrl: 'https://corevex-mobiles-pos.vercel.app',
    credentials: 'admin / admin123',
    backend: { status: 'online' },
  },
  {
    id: 'net-cafe',
    name: 'Corevex Net Zone',
    category: 'POS Systems',
    description: 'Gaming cafe & online services billing POS with customer ledger & receipts.',
    stack: ['React', 'Express', 'SQLite'],
    apiBase: '/net-cafe/api',
    webUrl: 'https://corevex-net-cafe.vercel.app',
    credentials: 'Direct Demo',
    backend: { status: 'online' },
  },
  {
    id: 'ember-pos',
    name: 'Corevex Ember POS',
    category: 'POS Systems',
    description: 'Fast-food counter POS with quick deals, shift Z-reports & kitchen routing.',
    stack: ['React', 'Express', 'SQLite', 'PWA'],
    apiBase: '/ember-pos/api/v1',
    webUrl: 'https://corevex-ember-pos.vercel.app',
    credentials: 'PIN: 1234',
    backend: { status: 'online' },
  },
  {
    id: 'aurelle',
    name: 'Aurelle Showcase Website',
    category: 'Web & Fast Food',
    description: 'Elegant luxury brand website with catalogue & interactive showcase.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    apiBase: null,
    webUrl: 'https://aurelle-website-mocha.vercel.app',
    credentials: 'Public Site',
    backend: { status: 'online' },
  },
  {
    id: 'veloce',
    name: 'Veloce Showcase Website',
    category: 'Web & Fast Food',
    description: 'Modern performance-themed landing page & interactive showcase.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    apiBase: null,
    webUrl: 'https://veloce-website-lime.vercel.app',
    credentials: 'Public Site',
    backend: { status: 'online' },
  },
  {
    id: 'aurelia',
    name: 'Aurelia Residences',
    category: 'Web & Fast Food',
    description: 'Luxury real-estate & architectural showcase website for Dubai Marina residences.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    apiBase: null,
    webUrl: 'https://corevex-aurelia.vercel.app',
    credentials: 'Public Site',
    backend: { status: 'online' },
  },
  {
    id: 'forma',
    name: 'Forma Furniture & Interiors',
    category: 'Web & Fast Food',
    description: 'Minimalist modern furniture & interior design studio showcase website.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    apiBase: null,
    webUrl: 'https://corevex-forma.vercel.app',
    credentials: 'Public Site',
    backend: { status: 'online' },
  },
  {
    id: 'fastfood',
    name: 'Corevex Bites (Fast Food)',
    category: 'Web & Fast Food',
    description: 'Fast-food ordering website with live cart, deals & WhatsApp checkout.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    apiBase: null,
    webUrl: 'https://demo-fastfood-website.vercel.app',
    credentials: 'Public Site',
    backend: { status: 'online' },
  },
  {
    id: 'crm',
    name: 'Corevex CRM',
    category: 'CRM & Desktop',
    description: 'Client, leads & pipeline CRM running SQLite in-browser (sql.js).',
    stack: ['React', 'Vite', 'sql.js', 'Desktop'],
    apiBase: null,
    webUrl: 'https://corevex-crm.vercel.app',
    credentials: 'In-Browser DB',
    backend: { status: 'online' },
  },
  {
    id: 'ridehisab',
    name: 'RideHisab',
    category: 'Mobile & PWA',
    description: 'Rider trip, fuel & expense tracker with Hono API & Android APK.',
    stack: ['Hono', 'TypeScript', 'MongoDB', 'Android'],
    apiBase: '/ridehisab/api',
    webUrl: 'https://corevex-ridehisab.vercel.app',
    credentials: 'Demo Mode',
    backend: { status: 'online' },
  },
  {
    id: 'fileup',
    name: 'FileUp Mobile App',
    category: 'Mobile & PWA',
    description: 'Cross-platform Flutter file transfer & utility mobile application.',
    stack: ['Flutter', 'Dart', 'Android'],
    apiBase: null,
    webUrl: null,
    credentials: 'Mobile APK',
    backend: { status: 'mobile-app' },
  },
];

const PREVIEW_GRADIENTS = {
  'friends-pos': 'from-emerald-500/20 via-slate-900/90 to-slate-950',
  hotel: 'from-amber-500/20 via-slate-900/90 to-slate-950',
  'mian-mobiles': 'from-blue-500/20 via-slate-900/90 to-slate-950',
  'net-cafe': 'from-violet-500/20 via-slate-900/90 to-slate-950',
  'ember-pos': 'from-rose-500/20 via-slate-900/90 to-slate-950',
  aurelle: 'from-pink-500/20 via-slate-900/90 to-slate-950',
  veloce: 'from-cyan-500/20 via-slate-900/90 to-slate-950',
  aurelia: 'from-amber-400/20 via-slate-900/90 to-slate-950',
  forma: 'from-stone-400/20 via-slate-900/90 to-slate-950',
  fastfood: 'from-orange-500/20 via-slate-900/90 to-slate-950',
  crm: 'from-indigo-500/20 via-slate-900/90 to-slate-950',
  ridehisab: 'from-teal-500/20 via-slate-900/90 to-slate-950',
  fileup: 'from-sky-500/20 via-slate-900/90 to-slate-950',
};

export default function DemoPortal() {
  const [demos, setDemos] = useState(FALLBACK_DEMOS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(`${HUB_ORIGIN}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'page_view', target: 'corevex.tech/demos', label: 'Demo Portal' }),
      keepalive: true,
    }).catch(() => {});

    fetch(`${HUB_ORIGIN}/api/demos`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.demos?.length) {
          setDemos(data.demos);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(demos.map((d) => d.category)))],
    [demos]
  );

  const visibleDemos = useMemo(
    () => (activeCategory === 'All' ? demos : demos.filter((d) => d.category === activeCategory)),
    [demos, activeCategory]
  );

  const trackDemoOpen = (demo) => {
    fetch(`${HUB_ORIGIN}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'demo_open', target: demo.id, label: demo.name }),
      keepalive: true,
    }).catch(() => {});
  };

  const handleCopy = (demo) => {
    if (!demo.apiBase) return;
    navigator.clipboard.writeText(`${HUB_ORIGIN}${demo.apiBase}`);
    setCopiedId(demo.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#070b12] text-white pt-28 pb-20 relative overflow-hidden">
      {/* Aurora Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(ellipse 65% 40% at 15% 5%, rgba(16,185,129,0.16), transparent 65%), radial-gradient(ellipse 55% 40% at 88% 8%, rgba(99,102,241,0.16), transparent 65%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8">
        {/* Top Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-5 border-b border-white/10">
          <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-emerald-300">
            <span className="w-6 h-px bg-emerald-400" />
            Demo Environment &bull; Live
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              Live Hub
            </span>
            <a
              href="tel:+923427066034"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              0342-7066034
            </a>
            <a
              href={HUB_ORIGIN}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              app.corevex.tech
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Hero */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Live Product{' '}
              <span className="italic font-serif font-normal bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
                Showcase
              </span>
            </h1>
            <p className="text-slate-400 text-base sm:text-lg max-w-2xl mt-3">
              Explore all Corevex demos in one place &mdash; POS systems, web showcases, CRM, and mobile apps, live and ready to try.
            </p>
          </div>

          <div className="flex items-center gap-6 sm:gap-8">
            <div>
              <div className="text-2xl font-extrabold">{String(demos.length).padStart(2, '0')}</div>
              <div className="text-xs text-slate-400">Live Demos</div>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <div className="text-2xl font-extrabold">99.9%</div>
              <div className="text-xs text-slate-400">Uptime</div>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <div className="text-2xl font-extrabold">24/7</div>
              <div className="text-xs text-slate-400">Access</div>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = cat === activeCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-emerald-950 font-bold shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                      : 'bg-slate-900/70 text-slate-400 border border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-400">Showing {visibleDemos.length} products</span>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleDemos.map((demo) => {
            const grad = PREVIEW_GRADIENTS[demo.id] || PREVIEW_GRADIENTS['friends-pos'];
            const isError = demo.backend?.status === 'error';
            return (
              <article
                key={demo.id}
                className="rounded-2xl bg-slate-900/65 border border-white/10 backdrop-blur-md overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:border-emerald-500/40 transition-all duration-200 shadow-xl shadow-black/30"
              >
                {/* Miniature UI Preview (Real screenshot if present in /demo-previews/<id>.png, else UI mockup) */}
                <div className={`relative h-36 bg-gradient-to-br ${grad} border-b border-white/10 overflow-hidden`}>
                  <div className="h-full p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between opacity-80">
                      <div className="flex gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                        {demo.category}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      <div className="col-span-3 rounded-lg bg-black/45 border border-white/10 p-2 space-y-1.5">
                        <div className="h-1.5 w-2/3 rounded bg-white/25" />
                        <div className="grid grid-cols-3 gap-1">
                          <span className="h-3 rounded bg-emerald-500/25 border border-emerald-400/30" />
                          <span className="h-3 rounded bg-emerald-500/25 border border-emerald-400/30" />
                          <span className="h-3 rounded bg-emerald-500/25 border border-emerald-400/30" />
                        </div>
                      </div>
                      <div className="col-span-2 rounded-lg bg-black/45 border border-white/10 p-2 space-y-1.5">
                        <div className="h-1.5 w-4/5 rounded bg-emerald-400/45" />
                        <div className="h-1.5 w-3/5 rounded bg-white/20" />
                        <div className="h-1.5 w-3/4 rounded bg-white/15" />
                      </div>
                    </div>
                  </div>
                  <img
                    src={`/demo-previews/${demo.id}.png`}
                    alt={demo.name}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {demo.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                          isError
                            ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isError ? 'bg-red-400' : 'bg-emerald-400'}`} />
                        {isError ? 'Offline' : 'Online'}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold tracking-tight mt-1.5">{demo.name}</h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{demo.description}</p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {demo.stack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#05080f]/80 border border-white/10 px-3 py-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Access</span>
                        <span className="font-mono font-semibold text-slate-200">{demo.credentials}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">API Path</span>
                        <span className="font-mono text-slate-300 truncate">{demo.apiBase || 'Client / Static'}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {demo.webUrl ? (
                        <a
                          href={demo.webUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackDemoOpen(demo)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-emerald-950 font-extrabold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 transition"
                        >
                          Open Demo
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="flex-1 py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-bold text-xs flex items-center justify-center">
                          Mobile APK
                        </span>
                      )}

                      {demo.apiBase && (
                        <button
                          type="button"
                          onClick={() => handleCopy(demo)}
                          className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/10 transition inline-flex items-center gap-1.5"
                        >
                          {copiedId === demo.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy API
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
