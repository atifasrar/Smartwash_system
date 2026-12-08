import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Droplets,
  Hand,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wind,
} from 'lucide-react';
import { HARDWARE_NODES } from '../data/smartwashData';
import {
  BayId,
  CyclePhase,
  FixtureType,
  HardwareNodeId,
  ThresholdConfig,
  WashroomBay,
} from '../types/smartwash';
import { IsometricBaySchematic } from './IsometricBaySchematic';

export interface TelemetryPoint {
  mq135: number;
  moisture: number;
}

export interface JudgeMilestones {
  ranCycle: boolean;
  testedFault: boolean;
  clearedAlert: boolean;
}

interface InteractiveOperationsLabProps {
  bays: WashroomBay[];
  activeBayId: BayId;
  onSelectBay: (id: BayId) => void;
  onChangeFixtureType: (bayId: BayId, fixtureType: FixtureType) => void;
  thresholds: ThresholdConfig;
  telemetryHistory: TelemetryPoint[];
  milestones: JudgeMilestones;
  onJumpToStaffQueue: () => void;
  onSimulateFullVisit: (bayId: BayId) => void;
  onSimulateWaveDemo: (bayId: BayId) => void;
  onInjectOdourSpike: (bayId: BayId) => void;
  onInjectWetFloor: (bayId: BayId) => void;
  onManualTrigger: (bayId: BayId, action: 'FLUSH' | 'SPRAY' | 'MIST' | 'STOP' | 'RESET') => void;
  onAdjustEnvironment: (
    bayId: BayId,
    patch: Partial<{ mq135Ppm: number; floorMoisturePct: number; humidityPct: number }>
  ) => void;
}

const FSM_STEPS: { phase: CyclePhase; label: string }[] = [
  { phase: 'IDLE', label: 'Idle' },
  { phase: 'OCCUPIED', label: 'Detect Visit' },
  { phase: 'EXIT_WAIT', label: 'Wait Exit' },
  { phase: 'FLUSHING', label: 'Auto Flush' },
  { phase: 'FLOOR_SPRAY', label: 'Floor Spray' },
  { phase: 'ODOUR_CHECK', label: 'Odour Check' },
  { phase: 'FRESHENING', label: 'Mist Burst' },
  { phase: 'LOGGING', label: 'Log & Alert' },
];

function buildSparklinePoints(values: number[], minVal: number, maxVal: number, width: number, height: number): string {
  if (values.length === 0) return '';
  const span = Math.max(1, maxVal - minVal);
  return values
    .map((v, i) => {
      const x = values.length === 1 ? width : (i / (values.length - 1)) * width;
      const clamped = Math.max(minVal, Math.min(maxVal, v));
      const y = height - ((clamped - minVal) / span) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const InteractiveOperationsLab: React.FC<InteractiveOperationsLabProps> = ({
  bays,
  activeBayId,
  onSelectBay,
  onChangeFixtureType,
  thresholds,
  telemetryHistory,
  milestones,
  onJumpToStaffQueue,
  onSimulateFullVisit,
  onSimulateWaveDemo,
  onInjectOdourSpike,
  onInjectWetFloor,
  onManualTrigger,
  onAdjustEnvironment,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<HardwareNodeId>(6);

  const activeBay = bays.find((b) => b.id === activeBayId) ?? bays[0];
  const selectedNode = HARDWARE_NODES.find((n) => n.id === selectedNodeId) ?? HARDWARE_NODES[5];
  const { readings } = activeBay;

  const isRunningCycle = activeBay.phase !== 'IDLE' && activeBay.phase !== 'EMERGENCY_STOP';
  const highOdour = readings.mq135Ppm >= thresholds.odourThresholdPpm;
  const wetFloor = readings.floorMoisturePct >= thresholds.moistureAlertPct;

  const handleNodeAction = (nodeId: HardwareNodeId) => {
    if (nodeId === 1) {
      onSimulateWaveDemo(activeBay.id);
    } else if (nodeId === 2) {
      onManualTrigger(activeBay.id, 'FLUSH');
    } else if (nodeId === 3) {
      onManualTrigger(activeBay.id, 'SPRAY');
    } else if (nodeId === 4) {
      onInjectOdourSpike(activeBay.id);
    } else if (nodeId === 5) {
      onManualTrigger(activeBay.id, 'MIST');
    } else {
      onSimulateFullVisit(activeBay.id);
    }
  };

  const getNodeActionLabel = (nodeId: HardwareNodeId) => {
    switch (nodeId) {
      case 1:
        return 'Trigger Wave Sensor';
      case 2:
        return 'Test 12V Flush Valve';
      case 3:
        return 'Test Floor Spray Pump';
      case 4:
        return 'Simulate Gas Spike';
      case 5:
        return 'Fire Fragrance Mist';
      case 6:
        return 'Run Full ESP32 Cycle';
    }
  };

  const mqPoints = buildSparklinePoints(
    telemetryHistory.map((p) => p.mq135),
    90,
    500,
    280,
    56
  );
  const moisturePoints = buildSparklinePoints(
    telemetryHistory.map((p) => p.moisture),
    0,
    100,
    280,
    56
  );
  const odourLimitY = 56 - ((thresholds.odourThresholdPpm - 90) / 410) * 48 - 4;
  const visitProgressPct = Math.min(
    100,
    Math.round((activeBay.visitsSinceClean / thresholds.visitsBeforeCleanAlert) * 100)
  );

  return (
    <section
      id="simulator"
      className="relative overflow-hidden py-14 lg:py-18 bg-gradient-to-b from-[#F2F7FB] via-[#F6FAFD] to-[#EEF4F9] border-b border-slate-200"
    >
      {/* Engineering Blueprint Grid & Crosshair Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <svg className="w-full h-full opacity-[0.45]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sim-blueprint-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="0.75"
              />
              <circle cx="24" cy="24" r="1" fill="#94A3B8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sim-blueprint-grid)" />
        </svg>
        <div className="absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-cyan-200/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div>
            <p className="text-sm font-medium text-cyan-800 mb-2">
              Live Judge Hardware Bench · Interactive Operations
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Operate the ESP32 Washroom Unit in Real Time
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Trigger a realistic user visit, test the touch-free wave demo, or inject an odour or
              wet-floor condition to observe how SmartWash responds and logs events.
            </p>
          </div>

          {/* Bay Selector Tabs */}
          <div
            role="tablist"
            aria-label="Select campus washroom bay"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-lg self-start"
          >
            {bays.map((bay) => {
              const selected = bay.id === activeBay.id;
              return (
                <button
                  key={bay.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => onSelectBay(bay.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {bay.id} · {bay.genderWing}
                </button>
              );
            })}
          </div>
        </div>

        {/* Judge 3-Step Guided Evaluation Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          <button
            type="button"
            onClick={() => onSimulateFullVisit(activeBay.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
              milestones.ranCycle
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-white border-slate-200 hover:border-cyan-700/50 text-slate-800'
            }`}
          >
            {milestones.ranCycle ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold">01. Run Automated Visit Cycle</p>
              <p className="text-[11px] text-slate-600 truncate">
                {milestones.ranCycle ? 'Completed · Cycle logged' : 'Click to trigger detect -> flush -> spray'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onInjectOdourSpike(activeBay.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
              milestones.testedFault
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-white border-slate-200 hover:border-cyan-700/50 text-slate-800'
            }`}
          >
            {milestones.testedFault ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold">02. Test Odour / Wet-Floor Alert</p>
              <p className="text-[11px] text-slate-600 truncate">
                {milestones.testedFault ? 'Completed · Alert dispatched' : 'Click to inject threshold spike'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onJumpToStaffQueue}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
              milestones.clearedAlert
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-white border-slate-200 hover:border-cyan-700/50 text-slate-800'
            }`}
          >
            {milestones.clearedAlert ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold">03. Clear Alert as Cleaning Staff</p>
              <p className="text-[11px] text-slate-600 truncate">
                {milestones.clearedAlert ? 'Completed · Counter reset' : 'Open staff mobile queue to mark clean'}
              </p>
            </div>
          </button>
        </div>

        {/* Scenario Action Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSimulateFullVisit(activeBay.id)}
                disabled={isRunningCycle}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-cyan-800 hover:bg-cyan-900 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Simulate Full Visit Cycle</span>
              </button>

              <button
                type="button"
                onClick={() => onSimulateWaveDemo(activeBay.id)}
                disabled={isRunningCycle}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Hand className="w-4 h-4 text-cyan-800" aria-hidden="true" />
                <span>Wave Touch-Free Demo</span>
              </button>

              <button
                type="button"
                onClick={() => onInjectOdourSpike(activeBay.id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wind className="w-4 h-4 text-amber-700" aria-hidden="true" />
                <span>Inject Odour Spike</span>
              </button>

              <button
                type="button"
                onClick={() => onInjectWetFloor(activeBay.id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 text-rose-700" aria-hidden="true" />
                <span>Simulate Wet Floor</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onManualTrigger(activeBay.id, 'STOP')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-800 bg-white hover:bg-rose-50 border border-rose-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Emergency Stop</span>
              </button>

              <button
                type="button"
                onClick={() => onManualTrigger(activeBay.id, 'RESET')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Bay</span>
              </button>
            </div>
          </div>

          {/* ESP32 Finite State Machine Stepper */}
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 mb-2">
              <span>
                ESP32 Controller IP <span className="font-mono text-slate-700">{activeBay.espIp}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{activeBay.name}</span>
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Washroom fixture layout"
                  className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-md"
                >
                  <button
                    type="button"
                    onClick={() => onChangeFixtureType(activeBay.id, 'URINAL_BAY')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      activeBay.fixtureType === 'URINAL_BAY'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Boys (Urinals + Western Toilet)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeFixtureType(activeBay.id, 'STALL_COMMODE')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      activeBay.fixtureType === 'STALL_COMMODE'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Western Toilet Stall
                  </button>
                </div>

                {activeBay.phaseRemainingSec > 0 && (
                  <span className="font-mono font-semibold text-cyan-800">
                    Phase timer: {activeBay.phaseRemainingSec}s
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {FSM_STEPS.map((step) => {
                const isCurrent = activeBay.phase === step.phase;
                return (
                  <div
                    key={step.phase}
                    className={`px-2 py-1.5 rounded text-center text-xs font-medium border transition-colors ${
                      isCurrent
                        ? 'bg-cyan-800 text-white border-cyan-800'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}
                  >
                    <span className="block truncate">{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main 2-Column Simulator Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive 3D Isometric Schematic */}
          <div className="lg:col-span-7 flex flex-col">
            <IsometricBaySchematic
              readings={readings}
              phase={activeBay.phase}
              fixtureType={activeBay.fixtureType}
              odourThresholdPpm={thresholds.odourThresholdPpm}
              moistureAlertPct={thresholds.moistureAlertPct}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
            />
          </div>

          {/* Right: Live Sensor Telemetry + Sparkline + Hardware Node Inspector */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Sensor Readings & Manual Environmental Sliders */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Live Sensor Telemetry
                </h3>
                <span className="font-mono text-xs text-slate-500">
                  Wi-Fi {readings.wifiRssi} dBm
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Presence / Dist</p>
                  <p className="font-mono text-lg font-semibold text-slate-900 mt-0.5">
                    {readings.presenceDetected ? 'Occupied' : 'Vacant'}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {readings.distanceCm} cm
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">MQ-135 Odour</p>
                  <p
                    className={`font-mono text-lg font-semibold mt-0.5 ${
                      highOdour ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    {readings.mq135Ppm} ppm
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    Limit {thresholds.odourThresholdPpm} ppm
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Floor Moisture</p>
                  <p
                    className={`font-mono text-lg font-semibold mt-0.5 ${
                      wetFloor ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {readings.floorMoisturePct}%
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {wetFloor ? 'Slip Alert' : 'Dry / Safe'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">DHT22 Climate</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 mt-0.5">
                    {readings.tempC.toFixed(1)}°C · {readings.humidityPct}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Water / Mist</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 mt-0.5">
                    {readings.waterTankPct}% / {readings.fragrancePct}%
                  </p>
                  <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-700 transition-all duration-200"
                      style={{ width: `${readings.waterTankPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Visits Counter</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 mt-0.5">
                    {activeBay.visitsSinceClean} / {thresholds.visitsBeforeCleanAlert}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        visitProgressPct >= 90 ? 'bg-rose-600' : 'bg-slate-800'
                      }`}
                      style={{ width: `${visitProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Live Sensor Trend Waveform */}
              <div className="py-3 border-b border-slate-200">
                <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                  <span>Live MQ-135 (Amber) &amp; Moisture (Cyan)</span>
                  <span className="font-mono">24s rolling stream</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5">
                  <svg
                    viewBox="0 0 280 56"
                    className="w-full h-14 overflow-visible"
                    role="img"
                    aria-label="Live sensor trend chart for MQ-135 odour and floor moisture"
                  >
                    <line
                      x1="0"
                      y1={odourLimitY}
                      x2="280"
                      y2={odourLimitY}
                      stroke="#F59E0B"
                      strokeOpacity="0.45"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    {moisturePoints && (
                      <polyline
                        fill="none"
                        stroke="#0891B2"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                        points={moisturePoints}
                      />
                    )}
                    {mqPoints && (
                      <polyline
                        fill="none"
                        stroke="#D97706"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        points={mqPoints}
                      />
                    )}
                  </svg>
                </div>
              </div>

              {/* Relay Output States */}
              <div className="grid grid-cols-3 gap-2 py-3 border-b border-slate-200 text-xs">
                <div
                  className={`px-2.5 py-2 rounded-lg border transition-colors ${
                    readings.solenoidActive
                      ? 'bg-cyan-50 border-cyan-300 text-cyan-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                  Flush: {readings.solenoidActive ? 'OPEN' : 'Closed'}
                </div>
                <div
                  className={`px-2.5 py-2 rounded-lg border transition-colors ${
                    readings.pumpActive
                      ? 'bg-cyan-50 border-cyan-300 text-cyan-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                  Spray: {readings.pumpActive ? 'ON' : 'Off'}
                </div>
                <div
                  className={`px-2.5 py-2 rounded-lg border transition-colors ${
                    readings.mistActive
                      ? 'bg-cyan-50 border-cyan-300 text-cyan-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                  Mist: {readings.mistActive ? 'ON' : 'Off'}
                </div>
              </div>

              {/* Direct Judge Environmental Sliders */}
              <div className="pt-3.5 space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="odour-slider" className="font-medium text-slate-700">
                      Adjust MQ-135 Gas Level
                    </label>
                    <span className="font-mono text-slate-600">{readings.mq135Ppm} ppm</span>
                  </div>
                  <input
                    id="odour-slider"
                    type="range"
                    min={90}
                    max={500}
                    step={5}
                    value={readings.mq135Ppm}
                    onChange={(e) =>
                      onAdjustEnvironment(activeBay.id, { mq135Ppm: Number(e.target.value) })
                    }
                    className="w-full accent-cyan-800 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="moisture-slider" className="font-medium text-slate-700">
                      Adjust Floor Moisture Sensor
                    </label>
                    <span className="font-mono text-slate-600">{readings.floorMoisturePct}%</span>
                  </div>
                  <input
                    id="moisture-slider"
                    type="range"
                    min={5}
                    max={95}
                    step={1}
                    value={readings.floorMoisturePct}
                    onChange={(e) =>
                      onAdjustEnvironment(activeBay.id, {
                        floorMoisturePct: Number(e.target.value),
                      })
                    }
                    className="w-full accent-cyan-800 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Selected Hardware Node Inspector */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-cyan-800">
                    Node {selectedNode.id} · {selectedNode.layer}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{selectedNode.voltage}</span>
                </div>

                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {selectedNode.name}
                </h3>
                <p className="text-xs font-mono text-slate-600 mt-0.5">
                  {selectedNode.component} · {selectedNode.gpioPin}
                </p>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {selectedNode.purpose}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Safety interlock: {selectedNode.safetyNote}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleNodeAction(selectedNode.id)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {getNodeActionLabel(selectedNode.id)}
                </button>
                <span className="text-xs text-slate-500">Direct bench actuation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
