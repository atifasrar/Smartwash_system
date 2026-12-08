import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

interface HeroShowcaseProps {
  onLaunchSimulator: () => void;
  onJumpToAccess: () => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  onLaunchSimulator,
  onJumpToAccess,
}) => {
  const [imgError, setImgError] = useState(false);
  const [bgError, setBgError] = useState(false);

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-slate-100 text-slate-900 border-b border-slate-200"
    >
      {/* Full-bleed MIT Mysore Campus Background — bright & clearly visible */}
      {!bgError && (
        <img
          src="/assets/aistudio/mit_45c6114e.webp"
          alt="Maharaja Institute of Technology Mysore campus building"
          referrerPolicy="no-referrer"
          onError={() => setBgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Subtle left-edge readability wash only, keeping campus building crisp and bright */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-white/55 via-transparent to-transparent"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Left Hero Content on clean frosted surface */}
          <div className="lg:col-span-7 bg-white/92 backdrop-blur-md border border-white/80 rounded-2xl p-6 sm:p-8 shadow-sm">
            <p className="text-sm font-medium text-cyan-800 mb-3">
              Think MIT Pitchfest · Institution&apos;s Innovation Council · MIT Mysore
            </p>

            <h1
              className="font-display font-extrabold tracking-tight text-slate-900"
              style={{ fontSize: 'clamp(2.5rem, 4.2vw, 3.75rem)', lineHeight: 1.04 }}
            >
              SMARTWASH
            </h1>
            <p className="mt-2 font-display text-lg sm:text-xl font-semibold text-cyan-900">
              Automated Washroom Hygiene &amp; Care System
            </p>

            <p className="mt-4 text-base text-slate-700 leading-relaxed max-w-xl">
              SmartWash unifies four hygiene actions—touch-free auto flush, timed floor spray,
              odour-triggered fragrance misting, and real-time staff cleaning alerts—inside one
              low-cost ESP32 wall-mounted kit built for MIT Mysore campus blocks.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onLaunchSimulator}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2"
              >
                <span>Operate Live Washroom Demo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onJumpToAccess}
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
              >
                Explore Access Roles
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
              <span>5V / 12V Low-Voltage Hardware</span>
              <span aria-hidden="true">·</span>
              <span>Sealed IP65 Wall Kit</span>
              <span aria-hidden="true">·</span>
              <span>Zero Cameras (Privacy-Safe)</span>
              <span aria-hidden="true">·</span>
              <span>Fail-Safe Manual Bypass</span>
            </div>
          </div>

          {/* Right side stays open so the MIT Mysore campus entrance shines, with clickable hardware inset */}
          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end min-h-[140px] lg:min-h-[340px]">
            <a
              href="#architecture"
              className="group w-full max-w-[272px] rounded-xl overflow-hidden border border-white/85 bg-white/95 backdrop-blur-md shadow-md hover:shadow-lg transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700"
            >
              {!imgError && (
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src="/src/assets/images/hero_smartwash_unit_1796459931950.jpg"
                    alt="SmartWash wall-mounted automation controller installed above stainless solenoid valve piping"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
              )}
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    SmartWash Retrofit Unit
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Inspect hardware kit &amp; ₹4,850 BOM
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-cyan-800 shrink-0" aria-hidden="true" />
              </div>
            </a>
          </div>
        </div>

        {/* Full-width 4-column benchmark strip below hero split */}
        <div className="mt-8 bg-white/94 backdrop-blur-md border border-white/85 rounded-xl p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 shadow-sm">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
              4-in-1
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">Integrated Hygiene Cycle</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Flush, floor spray, odour mist &amp; staff alert
            </p>
          </div>

          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
              ₹4,850
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">Prototype Build Cost</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Fits ₹4,000–6,000 campus kit budget
            </p>
          </div>

          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
              3 sec
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">Post-Exit Actuation Delay</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Deterministic ESP32 state-machine trigger
            </p>
          </div>

          <div>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
              0 Cameras
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">Privacy-Safe Sensing</p>
            <p className="mt-0.5 text-xs text-slate-600">
              PIR, ultrasonic, MQ-135 gas &amp; moisture only
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
