import React from 'react';
import { CyclePhase, FixtureType, HardwareNodeId, SensorReadings } from '../types/smartwash';

interface IsometricBaySchematicProps {
  readings: SensorReadings;
  phase: CyclePhase;
  fixtureType: FixtureType;
  odourThresholdPpm: number;
  moistureAlertPct: number;
  selectedNodeId: HardwareNodeId;
  onSelectNode: (id: HardwareNodeId) => void;
}

const STALL_NODE_POSITIONS: { id: HardwareNodeId; x: number; y: number; label: string }[] = [
  { id: 1, x: 350, y: 122, label: 'Presence sensor' },
  { id: 2, x: 425, y: 212, label: 'Flush valve' },
  { id: 3, x: 185, y: 245, label: 'Floor spray' },
  { id: 4, x: 300, y: 100, label: 'Odour sensor' },
  { id: 5, x: 465, y: 165, label: 'Fragrance unit' },
  { id: 6, x: 145, y: 185, label: 'ESP32 hub' },
];

const URINAL_NODE_POSITIONS: { id: HardwareNodeId; x: number; y: number; label: string }[] = [
  { id: 1, x: 416, y: 122, label: 'Presence sensor' },
  { id: 2, x: 348, y: 120, label: 'Flush manifold' },
  { id: 3, x: 356, y: 288, label: 'Floor spray' },
  { id: 4, x: 284, y: 92, label: 'Odour sensor' },
  { id: 5, x: 478, y: 162, label: 'Fragrance unit' },
  { id: 6, x: 145, y: 185, label: 'ESP32 hub' },
];

// Isometric right-wall y helper: origin (315, 65), slope dy/dx = +0.5795
function rightWallY(x: number, offsetY: number): number {
  return 65 + (x - 315) * 0.5795 + offsetY;
}

// Isometric left-wall y helper: origin (315, 65), slope dy/dx = -0.5814 going left
function leftWallY(x: number, offsetY: number): number {
  return 65 + (315 - x) * 0.5814 + offsetY;
}

export const IsometricBaySchematic: React.FC<IsometricBaySchematicProps> = ({
  readings,
  phase,
  fixtureType,
  odourThresholdPpm,
  moistureAlertPct,
  selectedNodeId,
  onSelectNode,
}) => {
  const highOdour = readings.mq135Ppm >= odourThresholdPpm;
  const wetFloorAlert = readings.floorMoisturePct >= moistureAlertPct;
  const isBoysCombined = fixtureType === 'URINAL_BAY';
  const nodePositions = isBoysCombined ? URINAL_NODE_POSITIONS : STALL_NODE_POSITIONS;

  return (
    <div className="bg-[#0B1E36] rounded-xl p-4 sm:p-5 text-white flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div>
          <p className="text-xs font-medium text-cyan-300 tracking-wide">
            Interactive Prototype Twin ·{' '}
            {isBoysCombined
              ? 'Boys Washroom (3 Urinals + 1 Western Toilet)'
              : '3D Isometric Western Toilet Stall'}
          </p>
          <p className="text-xs text-slate-300 mt-0.5">
            Click any numbered node (1–6) to inspect wiring &amp; manually test hardware
          </p>
        </div>

        <div className="font-mono text-xs px-2.5 py-1 rounded bg-slate-900/90 border border-slate-700 text-slate-100">
          FSM: {phase.replace('_', ' ')}
        </div>
      </div>

      <div className="relative w-full aspect-[4/3] max-h-[380px] mx-auto">
        <svg
          viewBox="0 0 600 440"
          className="w-full h-full select-none"
          role="img"
          aria-label={`Interactive isometric ${
            isBoysCombined ? 'boys washroom with urinals and one western toilet' : 'western toilet stall'
          } diagram showing 6 SmartWash hardware components`}
        >
          <defs>
            <linearGradient id="floorTileGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="waterTint" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="woodDividerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B47238" />
              <stop offset="100%" stopColor="#7C4A21" />
            </linearGradient>
            <radialGradient id="mistCloud" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#67E8F9" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="odourCloud" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Back Left Wall */}
          <polygon
            points="100,190 315,65 315,215 100,340"
            fill="#94A3B8"
            stroke="#475569"
            strokeWidth="1.5"
          />
          {/* Back Right Wall */}
          <polygon
            points="315,65 510,178 510,328 315,215"
            fill={isBoysCombined ? '#F1F5F9' : '#CBD5E1'}
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Subtle tile courses on right wall in Boys Washroom */}
          {isBoysCombined && (
            <g stroke="#CBD5E1" strokeWidth="0.75">
              {[25, 50, 75, 100, 125].map((off) => (
                <line key={off} x1="315" y1={65 + off} x2="510" y2={178 + off} />
              ))}
            </g>
          )}

          {/* Floor Slab */}
          <polygon
            points="100,340 315,215 510,328 295,425"
            fill="url(#floorTileGrad)"
            stroke="#64748B"
            strokeWidth="1.5"
          />

          {/* Floor Grid Lines for isometric depth */}
          <line x1="154" y1="308" x2="349" y2="401" stroke="#94A3B8" strokeWidth="0.8" />
          <line x1="208" y1="277" x2="403" y2="370" stroke="#94A3B8" strokeWidth="0.8" />
          <line x1="262" y1="246" x2="457" y2="339" stroke="#94A3B8" strokeWidth="0.8" />
          <line x1="149" y1="361" x2="364" y2="243" stroke="#94A3B8" strokeWidth="0.8" />
          <line x1="198" y1="382" x2="413" y2="271" stroke="#94A3B8" strokeWidth="0.8" />
          <line x1="247" y1="404" x2="462" y2="300" stroke="#94A3B8" strokeWidth="0.8" />

          {/* Wet floor visual zone if moisture > threshold or spraying */}
          {(wetFloorAlert || readings.pumpActive) && (
            <polygon
              points={
                isBoysCombined
                  ? '215,295 330,224 472,306 355,375'
                  : '180,315 320,245 430,312 290,382'
              }
              fill="url(#waterTint)"
              className="transition-opacity duration-300"
            />
          )}

          {/* Floor Drain */}
          <polygon points="295,385 316,374 334,384 313,395" fill="#475569" />

          {isBoysCombined ? (
            /* ================= BOYS WASHROOM: 1 WESTERN TOILET (LEFT) + 3 URINALS (RIGHT) ================= */
            <g>
              {/* --- LEFT SIDE: ENCLOSED WESTERN TOILET CUBICLE --- */}
              {/* Privacy Cubicle Partition separating Western Toilet from ESP32 hub */}
              <polygon
                points={`208,${leftWallY(208, 22)} 248,${leftWallY(208, 45)} 248,${leftWallY(208, 152)} 208,${leftWallY(208, 129)}`}
                fill="url(#woodDividerGrad)"
                stroke="#5C3415"
                strokeWidth="1.2"
              />

              {/* Western Toilet Cistern against Back-Left Wall */}
              <polygon
                points="232,170 264,151 264,194 232,213"
                fill="#E2E8F0"
                stroke="#64748B"
                strokeWidth="1.1"
              />
              <polygon
                points="232,170 264,151 280,160 248,179"
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth="1.1"
              />
              <polygon
                points="248,179 280,160 280,203 248,222"
                fill="#F8FAFC"
                stroke="#64748B"
                strokeWidth="1.1"
              />
              {/* Chrome cistern push-button / solenoid feed */}
              <line
                x1="264"
                y1="156"
                x2="342"
                y2={rightWallY(342, 40)}
                stroke={readings.solenoidActive ? '#38BDF8' : '#64748B'}
                strokeWidth="2"
                strokeDasharray={readings.solenoidActive ? '4 3' : undefined}
              />

              {/* Western Toilet Pedestal Base */}
              <path
                d="M254,218 L286,236 L282,258 L250,240 Z"
                fill="#CBD5E1"
                stroke="#64748B"
                strokeWidth="1.1"
              />
              {/* Western Toilet Bowl Outer Rim (angled forward-right) */}
              <ellipse
                cx="274"
                cy="228"
                rx="20"
                ry="12"
                transform="rotate(28 274 228)"
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth="1.3"
              />
              {/* Seat Ring */}
              <ellipse
                cx="274"
                cy="226"
                rx="16"
                ry="9.5"
                transform="rotate(28 274 226)"
                fill="#F1F5F9"
                stroke="#94A3B8"
                strokeWidth="1"
              />
              {/* Inner Water Bowl */}
              <ellipse
                cx="274"
                cy="227"
                rx="11"
                ry="6"
                transform="rotate(28 274 227)"
                fill={readings.solenoidActive ? '#38BDF8' : '#BAE6FD'}
                stroke="#0284C7"
                strokeWidth="1"
              />
              {readings.solenoidActive && (
                <ellipse
                  cx="274"
                  cy="227"
                  rx="11"
                  ry="6"
                  transform="rotate(28 274 227)"
                  fill="#38BDF8"
                  fillOpacity="0.6"
                  className="animate-spray-pulse"
                />
              )}

              {/* --- RIGHT SIDE: 3 WALL-MOUNTED URINALS + WOOD PRIVACY DIVIDERS --- */}
              <line
                x1="344"
                y1={rightWallY(344, 40)}
                x2="478"
                y2={rightWallY(478, 40)}
                stroke={readings.solenoidActive ? '#0284C7' : '#64748B'}
                strokeWidth="3.5"
              />

              {[340, 391, 442, 493].map((dx, idx) => {
                const topY = rightWallY(dx, 32);
                const botY = topY + 76;
                const outX = dx - 28;
                const outTopY = topY + 16;
                const outBotY = botY + 16;
                return (
                  <g key={`div-${idx}`}>
                    <polygon
                      points={`${dx},${topY} ${outX},${outTopY} ${outX},${outBotY} ${dx},${botY}`}
                      fill="url(#woodDividerGrad)"
                      stroke="#5C3415"
                      strokeWidth="1.2"
                    />
                    <rect x={dx - 4} y={topY + 10} width="5" height="5" fill="#0F172A" />
                    <rect x={dx - 4} y={botY - 16} width="5" height="5" fill="#0F172A" />
                  </g>
                );
              })}

              {[366, 417, 468].map((ux, idx) => {
                const topPipeY = rightWallY(ux, 40);
                const bowlTopY = rightWallY(ux, 56);
                return (
                  <g key={`urinal-${idx}`}>
                    <line
                      x1={ux}
                      y1={topPipeY}
                      x2={ux}
                      y2={bowlTopY}
                      stroke={readings.solenoidActive ? '#38BDF8' : '#94A3B8'}
                      strokeWidth="2.5"
                    />
                    <circle cx={ux} cy={topPipeY + 7} r="3" fill="#475569" />

                    <path
                      d={`M${ux - 10},${bowlTopY} Q${ux},${bowlTopY - 4} ${ux + 10},${bowlTopY + 8} L${ux + 9},${bowlTopY + 42} Q${ux},${bowlTopY + 54} ${ux - 10},${bowlTopY + 38} Z`}
                      fill="#FFFFFF"
                      stroke="#64748B"
                      strokeWidth="1.2"
                    />
                    <ellipse
                      cx={ux - 1}
                      cy={bowlTopY + 23}
                      rx="6"
                      ry="13"
                      fill="#E2E8F0"
                      stroke="#94A3B8"
                      strokeWidth="0.9"
                    />
                    <circle cx={ux - 1} cy={bowlTopY + 32} r="2" fill="#475569" />

                    {readings.solenoidActive && (
                      <g>
                        <line
                          x1={ux - 1}
                          y1={bowlTopY + 9}
                          x2={ux - 1}
                          y2={bowlTopY + 32}
                          stroke="#0284C7"
                          strokeWidth="3"
                          className="animate-water-flow"
                        />
                        <ellipse
                          cx={ux - 1}
                          cy={bowlTopY + 28}
                          rx="5"
                          ry="4"
                          fill="#38BDF8"
                          fillOpacity="0.65"
                          className="animate-spray-pulse"
                        />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Standing User Silhouette in front of middle urinal when OCCUPIED */}
              {readings.presenceDetected && (
                <g opacity="0.92">
                  <ellipse cx="384" cy="322" rx="20" ry="10" fill="#0E7490" fillOpacity="0.3" />
                  <circle cx="384" cy="240" r="13" fill="#0E7490" stroke="#FFFFFF" strokeWidth="1.5" />
                  <path
                    d="M368,304 C368,274 400,274 400,304 L396,322 L372,322 Z"
                    fill="#0E7490"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* 1. Presence Sensor mounted above urinals */}
              <g onClick={() => onSelectNode(1)} className="cursor-pointer">
                <rect
                  x="404"
                  y="130"
                  width="24"
                  height="16"
                  rx="3"
                  fill="#0F172A"
                  stroke={readings.presenceDetected ? '#22D3EE' : '#64748B'}
                  strokeWidth="1.5"
                />
                <circle cx="411" cy="138" r="3" fill={readings.presenceDetected ? '#22D3EE' : '#475569'} />
                <circle cx="421" cy="138" r="3" fill={readings.presenceDetected ? '#22D3EE' : '#475569'} />
                {readings.presenceDetected && (
                  <polygon
                    points="416,146 358,302 410,324"
                    fill="#22D3EE"
                    fillOpacity="0.16"
                    stroke="#22D3EE"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                )}
              </g>

              {/* 2. 12V Solenoid Flush Manifold Valve */}
              <g onClick={() => onSelectNode(2)} className="cursor-pointer">
                <rect
                  x="338"
                  y={rightWallY(344, 32)}
                  width="20"
                  height="16"
                  rx="2"
                  fill={readings.solenoidActive ? '#0284C7' : '#B45309'}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              </g>

              {/* 3. Floor Spray Rail running under Western Toilet & Urinals */}
              <g onClick={() => onSelectNode(3)} className="cursor-pointer">
                <line x1="252" y1="264" x2="322" y2="224" stroke="#334155" strokeWidth="4" />
                <line x1="322" y1="224" x2="495" y2="324" stroke="#334155" strokeWidth="4" />
                {[
                  { nx: 288, ny: 244, dx: 22, dy: 26 },
                  { nx: 362, ny: 247, dx: -40, dy: 26 },
                  { nx: 416, ny: 278, dx: -40, dy: 26 },
                  { nx: 466, ny: 307, dx: -40, dy: 26 },
                ].map((noz, idx) => (
                  <g key={idx}>
                    <circle cx={noz.nx} cy={noz.ny} r="3.5" fill="#F59E0B" />
                    {readings.pumpActive && (
                      <g className="animate-spray-pulse">
                        <line
                          x1={noz.nx}
                          y1={noz.ny}
                          x2={noz.nx + noz.dx}
                          y2={noz.ny + noz.dy}
                          stroke="#38BDF8"
                          strokeWidth="2"
                          strokeDasharray="3 3"
                        />
                        <ellipse
                          cx={noz.nx + noz.dx}
                          cy={noz.ny + noz.dy}
                          rx="13"
                          ry="6.5"
                          fill="#38BDF8"
                          fillOpacity="0.32"
                        />
                      </g>
                    )}
                  </g>
                ))}
              </g>

              {/* 4. MQ-135 Odour & DHT22 Sensor */}
              <g onClick={() => onSelectNode(4)} className="cursor-pointer">
                <rect
                  x="273"
                  y="98"
                  width="22"
                  height="18"
                  rx="3"
                  fill="#1E293B"
                  stroke={highOdour ? '#F59E0B' : '#94A3B8'}
                  strokeWidth="1.5"
                />
                <circle cx="284" cy="107" r="4.5" fill={highOdour ? '#F59E0B' : '#64748B'} />
                {highOdour && (
                  <circle cx="305" cy="145" r="34" fill="url(#odourCloud)" className="animate-spray-pulse" />
                )}
              </g>

              {/* 5. Fragrance Ultrasonic Mist Unit */}
              <g onClick={() => onSelectNode(5)} className="cursor-pointer">
                <polygon
                  points="462,162 490,178 490,212 462,196"
                  fill="#FFFFFF"
                  stroke={readings.mistActive ? '#22D3EE' : '#64748B'}
                  strokeWidth="1.5"
                />
                <polygon points="462,162 476,154 504,170 490,178" fill="#E2E8F0" stroke="#64748B" />
                {readings.mistActive && (
                  <g className="animate-spray-pulse">
                    <circle cx="442" cy="192" r="36" fill="url(#mistCloud)" />
                    <circle cx="414" cy="204" r="26" fill="url(#mistCloud)" />
                  </g>
                )}
              </g>
            </g>
          ) : (
            /* ================= DEDICATED WESTERN TOILET STALL ================= */
            <g>
              {/* Cistern */}
              <polygon points="355,175 405,204 405,252 355,223" fill="#F8FAFC" stroke="#64748B" />
              <polygon points="355,175 375,163 425,192 405,204" fill="#FFFFFF" stroke="#64748B" />
              <polygon points="405,204 425,192 425,240 405,252" fill="#E2E8F0" stroke="#64748B" />
              {/* Pedestal Bowl Base */}
              <polygon points="325,246 375,274 375,305 325,277" fill="#F1F5F9" stroke="#64748B" />
              <polygon points="375,274 415,251 415,282 375,305" fill="#CBD5E1" stroke="#64748B" />
              {/* Western Oval Seat & Rim */}
              <ellipse
                cx="364"
                cy="245"
                rx="28"
                ry="16"
                transform="rotate(-26 364 245)"
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth="1.4"
              />
              <ellipse
                cx="364"
                cy="243"
                rx="23"
                ry="13"
                transform="rotate(-26 364 243)"
                fill="#F8FAFC"
                stroke="#94A3B8"
                strokeWidth="1"
              />
              <ellipse
                cx="364"
                cy="244"
                rx="16"
                ry="9"
                transform="rotate(-26 364 244)"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="1.2"
              />

              {readings.presenceDetected && (
                <g opacity="0.92">
                  <ellipse cx="295" cy="312" rx="22" ry="11" fill="#0E7490" fillOpacity="0.28" />
                  <circle cx="295" cy="242" r="14" fill="#0E7490" stroke="#FFFFFF" strokeWidth="1.5" />
                  <path
                    d="M276,296 C276,270 314,270 314,296 L310,312 L280,312 Z"
                    fill="#0E7490"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* 1. Presence Sensor */}
              <g onClick={() => onSelectNode(1)} className="cursor-pointer">
                <rect
                  x="338"
                  y="128"
                  width="24"
                  height="18"
                  rx="3"
                  fill="#0F172A"
                  stroke={readings.presenceDetected ? '#22D3EE' : '#64748B'}
                  strokeWidth="1.5"
                />
                <circle cx="345" cy="137" r="3.5" fill={readings.presenceDetected ? '#22D3EE' : '#475569'} />
                <circle cx="355" cy="137" r="3.5" fill={readings.presenceDetected ? '#22D3EE' : '#475569'} />
                {readings.presenceDetected && (
                  <polygon
                    points="350,146 270,285 335,315"
                    fill="#22D3EE"
                    fillOpacity="0.16"
                    stroke="#22D3EE"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                )}
              </g>

              {/* 2. Solenoid Flush Valve */}
              <g onClick={() => onSelectNode(2)} className="cursor-pointer">
                <rect
                  x="410"
                  y="214"
                  width="22"
                  height="18"
                  rx="2"
                  fill={readings.solenoidActive ? '#0284C7' : '#B45309'}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <line x1="410" y1="223" x2="395" y2="232" stroke="#475569" strokeWidth="3" />
                {readings.solenoidActive && (
                  <g>
                    <path
                      d="M394,232 Q378,234 368,242"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="4"
                      className="animate-water-flow"
                    />
                    <ellipse
                      cx="364"
                      cy="244"
                      rx="16"
                      ry="8"
                      transform="rotate(-26 364 244)"
                      fill="#38BDF8"
                      fillOpacity="0.65"
                      className="animate-spray-pulse"
                    />
                  </g>
                )}
              </g>

              {/* 3. Floor Spray Rail */}
              <g onClick={() => onSelectNode(3)} className="cursor-pointer">
                <line x1="125" y1="305" x2="255" y2="230" stroke="#334155" strokeWidth="4" />
                {[
                  { nx: 155, ny: 288 },
                  { nx: 195, ny: 265 },
                  { nx: 235, ny: 242 },
                ].map((noz, idx) => (
                  <g key={idx}>
                    <circle cx={noz.nx} cy={noz.ny} r="3.5" fill="#F59E0B" />
                    {readings.pumpActive && (
                      <g className="animate-spray-pulse">
                        <line
                          x1={noz.nx}
                          y1={noz.ny}
                          x2={noz.nx + 42}
                          y2={noz.ny + 28}
                          stroke="#38BDF8"
                          strokeWidth="2"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1={noz.nx}
                          y1={noz.ny}
                          x2={noz.nx + 56}
                          y2={noz.ny + 18}
                          stroke="#7DD3FC"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                        <ellipse
                          cx={noz.nx + 52}
                          cy={noz.ny + 24}
                          rx="14"
                          ry="7"
                          fill="#38BDF8"
                          fillOpacity="0.32"
                        />
                      </g>
                    )}
                  </g>
                ))}
              </g>

              {/* 4. MQ-135 Odour & DHT22 Sensor */}
              <g onClick={() => onSelectNode(4)} className="cursor-pointer">
                <rect
                  x="286"
                  y="108"
                  width="22"
                  height="18"
                  rx="3"
                  fill="#1E293B"
                  stroke={highOdour ? '#F59E0B' : '#94A3B8'}
                  strokeWidth="1.5"
                />
                <circle cx="297" cy="117" r="4.5" fill={highOdour ? '#F59E0B' : '#64748B'} />
                {highOdour && (
                  <circle cx="297" cy="148" r="34" fill="url(#odourCloud)" className="animate-spray-pulse" />
                )}
              </g>

              {/* 5. Fragrance Ultrasonic Mist Unit */}
              <g onClick={() => onSelectNode(5)} className="cursor-pointer">
                <polygon
                  points="446,168 474,184 474,218 446,202"
                  fill="#FFFFFF"
                  stroke={readings.mistActive ? '#22D3EE' : '#64748B'}
                  strokeWidth="1.5"
                />
                <polygon points="446,168 460,160 488,176 474,184" fill="#E2E8F0" stroke="#64748B" />
                {readings.mistActive && (
                  <g className="animate-spray-pulse">
                    <circle cx="430" cy="195" r="36" fill="url(#mistCloud)" />
                    <circle cx="405" cy="205" r="26" fill="url(#mistCloud)" />
                  </g>
                )}
              </g>
            </g>
          )}

          {/* 6. ESP32 Control Hub (IP65 Wall Box) */}
          <g onClick={() => onSelectNode(6)} className="cursor-pointer">
            <polygon
              points="126,198 164,176 164,226 126,248"
              fill="#0F172A"
              stroke={selectedNodeId === 6 ? '#22D3EE' : '#334155'}
              strokeWidth="2"
            />
            <rect x="136" y="198" width="16" height="22" rx="2" fill="#065F46" transform="skewY(-29)" />
            <path
              d={isBoysCombined ? 'M164,205 L273,107' : 'M164,205 L286,118'}
              fill="none"
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <path
              d={isBoysCombined ? 'M164,214 L404,138' : 'M164,214 L338,137'}
              fill="none"
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <path d="M145,238 L145,292" fill="none" stroke="#334155" strokeWidth="1.5" />
          </g>

          {/* Numbered Interactive Badges 1..6 */}
          {nodePositions.map((node) => {
            const isSelected = selectedNodeId === node.id;
            return (
              <g
                key={node.id}
                onClick={() => onSelectNode(node.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Select node ${node.id}: ${node.label}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isSelected ? 14 : 12}
                  fill={isSelected ? '#06B6D4' : '#F59E0B'}
                  stroke="#0B1E36"
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#0B1E36"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Clean Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-700/80">
        {nodePositions.map((node) => {
          const isSelected = selectedNodeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectNode(node.id)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                  : 'bg-slate-900/50 text-slate-300 border border-transparent hover:bg-slate-800/80'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-[11px] font-bold shrink-0 ${
                  isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-amber-400 text-slate-950'
                }`}
              >
                {node.id}
              </span>
              <span className="truncate">{node.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
