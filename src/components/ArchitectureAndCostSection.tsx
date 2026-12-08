import React, { useState } from 'react';
import { Cpu } from 'lucide-react';
import { BOM_ITEMS } from '../data/smartwashData';

export const ArchitectureAndCostSection: React.FC = () => {
  const [kitImgError, setKitImgError] = useState(false);
  const [wiringMode, setWiringMode] = useState<'PHOTO' | 'DIAGRAM'>('PHOTO');
  const totalBom = BOM_ITEMS.reduce((acc, item) => acc + item.qty * item.unitCostInr, 0);

  return (
    <section
      id="architecture"
      className="relative overflow-hidden py-14 lg:py-18 bg-gradient-to-br from-[#F8FAFC] via-[#F2F6FA] to-[#EBF2F7] border-b border-slate-200"
    >
      {/* Subtle PCB Trace & Node Pad Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <svg className="w-full h-full opacity-[0.32]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="pcb-trace-pattern" width="120" height="120" patternUnits="userSpaceOnUse">
              <path
                d="M0 30 H40 L55 45 H120 M0 90 H75 L90 75 H120 M30 0 V40 L45 55 V120"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <circle cx="40" cy="30" r="2.5" fill="#94A3B8" />
              <circle cx="90" cy="75" r="2.5" fill="#0E7490" fillOpacity="0.45" />
              <circle cx="45" cy="55" r="2.5" fill="#94A3B8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#pcb-trace-pattern)" />
        </svg>
        <div className="absolute bottom-0 left-1/4 w-[480px] h-[360px] rounded-full bg-slate-300/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 1. System Architecture: Input -> Process -> Output */}
        <div>
          <div className="max-w-2xl mb-8">
            <p className="text-sm font-medium text-cyan-800 mb-2">
              System Architecture · 3-Layer Stack
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              From Sensor Input to Deterministic Actuation
            </h2>
            <p className="mt-2 text-slate-600">
              Four hygiene functions integrated into one usage-based ESP32 unit rather than four
              isolated commercial gadgets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-cyan-800 mb-2">01. Sensing Layer</p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Non-Intrusive Environmental Input
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                PIR + ultrasonic sensors detect presence without cameras. MQ-135 samples ammonia and
                odour gases, DHT22 tracks humidity, and a capacitive strip checks floor wetness.
              </p>
              <p className="mt-4 pt-3 border-t border-slate-200 font-mono text-xs text-slate-500">
                PIR · Ultrasonic · MQ-135 · DHT22 · Moisture
              </p>
            </div>

            <div className="bg-[#0B1E36] text-white rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-cyan-300 mb-2">
                02. Control Layer
              </p>
              <h3 className="font-display text-lg font-bold">
                ESP32 Usage-Based State Machine
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Runs locally on the ESP32: detect visit, wait for exit, open flush solenoid, trigger
                floor spray if dry, fire mist only when MQ-135 exceeds limit, and push Wi-Fi logs.
              </p>
              <p className="mt-4 pt-3 border-t border-slate-700 font-mono text-xs text-cyan-200">
                ESP32-WROOM-32 · 4-Ch Opto Relay · Local NVS
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-cyan-800 mb-2">
                03. Actuation Layer
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Calibrated Cleaning &amp; Alerts
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Energizes a 12V brass solenoid flush valve, mini diaphragm floor-spray pump, 5V
                ultrasonic fragrance unit, and dispatches real-time &ldquo;Clean Now&rdquo; alerts.
              </p>
              <p className="mt-4 pt-3 border-t border-slate-200 font-mono text-xs text-slate-500">
                12V Valve · Spray Pump · Mist Unit · Staff Alert
              </p>
            </div>
          </div>
        </div>

        {/* 2. Connected Hardware Assembly & Bill of Materials (BOM) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
              <span className="text-xs font-semibold text-slate-800">
                Hardware Wiring &amp; Operation
              </span>
              <div
                role="group"
                aria-label="Hardware wiring view selector"
                className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-md"
              >
                <button
                  type="button"
                  onClick={() => setWiringMode('PHOTO')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    wiringMode === 'PHOTO'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Wired Assembly
                </button>
                <button
                  type="button"
                  onClick={() => setWiringMode('DIAGRAM')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    wiringMode === 'DIAGRAM'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Pinout &amp; Signal Flow
                </button>
              </div>
            </div>

            {wiringMode === 'PHOTO' ? (
              <div className="relative aspect-[4/3] bg-slate-100">
                {!kitImgError ? (
                  <img
                    src="/src/assets/images/connected_smartwash_wiring_1796751367595.jpg"
                    alt="Connected SmartWash hardware bench showing ESP32 wired to 4-channel relay, 12V-to-5V buck converter, 12V water solenoid valve, spray pump, mist atomizer, motion sensor, and MQ-135 air quality sensor"
                    referrerPolicy="no-referrer"
                    onError={() => setKitImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-800 text-white text-center">
                    <Cpu className="w-8 h-8 text-cyan-400 mb-2" />
                    <p className="font-display font-semibold">Connected ESP32 Hardware Bench</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#0B1E36] aspect-[4/3] p-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 460 330"
                  className="w-full h-full select-none"
                  role="img"
                  aria-label="SmartWash wiring diagram showing power, sensors, ESP32, 4-channel relay, and actuators"
                >
                  {/* Power Supply & Buck Rail */}
                  <rect x="16" y="16" width="128" height="46" rx="6" fill="#1E293B" stroke="#475569" />
                  <text x="80" y="36" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">
                    12V 3A SMPS
                  </text>
                  <text x="80" y="51" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    12V Rail + 5V Buck
                  </text>

                  {/* Sensors Column (Left) */}
                  <rect x="16" y="84" width="128" height="52" rx="6" fill="#1E293B" stroke="#0891B2" />
                  <text x="80" y="106" textAnchor="middle" fill="#67E8F9" fontSize="10.5" fontWeight="700">
                    PIR + Ultrasonic
                  </text>
                  <text x="80" y="122" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    GPIO 14 / 13 / 12
                  </text>

                  <rect x="16" y="152" width="128" height="52" rx="6" fill="#1E293B" stroke="#D97706" />
                  <text x="80" y="174" textAnchor="middle" fill="#FCD34D" fontSize="10.5" fontWeight="700">
                    MQ-135 Gas + DHT22
                  </text>
                  <text x="80" y="190" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    ADC GPIO 34 / GPIO 4
                  </text>

                  <rect x="16" y="220" width="128" height="52" rx="6" fill="#1E293B" stroke="#0891B2" />
                  <text x="80" y="242" textAnchor="middle" fill="#67E8F9" fontSize="10.5" fontWeight="700">
                    Floor Moisture Strip
                  </text>
                  <text x="80" y="258" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    ADC GPIO 35 (Safety)
                  </text>

                  {/* Central ESP32 + 4-Ch Relay */}
                  <rect x="176" y="72" width="112" height="104" rx="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.5" />
                  <text x="232" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                    ESP32-WROOM
                  </text>
                  <text x="232" y="120" textAnchor="middle" fill="#67E8F9" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    Local FSM + Wi-Fi
                  </text>
                  <text x="232" y="138" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
                    Detect -&gt; Wait -&gt; Actuate
                  </text>
                  <text x="232" y="156" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
                    Pushes Alerts to Staff
                  </text>

                  <rect x="176" y="196" width="112" height="86" rx="8" fill="#172554" stroke="#60A5FA" strokeWidth="1.3" />
                  <text x="232" y="220" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                    4-Ch Opto Relay
                  </text>
                  <text x="232" y="238" textAnchor="middle" fill="#BFDBFE" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    CH1: GPIO 26 (Valve)
                  </text>
                  <text x="232" y="253" textAnchor="middle" fill="#BFDBFE" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    CH2: GPIO 27 (Pump)
                  </text>
                  <text x="232" y="268" textAnchor="middle" fill="#BFDBFE" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    CH3: GPIO 25 (Mist)
                  </text>

                  {/* Actuators Column (Right) */}
                  <rect x="318" y="84" width="126" height="52" rx="6" fill="#1E293B" stroke="#38BDF8" />
                  <text x="381" y="106" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
                    12V Solenoid Valve
                  </text>
                  <text x="381" y="122" textAnchor="middle" fill="#94A3B8" fontSize="9">
                    Auto Flush (4s)
                  </text>

                  <rect x="318" y="152" width="126" height="52" rx="6" fill="#1E293B" stroke="#38BDF8" />
                  <text x="381" y="174" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
                    12V Floor Spray Pump
                  </text>
                  <text x="381" y="190" textAnchor="middle" fill="#94A3B8" fontSize="9">
                    Nozzle Rinse (3s)
                  </text>

                  <rect x="318" y="220" width="126" height="52" rx="6" fill="#1E293B" stroke="#38BDF8" />
                  <text x="381" y="242" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
                    5V Mist Atomizer
                  </text>
                  <text x="381" y="258" textAnchor="middle" fill="#94A3B8" fontSize="9">
                    Odour-Triggered Burst
                  </text>

                  {/* Animated Signal & Power Wires */}
                  <path d="M144,39 L232,39 L232,72" fill="none" stroke="#EF4444" strokeWidth="1.8" className="animate-water-flow" />
                  <path d="M144,110 L176,110" fill="none" stroke="#22D3EE" strokeWidth="1.8" className="animate-water-flow" />
                  <path d="M144,178 L160,178 L160,126 L176,126" fill="none" stroke="#F59E0B" strokeWidth="1.8" className="animate-water-flow" />
                  <path d="M144,246 L166,246 L166,144 L176,144" fill="none" stroke="#22D3EE" strokeWidth="1.8" className="animate-water-flow" />
                  <path d="M232,176 L232,196" fill="none" stroke="#60A5FA" strokeWidth="2" className="animate-water-flow" />
                  <path d="M288,216 L304,216 L304,110 L318,110" fill="none" stroke="#38BDF8" strokeWidth="1.8" className="animate-water-flow" />
                  <path d="M288,236 L308,236 L308,178 L318,178" fill="none" stroke="#38BDF8" strokeWidth="1.8" className="animate-water-flow" />
                  <path d="M288,256 L318,256" fill="none" stroke="#38BDF8" strokeWidth="1.8" className="animate-water-flow" />

                  <text x="230" y="312" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
                    Inputs (5V/3.3V) -&gt; ESP32 Logic -&gt; Opto-Isolated Relays -&gt; 12V/5V Actuators
                  </text>
                </svg>
              </div>
            )}

            <div className="p-5 border-t border-slate-200">
              <h3 className="font-display text-base font-bold text-slate-900">
                How It Connects &amp; Operates
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                <li>
                  · <strong>Power:</strong> 12V adapter drives valve &amp; pump; buck converter steps
                  down to 5V for ESP32 &amp; sensors
                </li>
                <li>
                  · <strong>Sensing:</strong> PIR motion &amp; MQ-135 gas feed ESP32 GPIO/ADC inside
                  the sealed IP65 hub
                </li>
                <li>
                  · <strong>Actuation:</strong> ESP32 triggers 4-Ch Relay (R1 Valve, R2 Pump, R3
                  Mist) after user exits
                </li>
                <li>
                  · <strong>Safety:</strong> Low-voltage isolation, manual flush bypass, and zero
                  cameras
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Prototype Bill of Materials (BOM)
                </h3>
                <p className="text-xs text-slate-500">
                  Campus prototype estimate: ₹4,000–6,000 per complete 4-in-1 bay unit
                </p>
              </div>
              <span className="font-mono text-sm font-bold text-cyan-900">
                Total: ₹{totalBom.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Hardware Component</th>
                    <th className="py-2.5 px-4">Specification</th>
                    <th className="py-2.5 px-4 text-right">Est. Cost (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {BOM_ITEMS.map((item) => (
                    <tr key={item.part} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-medium text-slate-900">{item.part}</td>
                      <td className="py-2.5 px-4 text-slate-600 font-mono text-xs">{item.spec}</td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-900">
                        ₹{item.unitCostInr.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 3. Market & Competition Study */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="font-display text-base font-bold text-slate-900">
              Market Comparison &amp; MIT Mysore Pilot Fit
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Why one integrated usage-based kit outperforms manual rounds and fragmented hardware
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Criteria</th>
                  <th className="py-3 px-5">Existing Manual Rounds</th>
                  <th className="py-3 px-5">Separate Commercial Units</th>
                  <th className="py-3 px-5 text-cyan-900 bg-cyan-50/70">SmartWash 4-in-1 Kit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-slate-900">Cost &amp; Setup</td>
                  <td className="py-3.5 px-5">Recurring labour overhead without usage insight</td>
                  <td className="py-3.5 px-5">
                    Separate flush valve + timed dispenser units raise hardware &amp; wiring cost
                  </td>
                  <td className="py-3.5 px-5 font-medium text-slate-900 bg-cyan-50/35">
                    One compact campus build (₹4,000–6,000 prototype)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-slate-900">Speed &amp; Ease</td>
                  <td className="py-3.5 px-5">Fixed schedules; mess waits until next round</td>
                  <td className="py-3.5 px-5">Each device calibrated and serviced separately</td>
                  <td className="py-3.5 px-5 font-medium text-slate-900 bg-cyan-50/35">
                    Plug-in retrofit kit; reacts within 3 seconds of exit
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-slate-900">Local Campus Fit</td>
                  <td className="py-3.5 px-5">Zero telemetry on traffic, odour, or water use</td>
                  <td className="py-3.5 px-5">Generic single-function hardware, limited support</td>
                  <td className="py-3.5 px-5 font-medium text-slate-900 bg-cyan-50/35">
                    Engineered for MIT Mysore boys&apos; &amp; girls&apos; washrooms
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
