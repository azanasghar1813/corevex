import React, { useState, useEffect, useCallback } from 'react';
import {
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Layers,
  CheckCircle2,
  Monitor
} from 'lucide-react';

export default function ShowcaseGallery({
  title = "Production Software Screenshots",
  subtitle = "Direct captures from active production terminals and client deployments.",
  screenshots = [],
  categories = ['All'],
  badge = "Live UI Capture"
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Filter screenshots based on selected category
  const filteredScreenshots = screenshots.filter(
    (item) => selectedCategory === 'All' || item.category === selectedCategory
  );

  // Reset active index if out of range on category change
  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategory]);

  const activeItem = filteredScreenshots[activeIndex] || filteredScreenshots[0] || null;

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : filteredScreenshots.length - 1));
  }, [filteredScreenshots.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev < filteredScreenshots.length - 1 ? prev + 1 : 0));
  }, [filteredScreenshots.length]);

  // Keyboard controls for lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, handlePrev, handleNext]);

  if (!screenshots || screenshots.length === 0) return null;

  return (
    <div className="w-full my-12 space-y-6">
      {/* Gallery Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{badge}</span>
            <span className="text-white/30">•</span>
            <span>{filteredScreenshots.length} Captures</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-white/70 mt-1 max-w-2xl">
            {subtitle}
          </p>
        </div>

        {/* Category Filter Pills */}
        {categories && categories.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(43,127,255,0.4)]'
                    : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeItem && (
        <div className="space-y-4">
          {/* Main Showcase Device Mockup */}
          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#090d1a] shadow-2xl group">
            {/* Window Header Bar (Mac style) */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0d1222] border-b border-white/10 select-none">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
                <span className="ml-3 text-xs font-mono text-white/50 truncate max-w-xs sm:max-w-md">
                  corevex://terminal/{activeItem.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block text-[11px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                  {activeItem.category}
                </span>
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="inline-flex items-center gap-1 text-xs text-white/80 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded transition-colors border border-white/10"
                  title="Expand to Fullscreen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </button>
              </div>
            </div>

            {/* Visual Display */}
            <div
              onClick={() => setIsLightboxOpen(true)}
              className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-black/40 overflow-hidden cursor-zoom-in flex items-center justify-center"
            >
              <img
                src={activeItem.url}
                alt={activeItem.title}
                className="w-full h-full object-contain sm:object-cover sm:object-top transform group-hover:scale-[1.01] transition-transform duration-500"
                loading="lazy"
              />

              {/* Prev / Next Buttons */}
              {filteredScreenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrev();
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-blue-600 text-white backdrop-blur-md border border-white/10 opacity-80 hover:opacity-100 transition-all shadow-lg"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNext();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-blue-600 text-white backdrop-blur-md border border-white/10 opacity-80 hover:opacity-100 transition-all shadow-lg"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Counter Pill */}
              <div className="absolute bottom-3 right-3 text-xs font-mono bg-black/70 backdrop-blur-md text-white/80 px-2.5 py-1 rounded-full border border-white/10">
                {activeIndex + 1} / {filteredScreenshots.length}
              </div>
            </div>

            {/* Caption Footer */}
            <div className="p-4 sm:p-5 bg-gradient-to-b from-[#090d1a] to-[#070a14] border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  <span>{activeItem.title}</span>
                </h3>
                {activeItem.caption && (
                  <p className="text-xs sm:text-sm text-white/70 mt-1 leading-relaxed">
                    {activeItem.caption}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="self-start sm:self-auto text-xs font-semibold text-blue-400 hover:text-blue-300 underline underline-offset-4"
              >
                Inspect High-Resolution →
              </button>
            </div>
          </div>

          {/* Thumbnail Ribbon / Selector */}
          {filteredScreenshots.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto py-2 px-1 scrollbar-thin scrollbar-thumb-blue-600/40">
              {filteredScreenshots.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.url + idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative flex-shrink-0 w-24 sm:w-32 aspect-[16/10] rounded-xl overflow-hidden border transition-all text-left ${
                      isActive
                        ? 'border-blue-500 ring-2 ring-blue-500/50 scale-[1.03] shadow-[0_0_15px_rgba(43,127,255,0.3)]'
                        : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-1.5">
                      <span className="text-[10px] text-white/90 font-medium truncate">
                        {item.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Lightbox Full-Screen Modal */}
      {isLightboxOpen && activeItem && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 animate-in fade-in duration-200">
          {/* Lightbox Header */}
          <div className="flex items-center justify-between text-white pb-4 border-b border-white/10 z-10">
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase font-mono tracking-widest text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/20">
                {activeItem.category}
              </span>
              <h4 className="text-sm sm:text-base font-bold truncate max-w-md sm:max-w-xl">
                {activeItem.title}
              </h4>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-mono text-white/50">
                {activeIndex + 1} of {filteredScreenshots.length}
              </span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close fullscreen modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Center Image */}
          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <img
              src={activeItem.url}
              alt={activeItem.title}
              className="max-h-[82vh] max-w-[95vw] object-contain rounded-lg shadow-2xl border border-white/10"
            />

            {/* Left / Right Nav in Lightbox */}
            {filteredScreenshots.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 sm:left-6 p-3 rounded-full bg-black/60 hover:bg-blue-600 text-white backdrop-blur-md border border-white/20 transition-all shadow-2xl"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 sm:right-6 p-3 rounded-full bg-black/60 hover:bg-blue-600 text-white backdrop-blur-md border border-white/20 transition-all shadow-2xl"
                  aria-label="Next"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Footer Caption */}
          <div className="text-center text-xs sm:text-sm text-white/75 max-w-3xl mx-auto pt-2">
            {activeItem.caption}
          </div>
        </div>
      )}
    </div>
  );
}
