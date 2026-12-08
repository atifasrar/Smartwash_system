import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AccessRolesSection } from './components/AccessRolesSection';
import { ArchitectureAndCostSection } from './components/ArchitectureAndCostSection';
import { HeroShowcase } from './components/HeroShowcase';
import {
  InteractiveOperationsLab,
  JudgeMilestones,
  TelemetryPoint,
} from './components/InteractiveOperationsLab';
import { Navbar } from './components/Navbar';
import { TeamAndFooter } from './components/TeamAndFooter';
import {
  DEFAULT_THRESHOLDS,
  INITIAL_ALERTS,
  INITIAL_BAYS,
  INITIAL_LOGS,
  INITIAL_STAFF,
} from './data/smartwashData';
import {
  AccessRole,
  AdminSession,
  BayId,
  CleanAlert,
  FixtureType,
  HousekeepingStaff,
  StaffStatus,
  ThresholdConfig,
  UsageLogEntry,
  WashroomBay,
} from './types/smartwash';

function formatNowTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function formatShortTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
}

interface ActionToast {
  id: number;
  title: string;
  detail: string;
}

export default function App() {
  const [bays, setBays] = useState<WashroomBay[]>(INITIAL_BAYS);
  const [activeBayId, setActiveBayId] = useState<BayId>('MIT-B2-B1');
  const [activeRole, setActiveRole] = useState<AccessRole>('FACILITY_ADMIN');
  const [adminSession, setAdminSession] = useState<AdminSession>({
    authenticated: false,
    phone: '',
    accessChannel: 'DEVICE_DIRECT',
    boundBayId: 'ALL',
  });
  const [staffList, setStaffList] = useState<HousekeepingStaff[]>(INITIAL_STAFF);
  const [thresholds, setThresholds] = useState<ThresholdConfig>(DEFAULT_THRESHOLDS);
  const [alerts, setAlerts] = useState<CleanAlert[]>(INITIAL_ALERTS);
  const [logs, setLogs] = useState<UsageLogEntry[]>(INITIAL_LOGS);
  const [milestones, setMilestones] = useState<JudgeMilestones>({
    ranCycle: false,
    testedFault: false,
    clearedAlert: false,
  });
  const [toast, setToast] = useState<ActionToast | null>(null);
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>(() =>
    Array.from({ length: 18 }, () => ({ mq135: 165, moisture: 18 }))
  );

  const thresholdsRef = useRef(thresholds);
  thresholdsRef.current = thresholds;

  const activeBayIdRef = useRef(activeBayId);
  activeBayIdRef.current = activeBayId;

  const showToast = useCallback((title: string, detail: string) => {
    const id = Date.now();
    setToast({ id, title, detail });
    setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3600);
  }, []);

  const appendLog = useCallback((entry: Omit<UsageLogEntry, 'id' | 'timestamp'>) => {
    setLogs((prev) => [
      {
        ...entry,
        id: `LOG-${Math.floor(8842 + Math.random() * 1000)}`,
        timestamp: formatNowTime(),
      },
      ...prev.slice(0, 39),
    ]);
  }, []);

  const raiseAlertIfNew = useCallback(
    (bayId: BayId, bayName: string, reason: string, severity: 'High' | 'Medium') => {
      setAlerts((prev) => {
        const alreadyOpen = prev.some(
          (a) => a.bayId === bayId && a.status !== 'RESOLVED' && a.reason === reason
        );
        if (alreadyOpen) return prev;
        const nextAlert: CleanAlert = {
          id: `ALT-${Math.floor(2042 + Math.random() * 7000)}`,
          bayId,
          bayName,
          reason,
          severity,
          createdAt: formatShortTime(),
          status: 'ACTIVE',
        };
        return [nextAlert, ...prev];
      });
    },
    []
  );

  // Deterministic 1Hz ESP32 State-Machine Simulation Tick & Telemetry Ring Buffer
  useEffect(() => {
    const timer = setInterval(() => {
      const cfg = thresholdsRef.current;
      const currentActiveId = activeBayIdRef.current;

      setBays((prevBays) => {
        const nextBays: WashroomBay[] = prevBays.map((bay): WashroomBay => {
          if (bay.phase === 'IDLE' || bay.phase === 'EMERGENCY_STOP') {
            return bay;
          }

          if (bay.phaseRemainingSec > 1) {
            return {
              ...bay,
              phaseRemainingSec: bay.phaseRemainingSec - 1,
              readings: {
                ...bay.readings,
                occupancySeconds:
                  bay.phase === 'OCCUPIED'
                    ? bay.readings.occupancySeconds + 1
                    : bay.readings.occupancySeconds,
              },
            };
          }

          if (bay.phase === 'OCCUPIED') {
            return {
              ...bay,
              phase: 'EXIT_WAIT',
              phaseRemainingSec: cfg.exitDelaySec,
              readings: {
                ...bay.readings,
                presenceDetected: false,
                distanceCm: 144,
              },
            };
          }

          if (bay.phase === 'EXIT_WAIT') {
            return {
              ...bay,
              phase: 'FLUSHING',
              phaseRemainingSec: cfg.flushDurationSec,
              readings: {
                ...bay.readings,
                solenoidActive: true,
                waterTankPct: Math.max(10, bay.readings.waterTankPct - 1),
              },
            };
          }

          if (bay.phase === 'FLUSHING') {
            const floorTooWet = bay.readings.floorMoisturePct >= cfg.moistureAlertPct;
            if (floorTooWet) {
              return {
                ...bay,
                phase: 'ODOUR_CHECK',
                phaseRemainingSec: 1,
                readings: {
                  ...bay.readings,
                  solenoidActive: false,
                  pumpActive: false,
                },
              };
            }
            return {
              ...bay,
              phase: 'FLOOR_SPRAY',
              phaseRemainingSec: cfg.sprayDurationSec,
              readings: {
                ...bay.readings,
                solenoidActive: false,
                pumpActive: true,
                floorMoisturePct: Math.min(58, bay.readings.floorMoisturePct + 12),
              },
            };
          }

          if (bay.phase === 'FLOOR_SPRAY') {
            return {
              ...bay,
              phase: 'ODOUR_CHECK',
              phaseRemainingSec: 1,
              readings: {
                ...bay.readings,
                pumpActive: false,
              },
            };
          }

          if (bay.phase === 'ODOUR_CHECK') {
            const needsMist = bay.readings.mq135Ppm >= cfg.odourThresholdPpm;
            if (needsMist) {
              return {
                ...bay,
                phase: 'FRESHENING',
                phaseRemainingSec: 2,
                readings: {
                  ...bay.readings,
                  mistActive: true,
                  fragrancePct: Math.max(5, bay.readings.fragrancePct - 1),
                },
              };
            }
            return {
              ...bay,
              phase: 'LOGGING',
              phaseRemainingSec: 1,
            };
          }

          if (bay.phase === 'FRESHENING') {
            return {
              ...bay,
              phase: 'LOGGING',
              phaseRemainingSec: 1,
              readings: {
                ...bay.readings,
                mistActive: false,
                mq135Ppm: Math.max(145, bay.readings.mq135Ppm - 75),
              },
            };
          }

          if (bay.phase === 'LOGGING') {
            const nextVisits = bay.visitsSinceClean + 1;
            const hitVisitLimit = nextVisits >= cfg.visitsBeforeCleanAlert;
            const highOdour = bay.readings.mq135Ppm >= cfg.odourThresholdPpm;
            const wetFloor = bay.readings.floorMoisturePct >= cfg.moistureAlertPct;

            if (hitVisitLimit || highOdour || wetFloor) {
              const reason = wetFloor
                ? `Floor moisture at ${bay.readings.floorMoisturePct}% (slip hazard)`
                : highOdour
                ? `Sustained odour at ${bay.readings.mq135Ppm} ppm`
                : `Visit threshold reached (${nextVisits}/${cfg.visitsBeforeCleanAlert} visits)`;
              raiseAlertIfNew(bay.id, bay.name, reason, wetFloor || highOdour ? 'High' : 'Medium');
            }

            appendLog({
              bayId: bay.id,
              bayName: bay.name,
              trigger: bay.readings.occupancySeconds > 0 ? 'Auto Exit Cycle' : 'Wave Touch-Free',
              durationSec: bay.readings.occupancySeconds,
              mq135Peak: bay.readings.mq135Ppm,
              waterUsedMl: 1120,
              actionsExecuted:
                bay.readings.floorMoisturePct >= cfg.moistureAlertPct
                  ? `Flush (${cfg.flushDurationSec}s) · Spray Inhibited (Wet Floor)`
                  : `Flush (${cfg.flushDurationSec}s) + Floor Spray (${cfg.sprayDurationSec}s)`,
              outcome: hitVisitLimit || highOdour || wetFloor ? 'Alert Raised' : 'Nominal',
            });

            return {
              ...bay,
              phase: 'IDLE',
              phaseRemainingSec: 0,
              visitsSinceClean: nextVisits,
              totalVisitsToday: bay.totalVisitsToday + 1,
              readings: {
                ...bay.readings,
                occupancySeconds: 0,
                solenoidActive: false,
                pumpActive: false,
                mistActive: false,
              },
            };
          }

          return bay;
        });

        const active = nextBays.find((b) => b.id === currentActiveId) ?? nextBays[0];
        if (active) {
          setTelemetryHistory((hist) => [
            ...hist.slice(-23),
            { mq135: active.readings.mq135Ppm, moisture: active.readings.floorMoisturePct },
          ]);
        }

        return nextBays;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [appendLog, raiseAlertIfNew]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectBay = (id: BayId) => {
    setActiveBayId(id);
    const chosen = bays.find((b) => b.id === id);
    if (chosen) {
      setTelemetryHistory(
        Array.from({ length: 18 }, () => ({
          mq135: chosen.readings.mq135Ppm,
          moisture: chosen.readings.floorMoisturePct,
        }))
      );
    }
  };

  const handleJumpToStaffQueue = () => {
    setActiveRole('CLEANING_STAFF');
    scrollToSection('access-roles');
  };

  const handleAdminLogin = (session: AdminSession) => {
    setAdminSession(session);
    if (session.boundBayId !== 'ALL') {
      handleSelectBay(session.boundBayId);
    }
    showToast(
      'OTP Verified · Panel Unlocked',
      `${session.phone} connected to ${
        session.accessChannel === 'DEVICE_DIRECT'
          ? `ESP32 ${session.boundBayId}`
          : 'Campus Web Portal'
      }`
    );
  };

  const handleAdminLogout = () => {
    setAdminSession({
      authenticated: false,
      phone: '',
      accessChannel: 'DEVICE_DIRECT',
      boundBayId: 'ALL',
    });
    showToast('Admin Session Locked', 'Enter mobile number & OTP to re-authenticate');
  };

  const handleAdminBindDevice = (bayId: BayId | 'ALL') => {
    setAdminSession((prev) => ({
      ...prev,
      boundBayId: bayId,
      accessChannel: bayId === 'ALL' ? 'WEBSITE' : 'DEVICE_DIRECT',
    }));
    if (bayId !== 'ALL') {
      handleSelectBay(bayId);
    }
  };

  const handleChangeStaffStatus = (
    staffId: string,
    status: StaffStatus,
    taskBayId?: BayId
  ) => {
    const target = staffList.find((s) => s.id === staffId);
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === staffId
          ? {
              ...s,
              status,
              currentTaskBayId:
                status === 'EN_ROUTE' || status === 'CLEANING' ? taskBayId ?? s.assignedBays[0] : undefined,
              lastUpdated: formatShortTime(),
            }
          : s
      )
    );
    if (target) {
      showToast('Staff Status Updated', `${target.name} is now ${status.replace('_', ' ')}`);
    }
  };

  const handleSimulateFullVisit = (bayId: BayId) => {
    setMilestones((m) => ({ ...m, ranCycle: true }));
    showToast('Automated Visit Started', `${bayId}: Detect -> Wait Exit -> Flush -> Spray -> Log`);
    setBays((prev) =>
      prev.map((bay) =>
        bay.id === bayId
          ? {
              ...bay,
              phase: 'OCCUPIED',
              phaseRemainingSec: 3,
              readings: {
                ...bay.readings,
                presenceDetected: true,
                distanceCm: 52,
                occupancySeconds: 1,
                mq135Ppm: Math.min(360, bay.readings.mq135Ppm + 65),
              },
            }
          : bay
      )
    );
  };

  const handleSimulateWaveDemo = (bayId: BayId) => {
    setMilestones((m) => ({ ...m, ranCycle: true }));
    showToast('Wave Sensor Triggered', `${bayId}: Touch-free flush and floor spray started`);
    setBays((prev) =>
      prev.map((bay) =>
        bay.id === bayId
          ? {
              ...bay,
              phase: 'FLUSHING',
              phaseRemainingSec: thresholds.flushDurationSec,
              readings: {
                ...bay.readings,
                presenceDetected: false,
                distanceCm: 11,
                occupancySeconds: 0,
                solenoidActive: true,
                pumpActive: false,
                mistActive: false,
              },
            }
          : bay
      )
    );
  };

  const handleInjectOdourSpike = (bayId: BayId) => {
    const targetBay = bays.find((b) => b.id === bayId);
    const spikePpm = Math.max(thresholds.odourThresholdPpm + 65, 390);
    setMilestones((m) => ({ ...m, testedFault: true }));
    showToast('Odour Spike Detected', `${bayId}: ${spikePpm} ppm · Fragrance mist & alert fired`);
    setBays((prev) =>
      prev.map((bay) =>
        bay.id === bayId
          ? {
              ...bay,
              phase: 'FRESHENING',
              phaseRemainingSec: 2,
              readings: {
                ...bay.readings,
                mq135Ppm: spikePpm,
                mistActive: true,
              },
            }
          : bay
      )
    );
    if (targetBay) {
      raiseAlertIfNew(
        bayId,
        targetBay.name,
        `MQ-135 gas spike detected (${spikePpm} ppm > ${thresholds.odourThresholdPpm} ppm limit)`,
        'High'
      );
      appendLog({
        bayId,
        bayName: targetBay.name,
        trigger: 'Odour Threshold',
        durationSec: 2,
        mq135Peak: spikePpm,
        waterUsedMl: 0,
        actionsExecuted: 'Fragrance Mist Burst + Clean Now Alert',
        outcome: 'Alert Raised',
      });
    }
  };

  const handleInjectWetFloor = (bayId: BayId) => {
    const targetBay = bays.find((b) => b.id === bayId);
    const wetPct = Math.max(thresholds.moistureAlertPct + 14, 82);
    setMilestones((m) => ({ ...m, testedFault: true }));
    showToast('Wet Floor Safety Interlock', `${bayId}: Moisture ${wetPct}% · Spray paused, staff alerted`);
    setBays((prev) =>
      prev.map((bay) =>
        bay.id === bayId
          ? {
              ...bay,
              readings: {
                ...bay.readings,
                floorMoisturePct: wetPct,
                pumpActive: false,
              },
            }
          : bay
      )
    );
    if (targetBay) {
      raiseAlertIfNew(
        bayId,
        targetBay.name,
        `Floor moisture sensor at ${wetPct}% — Floor spray paused & slip check needed`,
        'High'
      );
      appendLog({
        bayId,
        bayName: targetBay.name,
        trigger: 'Manual Override',
        durationSec: 0,
        mq135Peak: targetBay.readings.mq135Ppm,
        waterUsedMl: 0,
        actionsExecuted: 'Spray Interlocked Off + High-Priority Clean Alert',
        outcome: 'Alert Raised',
      });
    }
  };

  const handleManualTrigger = (
    bayId: BayId,
    action: 'FLUSH' | 'SPRAY' | 'MIST' | 'STOP' | 'RESET'
  ) => {
    const targetBay = bays.find((b) => b.id === bayId);
    if (!targetBay) return;

    if (action === 'STOP') {
      showToast('Emergency Stop Active', `${bayId}: All 12V/5V relays de-energized`);
      setBays((prev) =>
        prev.map((b) =>
          b.id === bayId
            ? {
                ...b,
                phase: 'EMERGENCY_STOP',
                phaseRemainingSec: 0,
                readings: {
                  ...b.readings,
                  solenoidActive: false,
                  pumpActive: false,
                  mistActive: false,
                },
              }
            : b
        )
      );
      appendLog({
        bayId,
        bayName: targetBay.name,
        trigger: 'Manual Override',
        durationSec: 0,
        mq135Peak: targetBay.readings.mq135Ppm,
        waterUsedMl: 0,
        actionsExecuted: 'Emergency Stop — All Relays De-energized',
        outcome: 'Nominal',
      });
      return;
    }

    if (action === 'RESET') {
      showToast('Bay Reset', `${bayId}: Controller returned to Idle nominal state`);
      setBays((prev) =>
        prev.map((b) =>
          b.id === bayId
            ? {
                ...b,
                phase: 'IDLE',
                phaseRemainingSec: 0,
                readings: {
                  ...b.readings,
                  presenceDetected: false,
                  distanceCm: 142,
                  occupancySeconds: 0,
                  mq135Ppm: 160,
                  floorMoisturePct: 16,
                  solenoidActive: false,
                  pumpActive: false,
                  mistActive: false,
                },
              }
            : b
        )
      );
      return;
    }

    if (action === 'FLUSH') {
      showToast('12V Solenoid Flush Open', `${bayId}: Energized for ${thresholds.flushDurationSec}s`);
      setBays((prev) =>
        prev.map((b) =>
          b.id === bayId
            ? {
                ...b,
                phase: 'FLUSHING',
                phaseRemainingSec: thresholds.flushDurationSec,
                readings: { ...b.readings, solenoidActive: true, pumpActive: false },
              }
            : b
        )
      );
    } else if (action === 'SPRAY') {
      showToast('Floor Spray Pump Active', `${bayId}: Perimeter rinse running for ${thresholds.sprayDurationSec}s`);
      setBays((prev) =>
        prev.map((b) =>
          b.id === bayId
            ? {
                ...b,
                phase: 'FLOOR_SPRAY',
                phaseRemainingSec: thresholds.sprayDurationSec,
                readings: { ...b.readings, pumpActive: true, solenoidActive: false },
              }
            : b
        )
      );
    } else if (action === 'MIST') {
      showToast('Fragrance Mist Dispatched', `${bayId}: Ultrasonic atomizer firing 2s burst`);
      setBays((prev) =>
        prev.map((b) =>
          b.id === bayId
            ? {
                ...b,
                phase: 'FRESHENING',
                phaseRemainingSec: 2,
                readings: { ...b.readings, mistActive: true },
              }
            : b
        )
      );
    }
  };

  const handleAdjustEnvironment = (
    bayId: BayId,
    patch: Partial<{ mq135Ppm: number; floorMoisturePct: number; humidityPct: number }>
  ) => {
    const targetBay = bays.find((b) => b.id === bayId);
    setBays((prev) =>
      prev.map((b) =>
        b.id === bayId
          ? {
              ...b,
              readings: {
                ...b.readings,
                ...patch,
              },
            }
          : b
      )
    );

    if (targetBay && patch.mq135Ppm !== undefined && patch.mq135Ppm >= thresholds.odourThresholdPpm) {
      setMilestones((m) => ({ ...m, testedFault: true }));
      raiseAlertIfNew(
        bayId,
        targetBay.name,
        `MQ-135 odour at ${patch.mq135Ppm} ppm (threshold ${thresholds.odourThresholdPpm} ppm)`,
        'High'
      );
    }
    if (
      targetBay &&
      patch.floorMoisturePct !== undefined &&
      patch.floorMoisturePct >= thresholds.moistureAlertPct
    ) {
      setMilestones((m) => ({ ...m, testedFault: true }));
      raiseAlertIfNew(
        bayId,
        targetBay.name,
        `Floor moisture at ${patch.floorMoisturePct}% (threshold ${thresholds.moistureAlertPct}%)`,
        'High'
      );
    }
  };

  const handleAcknowledgeAlert = (alertId: string, staffName: string) => {
    const targetAlert = alerts.find((a) => a.id === alertId);
    showToast('Task Accepted', `${staffName} is now En Route to ${targetAlert?.bayId ?? 'bay'}`);
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, status: 'DISPATCHED', acknowledgedBy: staffName } : a
      )
    );
    setStaffList((prev) =>
      prev.map((s) =>
        s.name === staffName
          ? {
              ...s,
              status: 'EN_ROUTE',
              currentTaskBayId: targetAlert?.bayId,
              lastUpdated: formatShortTime(),
            }
          : s
      )
    );
  };

  const handleResolveAlertAndClean = (bayId: BayId, staffName: string) => {
    const targetBay = bays.find((b) => b.id === bayId);
    setMilestones((m) => ({ ...m, clearedAlert: true }));
    showToast('Bay Verified Clean', `${bayId}: Counter reset to 0 by ${staffName}`);
    setAlerts((prev) =>
      prev.map((a) => (a.bayId === bayId ? { ...a, status: 'RESOLVED' } : a))
    );
    setStaffList((prev) =>
      prev.map((s) =>
        s.name === staffName
          ? {
              ...s,
              status: 'AVAILABLE',
              currentTaskBayId: undefined,
              tasksCompletedToday: s.tasksCompletedToday + 1,
              lastUpdated: formatShortTime(),
            }
          : s
      )
    );
    setBays((prev) =>
      prev.map((b) =>
        b.id === bayId
          ? {
              ...b,
              phase: 'IDLE',
              phaseRemainingSec: 0,
              visitsSinceClean: 0,
              lastCleanedAgoMin: 0,
              readings: {
                ...b.readings,
                mq135Ppm: 140,
                floorMoisturePct: 12,
                waterTankPct: Math.min(100, b.readings.waterTankPct + 10),
                solenoidActive: false,
                pumpActive: false,
                mistActive: false,
              },
            }
          : b
      )
    );
    if (targetBay) {
      appendLog({
        bayId,
        bayName: targetBay.name,
        trigger: 'Staff Cleaned',
        durationSec: 0,
        mq135Peak: 140,
        waterUsedMl: 0,
        actionsExecuted: `Verified Clean by ${staffName} · Counter Reset`,
        outcome: 'Resolved',
      });
    }
  };

  const handleStudentReportIssue = (bayId: BayId, reason: string) => {
    const targetBay = bays.find((b) => b.id === bayId);
    if (!targetBay) return;
    setMilestones((m) => ({ ...m, testedFault: true }));
    showToast('Clean Now Alert Dispatched', `${bayId}: ${reason}`);
    raiseAlertIfNew(bayId, targetBay.name, reason, 'High');
    appendLog({
      bayId,
      bayName: targetBay.name,
      trigger: 'Manual Override',
      durationSec: 0,
      mq135Peak: targetBay.readings.mq135Ppm,
      waterUsedMl: 0,
      actionsExecuted: reason,
      outcome: 'Alert Raised',
    });
  };

  const handleChangeFixtureType = (bayId: BayId, fixtureType: FixtureType) => {
    setBays((prev) =>
      prev.map((b) => (b.id === bayId ? { ...b, fixtureType } : b))
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar onOperateClick={() => scrollToSection('simulator')} />

      <main className="flex-1">
        <HeroShowcase
          onLaunchSimulator={() => scrollToSection('simulator')}
          onJumpToAccess={() => scrollToSection('access-roles')}
        />

        <InteractiveOperationsLab
          bays={bays}
          activeBayId={activeBayId}
          onSelectBay={handleSelectBay}
          onChangeFixtureType={handleChangeFixtureType}
          thresholds={thresholds}
          telemetryHistory={telemetryHistory}
          milestones={milestones}
          onJumpToStaffQueue={handleJumpToStaffQueue}
          onSimulateFullVisit={handleSimulateFullVisit}
          onSimulateWaveDemo={handleSimulateWaveDemo}
          onInjectOdourSpike={handleInjectOdourSpike}
          onInjectWetFloor={handleInjectWetFloor}
          onManualTrigger={handleManualTrigger}
          onAdjustEnvironment={handleAdjustEnvironment}
        />

        <AccessRolesSection
          bays={bays}
          activeBayId={activeBayId}
          onSelectBay={handleSelectBay}
          activeRole={activeRole}
          onChangeRole={setActiveRole}
          adminSession={adminSession}
          onAdminLogin={handleAdminLogin}
          onAdminLogout={handleAdminLogout}
          onAdminBindDevice={handleAdminBindDevice}
          alerts={alerts}
          logs={logs}
          staffList={staffList}
          thresholds={thresholds}
          onUpdateThresholds={setThresholds}
          onManualTrigger={handleManualTrigger}
          onChangeStaffStatus={handleChangeStaffStatus}
          onAcknowledgeAlert={handleAcknowledgeAlert}
          onResolveAlertAndClean={handleResolveAlertAndClean}
          onStudentReportIssue={handleStudentReportIssue}
          onSimulateWaveDemo={handleSimulateWaveDemo}
        />

        <ArchitectureAndCostSection />

        <TeamAndFooter onOperateClick={() => scrollToSection('simulator')} />
      </main>

      {/* Live Action Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900 text-white border border-slate-700 rounded-xl px-4 py-3 shadow-lg flex items-start gap-3"
        >
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold">{toast.title}</p>
            <p className="text-[11px] text-slate-300 mt-0.5">{toast.detail}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
