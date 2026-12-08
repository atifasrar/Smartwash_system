import React from 'react';
import { Briefcase, Code2, Lightbulb } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/smartwashData';

interface TeamAndFooterProps {
  onOperateClick: () => void;
}

export const TeamAndFooter: React.FC<TeamAndFooterProps> = ({ onOperateClick }) => {
  const icons = [Code2, Lightbulb, Briefcase];

  return (
    <>
      <section
        id="team"
        className="relative overflow-hidden py-14 lg:py-18 bg-gradient-to-br from-white via-[#F3F8FB] to-[#E8F1F6]"
      >
        {/* Architectural Diagonal Facet Background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <svg
            viewBox="0 0 1440 640"
            preserveAspectRatio="none"
            className="w-full h-full opacity-[0.45]"
          >
            <polygon points="0,0 620,0 380,640 0,640" fill="#F8FAFC" />
            <polygon points="960,0 1440,0 1440,420 1120,640" fill="#E2EEF5" />
            <line x1="620" y1="0" x2="380" y2="640" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="960" y1="0" x2="1120" y2="640" stroke="#CBD5E1" strokeWidth="1" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-medium text-cyan-800 mb-2">
                Think MIT Pitchfest · Project Team
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Built by MIT Mysore Students Who Use These Facilities Daily
              </h2>
            </div>

            <button
              type="button"
              onClick={onOperateClick}
              className="px-4 py-2 text-sm font-semibold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              Return to Live Simulator
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEAM_MEMBERS.map((member, idx) => {
              const Icon = icons[idx % icons.length];
              return (
                <div
                  key={member.name}
                  className="border border-slate-200 rounded-xl p-6 bg-white/95 backdrop-blur-sm shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#0B1E36] text-white flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900">{member.name}</h3>
                    <p className="text-sm font-medium text-cyan-800 mt-0.5">{member.role}</p>

                    <p className="mt-3 text-sm font-medium text-slate-800">{member.focus}</p>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">{member.details}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 bg-[#0B1E36] text-white rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-cyan-300 tracking-wide">
                Campus Rollout Roadmap
              </p>
              <h3 className="font-display text-xl font-bold mt-1">
                Pilot Washroom → MIT Mysore Blocks → Colleges, Hostels &amp; Offices
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
                Clear division of execution: Atif on ESP32 firmware and relay hardware, Sankith on
                3D enclosure and dashboard UX, and Vaishak on campus cost validation and pilot
                rollout.
              </p>
            </div>
            <div className="text-xs text-slate-300 font-mono shrink-0">
              Maharaja Institute of Technology Mysore
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800 bg-[#0B1E36] py-8 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm text-white">SmartWash</span>
            <span aria-hidden="true">·</span>
            <span>Automated Washroom Hygiene &amp; Care System</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#overview" className="hover:text-white transition-colors">
              Overview
            </a>
            <a href="#simulator" className="hover:text-white transition-colors">
              Live Simulator
            </a>
            <a href="#access-roles" className="hover:text-white transition-colors">
              Access Roles
            </a>
            <a href="#architecture" className="hover:text-white transition-colors">
              Architecture &amp; BOM
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
